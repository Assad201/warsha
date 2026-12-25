/**
 * The rules that both servers follow. Nothing here depends on Node or on Cloudflare,
 * so the same file runs in both places and in the tests.
 *
 * A server like this keeps your key secret, but anyone who finds its address can still
 * spend your quota. That is why every request is checked and counted before it is sent on.
 */

export const UPSTREAM = 'https://generativelanguage.googleapis.com/v1beta';

/** The same free models as in warsha.js. A test keeps the two lists equal. */
export const FREE_MODELS = [
  'gemini-3.8-flash',
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
];

const LONGEST_REPLY_MS = 180_000;
const MINUTE = 60_000;

/* ------------------------------------------------------------------ settings */

/** Reads the settings from environment variables, and says clearly what is wrong with them. */
export function settingsFromEnv(env) {
  const number = (name, fallback) => {
    if (env[name] === undefined || env[name] === '') return fallback;
    const value = Number(env[name]);
    if (!Number.isInteger(value) || value < 1) throw new Error(`${name} must be a whole number above zero.`);
    return value;
  };
  return {
    origins: readOrigins(env.ALLOWED_ORIGINS),
    maxBodyBytes: number('MAX_BODY_BYTES', 5_000_000),
    maxOutputTokens: number('MAX_OUTPUT_TOKENS', 8192),
    perMinute: number('REQUESTS_PER_MINUTE', 10),
    perVisitorDay: number('REQUESTS_PER_VISITOR_DAY', 40),
    perDay: number('REQUESTS_PER_DAY', 300),
  };
}

function readOrigins(text) {
  const list = String(text ?? '')
    .split(',')
    .map((item) => item.trim().replace(/\/$/, ''))
    .filter(Boolean);
  if (!list.length) throw new Error('ALLOWED_ORIGINS is missing. Example: https://your-name.github.io');
  for (const item of list) {
    if (!URL.canParse(item) || new URL(item).origin !== item) {
      throw new Error(`ALLOWED_ORIGINS: "${item}" is not an origin. Write it like https://your-name.github.io`);
    }
  }
  return list;
}

/* -------------------------------------------------------------------- errors */

const STATUS_NAMES = {
  400: 'INVALID_ARGUMENT',
  401: 'UNAUTHENTICATED',
  403: 'PERMISSION_DENIED',
  404: 'NOT_FOUND',
  405: 'INVALID_ARGUMENT',
  413: 'INVALID_ARGUMENT',
  429: 'RESOURCE_EXHAUSTED',
  500: 'INTERNAL',
  502: 'UNAVAILABLE',
  503: 'UNAVAILABLE',
};

/** An error in the shape that Google uses, so `classifyError` in warsha.js understands it. */
export function googleError(code, message, details = []) {
  return { error: { code, message, status: STATUS_NAMES[code] ?? 'UNKNOWN', details } };
}

const retryAfter = (seconds) => ({ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: `${seconds}s` });

/** Keeps what the app needs from Google's error, and drops anything about your project or key. */
export function cleanUpstreamError(status, body) {
  const error = (Array.isArray(body) ? body[0] : body)?.error ?? {};
  const details = [];
  for (const item of Array.isArray(error.details) ? error.details : []) {
    if (item?.retryDelay) details.push(retryAfter(parseFloat(item.retryDelay) || 0));
    if (item?.reason) details.push({ reason: String(item.reason) });
    if (Array.isArray(item?.violations)) {
      details.push({ violations: item.violations.map((one) => ({ quotaId: String(one?.quotaId ?? '') })) });
    }
  }
  const message = String(error.message ?? '')
    .replace(/(AIza|AQ\.)[\w.-]+/g, '[key]')
    .replace(/projects\/[\w-]+/g, '[project]')
    .replace(/\d{6,}/g, '[number]');
  return googleError(status, message || 'Gemini refused the request.', details);
}

/* ------------------------------------------------------------------ requests */

/** Only two kinds of request exist. Everything else is refused, so the key cannot be used for other things. */
export function readRoute(method, pathname) {
  if (pathname === '/models') {
    return method === 'GET' ? { kind: 'models' } : { refusal: [405, 'Use GET for /models.'] };
  }
  const match = /^\/models\/([\w.-]+):(generateContent|streamGenerateContent)$/.exec(pathname);
  if (!match) return { refusal: [404, 'This server only answers /models/<model>:generateContent and :streamGenerateContent.'] };
  if (method !== 'POST') return { refusal: [405, 'Use POST to ask a model.'] };
  if (!FREE_MODELS.includes(match[1])) return { refusal: [404, 'This model is not on the list of this server.'] };
  return { kind: 'ask', model: match[1], action: match[2] };
}

const BODY_FIELDS = ['contents', 'systemInstruction', 'generationConfig'];
/** Settings that the library uses or that cost nothing extra. Others are left out, whatever their spelling. */
const CONFIG_FIELDS = ['maxOutputTokens', 'responseMimeType', 'responseJsonSchema', 'responseModalities', 'speechConfig', 'temperature', 'topP', 'thinkingConfig'];
const PART_FIELDS = ['text', 'inlineData', 'speech_metadata', 'thought', 'thoughtSignature'];
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Checks the request and limits how long the answer may be.
 * Tools and links to files are refused, because they can use far more of your quota than the text shows.
 */
export function checkBody(text, { maxOutputTokens }) {
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return { refusal: [400, 'The request is not valid JSON.'] };
  }
  if (!isObject(body) || !Array.isArray(body.contents) || !body.contents.length) {
    return { refusal: [400, 'The request needs "contents".'] };
  }
  const extra = Object.keys(body).find((name) => !BODY_FIELDS.includes(name));
  if (extra) return { refusal: [400, `This server does not accept "${extra.slice(0, 40)}".`] };
  const turns = body.systemInstruction === undefined ? body.contents : [...body.contents, body.systemInstruction];
  for (const turn of turns) {
    if (!Array.isArray(turn?.parts)) return { refusal: [400, 'Every message needs "parts".'] };
    for (const part of turn.parts) {
      if (!isObject(part) || Object.keys(part).some((name) => !PART_FIELDS.includes(name))) {
        return { refusal: [400, 'This server accepts text and inline files only.'] };
      }
    }
  }
  if (body.generationConfig !== undefined && !isObject(body.generationConfig)) {
    return { refusal: [400, '"generationConfig" must be an object.'] };
  }
  // Google reads `candidate_count` as well as `candidateCount`, so the list names what may pass and not what may not.
  const generationConfig = Object.fromEntries(Object.entries(body.generationConfig ?? {}).filter(([name]) => CONFIG_FIELDS.includes(name)));
  const asked = generationConfig.maxOutputTokens;
  generationConfig.maxOutputTokens = Number.isInteger(asked) && asked > 0 ? Math.min(asked, maxOutputTokens) : maxOutputTokens;
  return { body: { ...body, generationConfig } };
}

/** Reads a body, and gives up as soon as it is larger than allowed. Returns null then. */
async function readLimited(stream, maxBytes) {
  if (!stream) return '';
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.length;
    if (size > maxBytes) {
      reader.cancel().catch(() => {});
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
}

/* -------------------------------------------------------------------- limits */

const pacificDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' });

/**
 * Counts requests in memory. The day changes at midnight Pacific time, like Google's own count.
 *
 * Be honest with yourself about what this does: the counts start again at zero whenever the
 * server restarts, and two copies of the server do not share them. It stops accidents and
 * casual misuse. See the README for real protection.
 */
export function createLimiter({ perMinute, perVisitorDay, perDay }, now = Date.now) {
  let day = '';
  let total = 0;
  const visitors = new Map();
  return {
    /** Counts one request. Returns null when it may go on, or the reason and the wait. */
    take(visitor) {
      const time = now();
      const today = pacificDate.format(time);
      if (today !== day) {
        day = today;
        total = 0;
        visitors.clear(); // the list can never grow beyond `perDay` visitors
      }
      const seen = visitors.get(visitor) ?? { today: 0, recent: [] };
      const recent = seen.recent.filter((at) => at > time - MINUTE);
      if (recent.length >= perMinute) return { reason: 'minute', retryIn: Math.ceil((recent[0] + MINUTE - time) / 1000) };
      if (seen.today >= perVisitorDay || total >= perDay) return { reason: 'day', retryIn: 0 };
      recent.push(time);
      visitors.set(visitor, { today: seen.today + 1, recent });
      total += 1;
      return null;
    },
  };
}

/** One name for one visitor. A home connection owns a whole IPv6 block, so the block is counted as one. */
export function visitorId(address) {
  const ip = String(address ?? '')
    .trim()
    .toLowerCase()
    .replace(/%.*$/, '')
    .replace(/^::ffff:(?=\d+\.)/, '');
  if (!ip) return 'unknown';
  if (!ip.includes(':')) return ip;
  const [start, end] = ip.split('::').map((side) => side.split(':').filter(Boolean));
  const middle = end ? Array(Math.max(0, 8 - start.length - end.length)).fill('0') : [];
  const groups = [...start, ...middle, ...(end ?? [])].slice(0, 4);
  return `${groups.map((group) => group.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

/* --------------------------------------------------------------------- proxy */

/**
 * Makes the function that answers one request.
 *
 * @param {object} options
 * @param {string} options.key Your Gemini key, from the environment
 * @param {ReturnType<typeof settingsFromEnv>} options.settings
 * @param {(visitor: string) => Promise<boolean>} [options.allow] A limit counted outside this process
 * @param {typeof fetch} [options.fetch]
 * @param {string} [options.upstream]
 * @param {ReturnType<typeof createLimiter>} [options.limiter]
 * @returns {(request: Request, about?: {address?: string, signal?: AbortSignal}) => Promise<Response>}
 */
export function createProxy({ key, settings, allow, fetch: doFetch = globalThis.fetch, upstream = UPSTREAM, limiter = createLimiter(settings) }) {
  if (!key) throw new Error('GEMINI_API_KEY is missing.');

  return async function answer(request, { address = '', signal } = {}) {
    const origin = request.headers.get('origin') ?? '';
    const known = settings.origins.includes(origin);
    const headers = {
      Vary: 'Origin',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...(known && { 'Access-Control-Allow-Origin': origin }),
    };
    const send = (status, body) =>
      new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' } });
    const refuse = (code, message, details) => send(code, googleError(code, message, details));

    if (!known) return refuse(403, 'This address is not in ALLOWED_ORIGINS.');
    if (request.method === 'OPTIONS') {
      const allowed = {
        'Access-Control-Allow-Methods': 'GET, POST',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '600',
      };
      return new Response(null, { status: 204, headers: { ...headers, ...allowed } });
    }

    const route = readRoute(request.method, new URL(request.url).pathname);
    if (route.refusal) return refuse(...route.refusal);
    if (route.kind === 'models') return send(200, { models: FREE_MODELS.map((name) => ({ name: `models/${name}` })) });

    const text = await readLimited(request.body, settings.maxBodyBytes);
    if (text === null) return refuse(413, 'The request is too large for this server.');
    const checked = checkBody(text, settings);
    if (checked.refusal) return refuse(...checked.refusal);

    const visitor = visitorId(address);
    if (allow && !(await allow(visitor))) return refuse(429, 'Too many requests in one minute.', [retryAfter(60)]);
    const wait = limiter.take(visitor);
    if (wait?.reason === 'minute') return refuse(429, 'Too many requests in one minute.', [retryAfter(wait.retryIn)]);
    if (wait) return refuse(429, 'The number of requests per day on this server is used up.');

    // The address is built from checked parts only. Nothing the visitor wrote ends up in it.
    const target = `${upstream}/models/${route.model}:${route.action}${route.action === 'streamGenerateContent' ? '?alt=sse' : ''}`;
    let reply;
    try {
      reply = await doFetch(target, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(checked.body),
        signal: AbortSignal.any([AbortSignal.timeout(LONGEST_REPLY_MS), ...(signal ? [signal] : [])]),
      });
    } catch {
      return refuse(502, 'Could not reach Gemini.');
    }
    if (!reply.ok) return send(reply.status, cleanUpstreamError(reply.status, await reply.json().catch(() => null)));
    // The body is passed on as it arrives, so that streaming still works.
    return new Response(reply.body, {
      status: 200,
      headers: { ...headers, 'Content-Type': reply.headers.get('content-type') ?? 'application/json; charset=utf-8' },
    });
  };
}
