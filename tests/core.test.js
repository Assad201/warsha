import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as W from '../packages/warsha-core/src/warsha.js';

const KEY = 'AQ.test-key-that-is-not-real-000';

const reply = (text, reason = 'STOP') => ({ candidates: [{ content: { parts: [{ text }] }, finishReason: reason }] });
const ok = (body) => new Response(JSON.stringify(body), { status: 200 });
const refuse = (status, message = '', details = []) => new Response(JSON.stringify({ error: { code: status, message, details } }), { status });

function sse(...chunks) {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(typeof chunk === 'string' ? encoder.encode(chunk) : chunk);
        controller.close();
      },
    }),
  );
}

/** A fake Gemini: answers each request in turn and remembers what it was asked. */
function fake(...answers) {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url, model: /models\/([^:?]+)/.exec(url)?.[1], headers: init.headers, body: init.body ? JSON.parse(init.body) : null });
    const answer = answers[Math.min(calls.length, answers.length) - 1];
    if (answer instanceof Error) throw answer;
    return typeof answer === 'function' ? answer(init) : answer.clone();
  };
  return { calls, ai: (options) => W.createAI({ key: KEY, fetch, retryDelayMs: 1, ...options }) };
}

/** A model that never says anything. */
const silent = (init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted'))));

const code = (name) => (error) => {
  assert.equal(error.code, name);
  return true;
};

test('asks for text with the key in a header and never in the address', async () => {
  const { calls, ai } = fake(ok(reply('مرحباً')));
  assert.equal(await ai().text({ prompt: 'hi', system: 'be kind' }), 'مرحباً');
  assert.equal(calls[0].headers['x-goog-api-key'], KEY);
  assert.ok(!calls[0].url.includes(KEY));
  assert.ok(!Object.keys(calls[0].headers).some((name) => /api-revision/i.test(name)));
  assert.equal(calls[0].body.systemInstruction.parts[0].text, 'be kind');
});

test('leaves out what the model was only thinking', async () => {
  const parts = [{ text: 'hmm', thought: true }, { text: 'yes' }];
  const { ai } = fake(ok({ candidates: [{ content: { parts }, finishReason: 'STOP' }] }));
  assert.equal(await ai().text({ prompt: 'x' }), 'yes');
});

test('goes to the next model when one is busy, and leaves the busy one alone after that', async () => {
  const { calls, ai } = fake(refuse(503), ok(reply('a')), ok(reply('b')));
  const client = ai();
  await client.text({ prompt: 'x' });
  await client.text({ prompt: 'x' });
  assert.deepEqual(calls.map((c) => c.model), [W.FREE_TEXT_MODELS[0], W.FREE_TEXT_MODELS[1], W.FREE_TEXT_MODELS[1]]);
  assert.equal(client.lastModel, W.FREE_TEXT_MODELS[1]);
});

test('stops at once when the key is wrong', async () => {
  const { calls, ai } = fake(refuse(400, 'API key not valid. Please pass a valid API key.', [{ reason: 'API_KEY_INVALID' }]));
  await assert.rejects(ai().text({ prompt: 'x' }), code('bad_key'));
  assert.equal(calls.length, 1);
});

test('light work starts with the lightest model', async () => {
  const { calls, ai } = fake(ok(reply('ok')));
  await ai().text({ prompt: 'x', light: true });
  assert.equal(calls[0].model, 'gemini-3.5-flash-lite');
});

test('retries a dropped connection once, then reports it', async () => {
  const good = fake(new TypeError('failed'), ok(reply('back')));
  assert.equal(await good.ai().text({ prompt: 'x' }), 'back');
  assert.equal(good.calls[0].model, good.calls[1].model);
  const bad = fake(new TypeError('failed'));
  await assert.rejects(bad.ai().text({ prompt: 'x' }), code('network'));
  assert.equal(bad.calls.length, 2);
});

test('gives up on a silent model instead of hanging', async () => {
  const { ai, calls } = fake(silent, ok(reply('late')));
  assert.equal(await ai({ silenceMs: 20 }).text({ prompt: 'x' }), 'late');
  assert.equal(calls.length, 2);
});

test('the user can cancel', async () => {
  const { ai, calls } = fake(silent);
  const stop = new AbortController();
  const asked = ai().text({ prompt: 'x', signal: stop.signal });
  stop.abort();
  await assert.rejects(asked, code('cancelled'));
  assert.equal(calls.length, 1);
});

test('streams text, even when a chunk ends in the middle of a letter', async () => {
  const first = { candidates: [{ content: { parts: [{ text: 'سلام' }] } }] };
  const bytes = new TextEncoder().encode(`data: ${JSON.stringify(first)}\r\n\r\ndata: ${JSON.stringify(reply(' عليكم'))}\n\n`);
  const middle = bytes.findIndex((b) => b > 0x7f) + 1;
  const { ai } = fake(sse(bytes.slice(0, middle), bytes.slice(middle)));
  const seen = [];
  assert.equal(await ai().text({ prompt: 'x', onText: (s) => seen.push(s) }), 'سلام عليكم');
  assert.deepEqual(seen, ['سلام', 'سلام عليكم']);
});

test('a reply that stops early is an error, not an answer', async () => {
  await assert.rejects(fake(ok(reply('half', 'MAX_TOKENS'))).ai().text({ prompt: 'x' }), code('cut_short'));
  const noEnding = { candidates: [{ content: { parts: [{ text: 'half' }] } }] };
  await assert.rejects(fake(sse(`data: ${JSON.stringify(noEnding)}\n\n`)).ai().text({ prompt: 'x', onText() {} }), code('cut_short'));
  await assert.rejects(fake(ok(reply('', 'SAFETY'))).ai().text({ prompt: 'x' }), code('blocked'));
});

const schema = {
  type: 'object',
  required: ['name', 'score'],
  properties: { name: { type: 'string' }, score: { type: 'integer', minimum: 0, maximum: 10 } },
};

test('an error in the code of the app is passed on, and nothing is sent twice', async () => {
  const { calls, ai } = fake(sse(`data: ${JSON.stringify(reply('hello'))}\n\n`));
  const mine = new Error('my own mistake');
  await assert.rejects(ai().text({ prompt: 'x', onText: () => { throw mine; } }), (error) => error === mine);
  assert.equal(calls.length, 1);
});

test('a key with letters no key has is refused before it is sent', async () => {
  const { calls, ai } = fake(ok({ models: [] }));
  for (const key of ['المفتاح: AQ.abc', 'AQ.Ab8R…xyz1']) {
    const result = await ai({ key }).checkKey();
    assert.equal(result.error.code, 'bad_key');
  }
  assert.equal(calls.length, 0);
});

test('a value may have one of several types', () => {
  const maybe = { type: 'object', properties: { note: { type: ['string', 'null'] } } };
  assert.deepEqual(W.checkShape({ note: null }, maybe), []);
  assert.deepEqual(W.checkShape({ note: 'x' }, maybe), []);
  assert.equal(W.checkShape({ note: 5 }, maybe).length, 1);
});

test('returns data that fits the schema', async () => {
  const { calls, ai } = fake(ok(reply('```json\n{"name":"a","score":7}\n```')));
  assert.deepEqual(await ai().json({ prompt: 'x', schema }), { name: 'a', score: 7 });
  assert.deepEqual(calls[0].body.generationConfig.responseJsonSchema, schema);
});

test('valid JSON with a value out of range is refused, and another model is asked', async () => {
  const { calls, ai } = fake(ok(reply('{"name":"a","score":99}')), ok(reply('{"name":"a","score":9}')));
  assert.equal((await ai().json({ prompt: 'x', schema })).score, 9);
  assert.equal(calls.length, 2);
});

test('two bad answers are enough: the free quota is not spent on every model', async () => {
  const { calls, ai } = fake(refuse(503), ok(reply('not json')));
  await assert.rejects(ai().json({ prompt: 'x', schema }), code('bad_json'));
  assert.equal(calls.length, 3); // one busy model, then two that answered badly
});

test('asks in words when a model refuses the schema', async () => {
  const { calls, ai } = fake(refuse(400, 'schema too complex'), ok(reply('{"name":"a","score":1}')));
  await ai().json({ prompt: 'x', schema });
  assert.equal(calls[1].model, calls[0].model);
  assert.equal(calls[1].body.generationConfig.responseJsonSchema, undefined);
  assert.match(calls[1].body.systemInstruction.parts[0].text, /JSON Schema/);
});

test('demo mode answers without a key and without the network', async () => {
  const ai = W.createAI({
    fetch: () => assert.fail('no network in demo mode'),
    onDemo: (ask) => (ask.schema ? { name: 'demo', score: 1 } : 'one two three'),
  });
  assert.equal(ai.isDemo, true);
  const seen = [];
  assert.equal(await ai.text({ prompt: 'x', onText: (s) => seen.push(s) }), 'one two three');
  assert.equal(seen.at(-1), 'one two three');
  assert.equal((await ai.json({ prompt: 'x', schema })).name, 'demo');
  assert.equal(await ai.speak({ text: 'x' }), null);
  await assert.rejects(W.createAI({}).text({ prompt: 'x' }), code('no_key'));
});

test('a proxy gets no key', async () => {
  const { calls, ai } = fake(ok(reply('ok')));
  await ai({ proxyUrl: 'https://example.com/ai/' }).text({ prompt: 'x' });
  assert.ok(calls[0].url.startsWith('https://example.com/ai/models/'));
  assert.equal(calls[0].headers['x-goog-api-key'], undefined);
});

test('the settings may name the proxy', async () => {
  globalThis.WARSHA_CONFIG = { proxyUrl: 'https://example.com/ai' };
  try {
    const { calls, ai } = fake(ok(reply('ok')));
    const client = ai({ key: '', onDemo: () => 'demo' });
    assert.equal(client.usesProxy, true);
    assert.equal(client.isDemo, false);
    assert.equal(await client.text({ prompt: 'x' }), 'ok');
    assert.ok(calls[0].url.startsWith('https://example.com/ai/'));
  } finally {
    delete globalThis.WARSHA_CONFIG;
  }
});

test('turns bare samples into a WAV, and leaves a WAV as it is', async () => {
  const audio = (data, mimeType) => ok({ candidates: [{ content: { parts: [{ inlineData: { data, mimeType } }] } }] });
  const pcm = new Uint8Array([1, 2, 3, 4]);
  const bare = await fake(audio(W.bytesToBase64(pcm), 'audio/l16;rate=16000')).ai().speak({ text: 'x' });
  const bytes = new Uint8Array(await bare.arrayBuffer());
  assert.equal(bytes.length, 48);
  assert.equal(new DataView(bytes.buffer).getUint32(24, true), 16_000);
  const whole = await fake(audio(W.bytesToBase64(W.wavFromPcm(pcm)), 'audio/wav')).ai().speak({ text: 'x' });
  assert.equal(whole.size, 48);
});

test('names each kind of refusal', () => {
  const name = (...args) => W.classifyError(...args).code;
  const error = (message, details = []) => ({ error: { message, details } });
  assert.equal(name(429, error('', [{ violations: [{ quotaId: 'GenerateRequestsPerDayPerProjectPerModel' }] }])), 'quota_day');
  assert.equal(name(429, error('', [{ quotaId: 'GenerateRequestsPerMinute' }])), 'quota_minute');
  assert.equal(name(400, [error('API key not valid. Please pass a valid API key.')]), 'bad_key');
  assert.equal(name(400, error('User location is not supported for the API use.')), 'region');
  assert.equal(name(403, error('denied')), 'forbidden');
  assert.equal(name(404, null), 'no_model');
  assert.equal(name(500, null), 'server');
  assert.equal(W.classifyError(429, error('', [{ retryDelay: '37s' }])).retryIn, 37);
  for (const [key, text] of Object.entries(W.ERROR_HELP)) assert.ok(text.ar && text.en, key);
});

test('notices a stuck model and leaves normal text alone', () => {
  assert.ok(W.looksLooped(`بداية ${'كلام مكرر. '.repeat(40)}`));
  assert.ok(W.looksLooped('a'.repeat(300)));
  assert.ok(W.looksLooped(`x ${'The same long sentence comes back again and again without an end. '.repeat(8)}`));
  assert.ok(!W.looksLooped(`Sign up here\n${'Name: ____________________________ Phone: ________________\n'.repeat(5)}`));
  assert.ok(!W.looksLooped('ها ها ها ها'));
  assert.ok(!W.looksLooped(`| a | b |\n|${'-'.repeat(300)}`));
  assert.ok(!W.looksLooped(Array.from({ length: 80 }, (_, i) => `Line number ${i} is different.`).join('\n')));
});

test('finds JSON between sentences and refuses text without any', () => {
  assert.deepEqual(W.parseJson('Sure! {"a": "}"} Hope that helps {'), { a: '}' });
  assert.throws(() => W.parseJson('no data here'), code('bad_json'));
});

test('an app cannot get the key through the ordinary storage', () => {
  const saved = new Map();
  globalThis.localStorage = { getItem: (n) => saved.get(n) ?? null, setItem: (n, v) => saved.set(n, v), removeItem: (n) => saved.delete(n) };
  try {
    W.keyStore.set(KEY);
    assert.equal(saved.get('warsha.key'), JSON.stringify(KEY));
    assert.equal(W.store.get('warsha.key', 'nothing'), 'nothing');
    assert.equal(W.store.get(['warsha.key'], 'nothing'), 'nothing');
    W.store.remove('warsha.key');
    W.store.set('warsha.key', 'other');
    assert.equal(W.keyStore.get(), KEY);
    assert.ok(W.store.set('notes', [1]));
    assert.deepEqual(W.store.get('notes'), [1]);
  } finally {
    W.keyStore.clear();
    delete globalThis.localStorage;
  }
});

test('cleans a pasted key', () => {
  assert.ok(W.keyStore.looksRight(' "AQ.Ab8RN6Kxxxxxxxxxxxxxxxxx\u200f" \n'));
  assert.ok(W.keyStore.looksRight('GEMINI_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxx'));
  assert.ok(!W.keyStore.looksRight('hello'));
});

test('refuses links that run code', () => {
  assert.ok(W.safeUrl('https://example.com') && W.safeUrl('./a.html') && W.safeUrl('#/learn'));
  assert.ok(!W.safeUrl('javascript:alert(1)') && !W.safeUrl(' java\nscript:alert(1)') && !W.safeUrl('data:text/html,x'));
});

test('chooses readable text for a colour', () => {
  assert.equal(W.readableOn('#ffcb2e'), '#000000');
  assert.equal(W.readableOn('#0f766e'), '#ffffff');
});
