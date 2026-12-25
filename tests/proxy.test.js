import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, test } from 'node:test';
import worker from '../deploy/cloudflare/worker.js';
import { startServer } from '../deploy/node/server.mjs';
import * as rules from '../deploy/shared/rules.js';
import { FREE_LIGHT_MODELS, FREE_TEXT_MODELS, FREE_VOICE_MODELS, classifyError, createAI } from '../packages/warsha-core/src/warsha.js';

const KEY = 'AQ.test-key-that-is-not-real-000';
const ORIGIN = 'https://app.example.com';
const ENV = { GEMINI_API_KEY: KEY, ALLOWED_ORIGINS: `${ORIGIN}, http://localhost:5190/`, PORT: '0' };

const reply = (text, finishReason = 'STOP') => ({ candidates: [{ content: { parts: [{ text }] }, finishReason }] });
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const body = (extra = {}) => ({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }], ...extra });

function proxy({ env = {}, answer = () => json(200, reply('ok')), ...options } = {}) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, headers: init.headers, body: JSON.parse(init.body), signal: init.signal });
    return answer(url, init);
  };
  const handle = rules.createProxy({ key: KEY, settings: rules.settingsFromEnv({ ...ENV, ...env }), fetch, ...options });
  const ask = (path, { method = 'POST', origin = ORIGIN, send = body(), address = '1.2.3.4' } = {}) =>
    handle(
      new Request(`http://proxy.test${path}`, {
        method,
        headers: origin ? { origin } : {},
        body: method === 'POST' ? (typeof send === 'string' ? send : JSON.stringify(send)) : undefined,
      }),
      { address },
    );
  return { ask, calls };
}

const GENERATE = '/models/gemini-3.8-flash:generateContent';
/** What the app would tell the user about this response. */
const codeOf = async (response) => classifyError(response.status, await response.json()).code;

test('sends a clean request to Google, with the key in a header only', async () => {
  const { ask, calls } = proxy();
  const response = await ask(`${GENERATE}?key=stolen&alt=x`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), ORIGIN);
  assert.equal(calls[0].url, `${rules.UPSTREAM}${GENERATE}`);
  assert.equal(calls[0].headers['x-goog-api-key'], KEY);
  assert.ok(!(await response.text()).includes(KEY));
});

test('the list of models is the same as in the library', () => {
  assert.deepEqual([...rules.FREE_MODELS].sort(), [...new Set([...FREE_TEXT_MODELS, ...FREE_LIGHT_MODELS, ...FREE_VOICE_MODELS])].sort());
});

test('answers only the requests the library makes', async () => {
  const { ask, calls } = proxy();
  assert.equal((await ask('/models/gemini-4-neon:generateContent')).status, 404);
  assert.equal(await codeOf(await ask('/models/gemini-4-neon:generateContent')), 'no_model');
  for (const path of ['/', '/files', '/models/gemini-3.8-flash:countTokens', '/models/..%2F..:generateContent', '/v1beta/models', '//evil.test/models']) {
    assert.equal((await ask(path)).status, 404, path);
  }
  assert.equal((await ask(GENERATE, { method: 'GET' })).status, 405);
  assert.equal((await ask('/models')).status, 405);
  assert.equal(calls.length, 0);
});

test('only the listed origins may use it', async () => {
  const { ask, calls } = proxy();
  for (const origin of ['', 'null', 'https://evil.test', `${ORIGIN}.evil.test`, 'http://app.example.com']) {
    const response = await ask(GENERATE, { origin });
    assert.equal(response.status, 403, origin);
    assert.equal(response.headers.get('access-control-allow-origin'), null);
  }
  assert.equal((await ask(GENERATE, { origin: 'http://localhost:5190' })).status, 200);
  assert.equal(calls.length, 1);
  const before = await ask(GENERATE, { method: 'OPTIONS' });
  assert.equal(before.status, 204);
  assert.match(before.headers.get('access-control-allow-headers'), /content-type/i);
});

test('limits the size of a request and the length of an answer', async () => {
  const { ask, calls } = proxy({ env: { MAX_BODY_BYTES: '400', MAX_OUTPUT_TOKENS: '100' } });
  assert.equal(await codeOf(await ask(GENERATE, { send: body({ systemInstruction: { parts: [{ text: 'x'.repeat(500) }] } }) })), 'too_large');
  for (const [asked, sent] of [[undefined, 100], [50, 50], [5000, 100], [-1, 100], ['9999', 100]]) {
    await ask(GENERATE, { send: body({ generationConfig: { maxOutputTokens: asked, candidateCount: 8, candidate_count: 8, max_output_tokens: 65536, responseMimeType: 'text/plain' } }) });
    assert.deepEqual(calls.at(-1).body.generationConfig, { maxOutputTokens: sent, responseMimeType: 'text/plain' });
  }
});

test('refuses tools, links to files and anything that is not a request', async () => {
  const { ask, calls } = proxy();
  const wrong = [
    'not json',
    '[]',
    '{}',
    body({ contents: [] }),
    body({ tools: [{ googleSearch: {} }] }),
    body({ contents: [{ parts: [{ fileData: { fileUri: 'https://example.com/long-video' } }] }] }),
    body({ systemInstruction: { parts: [{ fileData: { fileUri: 'https://example.com/long-video' } }] } }),
    body({ contents: [{ text: 'no parts' }] }),
    body({ contents: [null] }),
    body({ generationConfig: [] }),
  ];
  for (const send of wrong) assert.equal(await codeOf(await ask(GENERATE, { send })), 'bad_request', JSON.stringify(send));
  assert.equal(calls.length, 0);
});

test('counts requests for each visitor and for the whole day', async () => {
  let time = Date.UTC(2026, 11, 25, 20);
  const settings = { perMinute: 2, perVisitorDay: 3, perDay: 5 };
  const limiter = rules.createLimiter(settings, () => time);
  assert.equal(limiter.take('a'), null);
  time += 20_000;
  assert.equal(limiter.take('a'), null);
  assert.deepEqual(limiter.take('a'), { reason: 'minute', retryIn: 40 });
  assert.equal(limiter.take('b'), null, 'another visitor is not affected');
  time += 61_000;
  assert.equal(limiter.take('a'), null);
  time += 61_000;
  assert.equal(limiter.take('a').reason, 'day');
  assert.equal(limiter.take('c'), null);
  assert.equal(limiter.take('d').reason, 'day', 'the whole server has a limit too');
  time = Date.UTC(2026, 11, 26, 7, 59);
  assert.equal(limiter.take('d').reason, 'day', 'it is still the 25th in California');
  time = Date.UTC(2026, 11, 26, 8, 0);
  assert.equal(limiter.take('d'), null);
});

test('the app understands both limits', async () => {
  const minute = proxy({ env: { REQUESTS_PER_MINUTE: '1' } });
  await minute.ask(GENERATE);
  const refused = await minute.ask(GENERATE);
  const error = classifyError(refused.status, await refused.json());
  assert.equal(error.code, 'quota_minute');
  assert.ok(error.retryIn > 0 && error.retryIn <= 60);
  const day = proxy({ env: { REQUESTS_PER_VISITOR_DAY: '1' } });
  await day.ask(GENERATE);
  assert.equal(await codeOf(await day.ask(GENERATE)), 'quota_day');
  assert.equal(await codeOf(await proxy({ allow: async () => false }).ask(GENERATE)), 'quota_minute');
});

test('one visitor is one address, or one IPv6 block', () => {
  assert.equal(rules.visitorId('::ffff:1.2.3.4'), '1.2.3.4');
  assert.equal(rules.visitorId('2001:db8:1:2:aaaa::1'), rules.visitorId('2001:0db8:0001:0002:bbbb:cccc:dddd:eeee'));
  assert.notEqual(rules.visitorId('2001:db8:1:2::1'), rules.visitorId('2001:db8:1:3::1'));
  assert.equal(rules.visitorId('::1'), '0:0:0:0::/64');
  assert.equal(rules.visitorId(undefined), 'unknown');
});

test('keeps the meaning of Google errors and hides the project', async () => {
  const google = (status, message, details) => proxy({ answer: () => json(status, { error: { code: status, message, details } }) }).ask(GENERATE);
  const quota = await google(429, 'Quota exceeded for project_number:123456789012', [
    { '@type': 'x', violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier', quotaDimensions: { project: 'secret-project' } }] },
    { retryDelay: '37.5s' },
  ]);
  const text = await quota.text();
  assert.ok(!/123456789012|secret-project/.test(text));
  const error = classifyError(429, JSON.parse(text));
  assert.equal(error.code, 'quota_day');
  assert.equal(error.retryIn, 37.5);
  assert.equal(await codeOf(await google(400, 'API key not valid.', [{ reason: 'API_KEY_INVALID', metadata: { consumer: 'projects/9' } }])), 'bad_key');
  assert.equal(await codeOf(await google(400, 'User location is not supported for the API use.')), 'region');
  assert.equal(await codeOf(await google(503, `overloaded ${KEY}`)), 'server');
  assert.ok(!(await (await google(503, `overloaded ${KEY}`)).text()).includes(KEY));
  assert.equal(await codeOf(await proxy({ answer: () => new Response('<html>', { status: 502 }) }).ask(GENERATE)), 'server');
  assert.equal(await codeOf(await proxy({ answer: () => Promise.reject(new Error(KEY)) }).ask(GENERATE)), 'server');
});

test('says what is wrong with the settings', () => {
  assert.throws(() => rules.settingsFromEnv({}), /ALLOWED_ORIGINS is missing/);
  for (const bad of ['*', 'example.com', 'https://example.com/app', 'null']) assert.throws(() => rules.settingsFromEnv({ ALLOWED_ORIGINS: bad }), /not an origin/);
  assert.throws(() => rules.settingsFromEnv({ ...ENV, REQUESTS_PER_DAY: '-3' }), /REQUESTS_PER_DAY/);
  assert.throws(() => rules.createProxy({ key: '', settings: {} }), /GEMINI_API_KEY/);
});

/* The real Node server, a fake Google on another port, and the real library. */

const google = { seen: [], closed: 0 };
const fakeGoogle = createServer(async (request, response) => {
  let text = '';
  for await (const chunk of request) text += chunk;
  google.seen.push({ url: request.url, key: request.headers['x-goog-api-key'], body: JSON.parse(text) });
  if (!request.url.includes('stream')) {
    response.writeHead(200, { 'Content-Type': 'application/json' });
    return response.end(JSON.stringify(reply(google.answer ?? 'مرحباً')));
  }
  response.on('close', () => (google.closed += 1));
  response.writeHead(200, { 'Content-Type': 'text/event-stream' });
  response.write(`data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: 'واحد ' }] } }] })}\n\n`);
  await google.wait?.();
  response.end(`data: ${JSON.stringify(reply('اثنان'))}\n\n`);
});
await new Promise((resolve) => fakeGoogle.listen(0, '127.0.0.1', resolve));
const { server, url } = await startServer(
  { ...ENV, REQUESTS_PER_MINUTE: '50', MAX_BODY_BYTES: '20000' },
  { upstream: `http://127.0.0.1:${fakeGoogle.address().port}` },
);
after(() => {
  for (const one of [server, fakeGoogle]) {
    one.close();
    one.closeAllConnections();
  }
});

/** A browser adds the Origin header by itself. Node has to be told. */
const fromApp = (address, init) => fetch(address, { ...init, headers: { ...init.headers, origin: ORIGIN } });
const client = (options) => createAI({ proxyUrl: `${url}/`, fetch: fromApp, retryDelayMs: 1, ...options });

test('warsha.js works through the Node server: text, data and the model list', async () => {
  assert.equal(await client().text({ prompt: 'hi', system: 'be kind' }), 'مرحباً');
  assert.equal(google.seen.at(-1).key, KEY);
  google.answer = '{"n": 3}';
  const schema = { type: 'object', properties: { n: { type: 'integer' } }, required: ['n'] };
  assert.deepEqual(await client().json({ prompt: 'count', schema }), { n: 3 });
  assert.deepEqual(google.seen.at(-1).body.generationConfig.responseJsonSchema, schema);
  const check = await client().checkKey();
  assert.equal(check.ok, true);
  assert.ok(check.free.includes(FREE_TEXT_MODELS[0]));
});

test('a stream arrives piece by piece, not all at the end', async () => {
  let release;
  google.wait = () => new Promise((resolve) => (release = resolve));
  const seen = [];
  const answer = await client().text({
    prompt: 'count',
    onText: (soFar) => {
      seen.push(soFar);
      release(); // Google sends the second piece only after the app has shown the first
    },
  });
  assert.equal(answer, 'واحد اثنان');
  assert.deepEqual(seen, ['واحد ', 'واحد اثنان']);
  assert.match(google.seen.at(-1).url, /:streamGenerateContent\?alt=sse$/);
});

test('pressing stop also stops the request to Google', async () => {
  google.wait = () => new Promise(() => {});
  const before = google.closed;
  const stop = new AbortController();
  await assert.rejects(client().text({ prompt: 'x', signal: stop.signal, onText: () => stop.abort() }), { code: 'cancelled' });
  for (let i = 0; i < 100 && google.closed === before; i += 1) await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(google.closed, before + 1);
});

test('a request that is too large gets a clear answer from the real server', async () => {
  await assert.rejects(client().text({ prompt: 'x'.repeat(100_000) }), { code: 'too_large' });
});

test('the visitor can not choose an address by sending a header', async () => {
  const start = (env) => startServer({ ...ENV, REQUESTS_PER_MINUTE: '1', ...env }, { fetch: async () => json(200, reply('ok')) });
  const ask = async (address, forwarded) =>
    (await fromApp(`${address}${GENERATE}`, { method: 'POST', body: JSON.stringify(body()), headers: { 'x-forwarded-for': forwarded } })).status;
  const open = await start({});
  const behind = await start({ TRUST_PROXY: '1' });
  try {
    assert.deepEqual([await ask(open.url, '1.1.1.1'), await ask(open.url, '2.2.2.2')], [200, 429]);
    // Behind another server only the last address counts, because that server wrote it.
    assert.deepEqual([await ask(behind.url, '9.9.9.9, 1.1.1.1'), await ask(behind.url, '8.8.8.8, 1.1.1.1'), await ask(behind.url, '2.2.2.2')], [200, 429, 200]);
  } finally {
    for (const one of [open, behind]) {
      one.server.close();
      one.server.closeAllConnections();
    }
  }
});

test('the servers never print a key or a message', async () => {
  const printed = [];
  const originals = {};
  for (const name of ['log', 'info', 'warn', 'error', 'debug']) {
    originals[name] = console[name];
    console[name] = (...args) => printed.push(args.join(' '));
  }
  try {
    google.wait = undefined;
    await client().text({ prompt: 'private words' });
    await proxy({ answer: () => Promise.reject(new Error(KEY)) }).ask(GENERATE);
  } finally {
    Object.assign(console, originals);
  }
  assert.deepEqual(printed, []);
});

test('the Cloudflare worker follows the same rules', async () => {
  const real = globalThis.fetch;
  const asked = [];
  globalThis.fetch = async (address) => {
    asked.push(address);
    return json(200, reply('ok'));
  };
  try {
    const request = (origin) => new Request(`https://worker.test${GENERATE}`, { method: 'POST', headers: { origin, 'cf-connecting-ip': '1.2.3.4' }, body: JSON.stringify(body()) });
    const broken = await worker.fetch(request(ORIGIN), {});
    assert.equal(broken.status, 500);
    assert.match(await broken.text(), /ALLOWED_ORIGINS/);
    const keys = [];
    const env = { ...ENV, VISITOR_LIMIT: { limit: async ({ key }) => ({ success: keys.push(key) < 2 }) } };
    assert.equal((await worker.fetch(request(ORIGIN), env)).status, 200);
    assert.equal((await worker.fetch(request('https://evil.test'), env)).status, 403);
    assert.equal((await worker.fetch(request(ORIGIN), env)).status, 429);
    assert.deepEqual(keys, ['1.2.3.4', '1.2.3.4']);
    assert.equal(asked.length, 1);
  } finally {
    globalThis.fetch = real;
  }
});
