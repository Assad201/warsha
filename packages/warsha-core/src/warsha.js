/**
 * Warsha core: one readable file, no dependencies.
 *
 * It talks to the free tier of the Gemini API from a browser (or Node 20+) and
 * takes care of the things that usually break a first AI app: a busy model, a
 * used-up quota, a silent connection, broken JSON, a reply that stops half way,
 * and unsafe HTML.
 *
 * MIT licence.
 */

export const VERSION = '0.1.0';

export const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
export const KEY_PAGE = 'https://aistudio.google.com/apikey';
export const LIMITS_PAGE = 'https://aistudio.google.com/rate-limit';

/**
 * Models with a free tier, best first. Checked against
 * https://ai.google.dev/gemini-api/docs/pricing on 2026-12-25.
 * Each model has its own quota, so the next one can often answer when the first is used up.
 */
export const FREE_TEXT_MODELS = ['gemini-3.8-flash', 'gemini-helium', 'gemini-4-hydrogen', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
export const FREE_LIGHT_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash'];
export const FREE_VOICE_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];

/* ------------------------------------------------------------------ language */

/** @typedef {'ar'|'en'} Lang */

/** Starts with the language of the page, so `<html lang="en">` is all an English page needs. */
let currentLang = globalThis.document?.documentElement?.lang?.startsWith('ar') ? 'ar' : 'en';

export function getLang() {
  return currentLang;
}

/** Sets the language, and the page direction when there is a page. */
export function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'ar';
  if (typeof document !== 'undefined') {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  }
  return currentLang;
}

/** Picks the text for the current language from `{ ar, en }`. Plain strings pass through. */
export function t(text, lang = currentLang) {
  if (text === null || text === undefined) return '';
  if (typeof text !== 'object') return String(text);
  return text[lang] ?? text.ar ?? text.en ?? '';
}

/* ------------------------------------------------------------------- storage */

const KEY_NAME = 'warsha.key';

/** Storage that never throws: private windows and sandboxed previews may refuse it. */
const disk = {
  get(name, fallback = null) {
    try {
      const raw = globalThis.localStorage.getItem(name);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(name, value) {
    try {
      globalThis.localStorage.setItem(name, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  remove(name) {
    try {
      globalThis.localStorage.removeItem(name);
    } catch {
      /* nothing was stored */
    }
  },
};

/** Saves things on this device. The key is not among them: only `keyStore` may touch it. */
export const store = {
  get: (name, fallback = null) => (`${name}` === KEY_NAME ? fallback : disk.get(`${name}`, fallback)),
  set: (name, value) => `${name}` !== KEY_NAME && disk.set(`${name}`, value),
  remove(name) {
    if (`${name}` !== KEY_NAME) disk.remove(`${name}`);
  },
};

let keyInMemory = '';

/** The user's own key. It stays in this browser and is sent to Google only. */
export const keyStore = {
  get() {
    return keyInMemory || disk.get(KEY_NAME, '') || '';
  },
  /** With `remember: false` the key is forgotten when the page closes. */
  set(key, { remember = true } = {}) {
    keyInMemory = cleanKey(key);
    if (remember) disk.set(KEY_NAME, keyInMemory);
    else disk.remove(KEY_NAME);
  },
  clear() {
    keyInMemory = '';
    disk.remove(KEY_NAME);
  },
  isRemembered() {
    return Boolean(disk.get(KEY_NAME, ''));
  },
  /** A quick look at the shape only. `ai.checkKey()` asks Google. */
  looksRight(key) {
    return /^(AIza|AQ\.)[\w.-]{20,}$/.test(cleanKey(key));
  },
};

/** Pasting often adds spaces, quotes, `API_KEY=` or invisible direction marks. */
function cleanKey(key) {
  return String(key ?? '')
    .replace(/[\s"'`\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/^\w*KEY[=:]/i, '');
}

/* -------------------------------------------------------------------- errors */

/** What went wrong and what to do about it, in words a beginner can use. */
export const ERROR_HELP = {
  no_key: {
    ar: 'لم تضف مفتاح Gemini بعد. أنشئ مفتاحاً مجانياً من Google AI Studio ثم الصقه هنا.',
    en: 'No Gemini key yet. Create a free one in Google AI Studio, then paste it here.',
  },
  bad_key: {
    ar: 'لم تقبل Google هذا المفتاح. انسخه كاملاً مرة أخرى. إذا أنشأته الآن فانتظر دقيقة ثم أعد المحاولة.',
    en: 'Google did not accept this key. Copy all of it again. If you just created it, wait a minute and retry.',
  },
  forbidden: {
    ar: 'المفتاح صحيح لكنه لا يملك الإذن. افتح AI Studio وتأكد من حالة المشروع وقيود المفتاح.',
    en: 'The key is real but has no permission. Open AI Studio and check the project status and key restrictions.',
  },
  region: {
    ar: 'خدمة Gemini المجانية غير متاحة في هذا البلد.',
    en: 'The free Gemini API is not available in this country.',
  },
  no_model: {
    ar: 'هذا النموذج لم يعد متاحاً لمفتاحك. اختر الوضع التلقائي.',
    en: 'This model is not available to your key any more. Choose the automatic mode.',
  },
  quota_minute: {
    ar: 'أرسلت طلبات كثيرة في دقيقة واحدة. انتظر قليلاً ثم أعد المحاولة.',
    en: 'Too many requests in one minute. Wait a little, then try again.',
  },
  quota_day: {
    ar: 'انتهت حصتك المجانية لهذا اليوم. تتجدد عند منتصف الليل بتوقيت المحيط الهادئ.',
    en: 'Your free quota for today is used up. It renews at midnight Pacific time.',
  },
  too_large: {
    ar: 'الملف كبير جداً. جرّب صورة أصغر أو تسجيلاً أقصر.',
    en: 'The file is too large. Try a smaller image or a shorter recording.',
  },
  bad_request: {
    ar: 'لم تفهم Google شكل الطلب. هذا خطأ في الكود، وليس منك.',
    en: 'Google did not understand the request. That is a bug in the code, not something you did.',
  },
  blocked: {
    ar: 'رفض النموذج الإجابة لأسباب تتعلق بالسلامة. غيّر صياغة الطلب.',
    en: 'The model declined for safety reasons. Try different wording.',
  },
  cut_short: {
    ar: 'توقف الرد قبل أن يكتمل. اطلب إجابة أقصر أو قسّم العمل إلى أجزاء.',
    en: 'The reply stopped before the end. Ask for something shorter, or split the work into parts.',
  },
  looped: {
    ar: 'علق النموذج في تكرار الكلام نفسه. أعد المحاولة.',
    en: 'The model got stuck repeating itself. Try again.',
  },
  empty: {
    ar: 'وصل رد فارغ. أعد المحاولة.',
    en: 'The reply was empty. Try again.',
  },
  bad_json: {
    ar: 'لم يصل الرد بالشكل المطلوب. أعد المحاولة.',
    en: 'The reply did not have the expected shape. Try again.',
  },
  server: {
    ar: 'خوادم Google مشغولة الآن. أعد المحاولة بعد قليل.',
    en: 'Google is busy right now. Try again shortly.',
  },
  timeout: {
    ar: 'تأخر الرد كثيراً. تأكد من اتصالك ثم أعد المحاولة.',
    en: 'The reply took too long. Check your connection, then try again.',
  },
  network: {
    ar: 'تعذر الوصول إلى الخدمة. تأكد من الإنترنت.',
    en: 'Could not reach the service. Check your internet connection.',
  },
  cancelled: { ar: 'أُلغي الطلب.', en: 'The request was cancelled.' },
  no_mic: {
    ar: 'لم يُسمح باستخدام الميكروفون. اسمح به من إعدادات المتصفح ثم أعد المحاولة.',
    en: 'The microphone is not allowed. Allow it in the browser settings, then try again.',
  },
  bad_file: { ar: 'تعذر فتح هذا الملف. جرّب ملفاً آخر.', en: 'This file could not be opened. Try another one.' },
  unknown: { ar: 'حدث خطأ غير متوقع. أعد المحاولة.', en: 'Something unexpected happened. Try again.' },
};

export class WarshaError extends Error {
  constructor(code, { status = 0, detail = '', retryIn = 0 } = {}) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = 'WarshaError';
    this.code = code;
    this.status = status;
    /** The technical message from Google. Show it to developers, not to users. */
    this.detail = detail;
    /** Seconds until it is worth trying again, when Google says so. */
    this.retryIn = retryIn;
  }
  /** A sentence you can show to the user. */
  say(lang = currentLang) {
    return t(ERROR_HELP[this.code] || ERROR_HELP.unknown, lang);
  }
}

/** Turns anything that was thrown into a sentence for the user. */
export function explain(error, lang = currentLang) {
  return error instanceof WarshaError ? error.say(lang) : t(ERROR_HELP.unknown, lang);
}

/** Reads Google's reply to a refused request. Some endpoints wrap the error in an array. */
export function classifyError(status, body) {
  const root = Array.isArray(body) ? body[0] : body;
  const error = root?.error ?? {};
  const message = String(error.message ?? '');
  const details = Array.isArray(error.details) ? error.details : [];
  const all = `${message} ${JSON.stringify(details)}`;
  const retryIn = parseFloat(details.find((d) => d?.retryDelay)?.retryDelay) || 0;
  let code = 'unknown';
  if (status === 429) code = /per ?day/i.test(all) ? 'quota_day' : 'quota_minute';
  else if (status === 401 || /API_KEY_INVALID|API key not valid|key expired/i.test(all)) code = 'bad_key';
  else if (/location is not supported|not available in your (country|region)/i.test(all)) code = 'region';
  else if (status === 403) code = 'forbidden';
  else if (status === 404) code = 'no_model';
  else if (status === 413 || /payload size|too large|exceeds the maximum/i.test(all)) code = 'too_large';
  else if (status === 400) code = 'bad_request';
  else if (status === 408) code = 'timeout';
  else if (status >= 500) code = 'server';
  return new WarshaError(code, { status, detail: message.slice(0, 300), retryIn });
}

/** After these, another model may still answer. */
const TRY_NEXT_MODEL = new Set(['no_model', 'quota_minute', 'quota_day', 'server', 'timeout', 'empty', 'looped', 'bad_json', 'bad_request']);

/** Here a model did answer, and used up quota. If two fail this way, the request itself is probably the problem. */
const ANSWERED_BADLY = new Set(['empty', 'looped', 'bad_json', 'bad_request']);

/* ------------------------------------------------------------- reading replies */

/**
 * True when the end of a text is the same piece over and over, which is how a
 * stuck model looks. A form or a song can repeat a line a few times, so that is allowed.
 */
export function looksLooped(text) {
  const tail = String(text).slice(-3600);
  for (let size = 1; size <= 600; size += 1) {
    const copies = Math.max(6, Math.ceil(240 / size));
    if (size * copies > tail.length) {
      if (copies === 6) break;
      continue;
    }
    const piece = tail.slice(-size);
    if (!/[\p{L}\p{N}]/u.test(piece)) continue; // a table rule or a row of dots is not a loop
    let same = true;
    for (let i = 2; same && i <= copies; i += 1) {
      const end = tail.length - size * (i - 1);
      same = tail.slice(end - size, end) === piece;
    }
    if (same) return true;
  }
  return false;
}

/** Finds the JSON in a reply, even inside a code fence or between sentences. */
export function parseJson(text) {
  const source = String(text ?? '').trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(source)?.[1];
  for (const candidate of [source, fenced, outerBlock(source)]) {
    if (!candidate) continue;
    try {
      return JSON.parse(candidate);
    } catch {
      /* try the next shape */
    }
  }
  throw new WarshaError('bad_json', { detail: source.slice(0, 120) });
}

/** The first complete {...} or [...] in a text, ignoring brackets inside strings. */
function outerBlock(text) {
  const start = text.search(/[{[]/);
  if (start < 0) return '';
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i += 1) {
    const c = text[i];
    if (inString) {
      if (c === '\\') i += 1;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === '{' || c === '[') depth += 1;
    else if (c === '}' || c === ']') {
      depth -= 1;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return '';
}

/**
 * Checks a value against the small part of JSON Schema that Warsha uses.
 * Returns a list of problems, empty when the value fits.
 */
export function checkShape(value, schema, path = '$') {
  if (!schema) return [];
  const type = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  const wanted = [schema.type ?? []].flat(); // one type, or a list such as ['string', 'null']
  const fits = !wanted.length || wanted.includes(type) || (wanted.includes('integer') && Number.isInteger(value));
  if (!fits) return [`${path}: expected ${wanted.join(' or ')}, got ${type}`];
  const problems = [];
  if (schema.enum && !schema.enum.includes(value)) problems.push(`${path}: not one of ${schema.enum.join(', ')}`);
  if (typeof schema.minimum === 'number' && value < schema.minimum) problems.push(`${path}: below ${schema.minimum}`);
  if (typeof schema.maximum === 'number' && value > schema.maximum) problems.push(`${path}: above ${schema.maximum}`);
  if (type === 'object') {
    for (const name of schema.required ?? []) {
      if (!Object.hasOwn(value, name)) problems.push(`${path}.${name}: missing`);
    }
    for (const [name, child] of Object.entries(schema.properties ?? {})) {
      if (Object.hasOwn(value, name)) problems.push(...checkShape(value[name], child, `${path}.${name}`));
    }
  }
  if (type === 'array') {
    if (schema.minItems && value.length < schema.minItems) problems.push(`${path}: fewer than ${schema.minItems} items`);
    if (schema.maxItems && value.length > schema.maxItems) problems.push(`${path}: more than ${schema.maxItems} items`);
    if (schema.items) value.forEach((item, i) => problems.push(...checkShape(item, schema.items, `${path}[${i}]`)));
  }
  return problems;
}

function readParts(reply) {
  return reply?.candidates?.[0]?.content?.parts ?? [];
}

function readText(reply) {
  return readParts(reply)
    .filter((part) => typeof part?.text === 'string' && !part.thought)
    .map((part) => part.text)
    .join('');
}

/** Any ending other than STOP means the text is not whole. */
function checkEnding(reason, text) {
  if (!reason || /^(STOP|FINISH_REASON_UNSPECIFIED)$/i.test(reason)) {
    if (!text.trim()) throw new WarshaError('empty');
    return;
  }
  if (/SAFETY|BLOCK|PROHIBITED|SPII|RECITATION/i.test(reason)) throw new WarshaError('blocked', { detail: reason });
  throw new WarshaError(text.trim() ? 'cut_short' : 'empty', { detail: reason });
}

/** Reads server-sent events. A network chunk can end in the middle of a line, or of a letter. */
export async function* readEvents(stream) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = done ? '' : lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        let event;
        try {
          event = JSON.parse(data);
        } catch {
          continue; // a keep-alive or a broken line carries no text
        }
        yield event;
      }
      if (done) return;
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}

/* ----------------------------------------------------------------- the client */

/** An error from the app's own `onText`. It must reach the app as it is, and not look like a lost connection. */
class AppFailure extends Error {}

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new WarshaError('cancelled'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop);
      resolve();
    }, ms);
    if (signal?.aborted) stop();
    else signal?.addEventListener('abort', stop, { once: true });
  });

/**
 * @typedef {object} Ask
 * @property {string} [prompt] What the user wants. Use this or `messages`.
 * @property {{role: 'user'|'model', text: string}[]} [messages] A conversation, oldest first.
 * @property {string} [system] The role and rules for the model.
 * @property {{mime: string, data: string}[]} [files] Base64 images, WAV audio or PDF.
 * @property {boolean} [light] Small work: start with the lightest model and save the stronger quota.
 * @property {AbortSignal} [signal]
 * @property {number} [maxTokens]
 */

/**
 * Creates the AI client.
 *
 * @param {object} [options]
 * @param {string} [options.key] Leave it out to use the key the user saved with `keyStore`.
 * @param {string} [options.proxyUrl] Your own server, which holds the key. See `deploy/`. The settings may give it too.
 * @param {string} [options.model] Try this model first.
 * @param {boolean} [options.demo] Always answer from `onDemo`, without any network.
 * @param {(ask: Ask & {schema?: object}) => unknown} [options.onDemo] Example answers, so the app works before there is a key.
 * @param {(event: {type: string, model?: string, code?: string}) => void} [options.onEvent]
 * @param {typeof fetch} [options.fetch]
 * @param {number} [options.silenceMs] Give up on a model that says nothing for this long.
 * @param {number} [options.totalMs] Give up on one request after this long.
 * @param {number} [options.retryDelayMs] The wait before retrying a dropped connection.
 */
export function createAI(options = {}) {
  const {
    proxyUrl = globalThis.WARSHA_CONFIG?.proxyUrl ?? '',
    model: preferred = '',
    onDemo = null,
    onEvent = () => {},
    silenceMs = 45_000,
    totalMs = 180_000,
    retryDelayMs = 1200,
  } = options;
  const doFetch = options.fetch ?? ((...args) => globalThis.fetch(...args));
  const readKey = () => cleanKey(options.key) || keyStore.get();
  /** Models that just refused, and until when to leave them alone. */
  const resting = new Map();
  let lastModel = '';

  const isDemo = () => options.demo === true || (!proxyUrl && !readKey() && typeof onDemo === 'function');

  function order(models) {
    const now = Date.now();
    const list = [...new Set([preferred, ...models].filter(Boolean))];
    const awake = list.filter((m) => !(resting.get(m) > now));
    return awake.length ? awake : list;
  }

  function rest(model, error) {
    const minutes = { no_model: 7 * 24 * 60, quota_day: 60, quota_minute: 1, server: 5 }[error.code];
    if (minutes) resting.set(model, Date.now() + Math.max(minutes * 60_000, error.retryIn * 1000));
  }

  /**
   * One request that cannot hang: silence ends it, and so does the total limit.
   * `read` receives the response and a function to call whenever something arrives.
   */
  async function request(path, body, signal, read) {
    const key = readKey();
    if (!key && !proxyUrl) throw new WarshaError('no_key');
    // Browsers refuse to send such a key, and that would look like a lost connection.
    if (/[^\x21-\x7e]/.test(key)) throw new WarshaError('bad_key', { detail: 'the key has letters that no key has' });
    if (signal?.aborted) throw new WarshaError('cancelled');
    const controller = new AbortController();
    let timedOut = false;
    const giveUp = () => {
      timedOut = true;
      controller.abort();
    };
    const cancel = () => controller.abort();
    signal?.addEventListener('abort', cancel, { once: true });
    let silence = setTimeout(giveUp, silenceMs);
    const total = setTimeout(giveUp, totalMs);
    const alive = () => {
      clearTimeout(silence);
      silence = setTimeout(giveUp, silenceMs);
    };
    try {
      // Do not add an `Api-Revision` header here: browsers get a 403 for it before the request is sent.
      const headers = proxyUrl ? {} : { 'x-goog-api-key': key };
      if (body) headers['Content-Type'] = 'application/json';
      const response = await doFetch((proxyUrl ? proxyUrl.replace(/\/$/, '') : API_BASE) + path, {
        method: body ? 'POST' : 'GET',
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        credentials: 'omit',
        cache: 'no-store',
      });
      alive();
      if (!response.ok) throw classifyError(response.status, await response.json().catch(() => null));
      return await read(response, alive);
    } catch (error) {
      if (error instanceof WarshaError || error instanceof AppFailure) throw error;
      if (signal?.aborted) throw new WarshaError('cancelled');
      if (timedOut) throw new WarshaError('timeout');
      throw new WarshaError('network', { detail: String(error?.message ?? error).slice(0, 160) });
    } finally {
      clearTimeout(silence);
      clearTimeout(total);
      signal?.removeEventListener('abort', cancel);
    }
  }

  function buildBody(ask, { schema, plain } = {}) {
    const turns = ask.messages?.length ? ask.messages : [{ role: 'user', text: ask.prompt ?? '' }];
    const contents = turns.map((turn) => ({
      role: turn.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(turn.text ?? '') }],
    }));
    const files = (ask.files ?? []).map((file) => ({ inlineData: { mimeType: file.mime, data: file.data } }));
    contents.at(-1).parts.unshift(...files);
    const body = { contents };
    let system = ask.system ?? '';
    const generationConfig = {};
    if (ask.maxTokens) generationConfig.maxOutputTokens = ask.maxTokens;
    if (schema) {
      generationConfig.responseMimeType = 'application/json';
      if (plain) system += `\n\nReply with JSON only. It must match this JSON Schema:\n${JSON.stringify(schema)}`;
      else generationConfig.responseJsonSchema = schema;
    }
    if (system.trim()) body.systemInstruction = { parts: [{ text: system.trim() }] };
    if (Object.keys(generationConfig).length) body.generationConfig = generationConfig;
    return body;
  }

  /** Asks each model in turn until one answers. */
  async function climb(models, signal, attempt) {
    let last = new WarshaError('unknown');
    let badAnswers = 0;
    for (const model of order(models)) {
      for (let tries = 0; tries < 2; tries += 1) {
        try {
          onEvent({ type: 'start', model });
          const answer = await attempt(model);
          lastModel = model;
          onEvent({ type: 'done', model });
          return answer;
        } catch (error) {
          if (error instanceof AppFailure) throw error.cause;
          last = error;
          onEvent({ type: 'refused', model, code: error.code });
          // A dropped connection deserves one more try on the same model. A busy model does not.
          if (error.code !== 'network' || tries > 0) break;
          await sleep(retryDelayMs, signal);
        }
      }
      if (ANSWERED_BADLY.has(last.code)) badAnswers += 1;
      if (!TRY_NEXT_MODEL.has(last.code) || badAnswers === 2) throw last;
      rest(model, last);
    }
    throw last;
  }

  async function streamOnce(model, body, signal, onText) {
    return request(`/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, body, signal, async (response, alive) => {
      let text = '';
      let reason = '';
      for await (const event of readEvents(response.body)) {
        alive();
        if (event.error) throw classifyError(event.error.code ?? 500, event);
        if (event.promptFeedback?.blockReason) throw new WarshaError('blocked', { detail: event.promptFeedback.blockReason });
        const piece = readText(event);
        reason = event.candidates?.[0]?.finishReason ?? reason;
        if (!piece) continue;
        text += piece;
        if (looksLooped(text)) throw new WarshaError('looped');
        try {
          onText(text);
        } catch (error) {
          throw new AppFailure('onText', { cause: error });
        }
      }
      // A connection that closes early gives no reason at all.
      checkEnding(reason || (text ? 'CONNECTION_CLOSED' : ''), text);
      return text.trim();
    });
  }

  async function wholeOnce(model, body, signal) {
    return request(`/models/${encodeURIComponent(model)}:generateContent`, body, signal, async (response) => {
      const reply = await response.json();
      const text = readText(reply);
      checkEnding(reply.candidates?.[0]?.finishReason ?? reply.promptFeedback?.blockReason, text);
      if (looksLooped(text)) throw new WarshaError('looped');
      return text.trim();
    });
  }

  async function demoAnswer(ask) {
    const answer = typeof onDemo === 'function' ? await onDemo(ask) : null;
    if (answer === undefined || answer === null) throw new WarshaError('no_key');
    return answer;
  }

  const modelsFor = (ask) => (ask.light ? FREE_LIGHT_MODELS : FREE_TEXT_MODELS);

  return {
    /** True when answers come from the example data and not from Gemini. */
    get isDemo() {
      return isDemo();
    },
    /** True when there is a key to use. */
    get hasKey() {
      return Boolean(readKey());
    },
    /** True when requests go through your own server, so the user needs no key. */
    get usesProxy() {
      return Boolean(proxyUrl);
    },
    /** The model that gave the last answer. */
    get lastModel() {
      return lastModel;
    },

    /**
     * Asks for text. Give `onText` to receive the text so far while it is being written.
     * If a model fails half way the next one starts again, so `onText` always gets the whole text.
     * @param {Ask & {onText?: (soFar: string) => void}} ask
     * @returns {Promise<string>}
     */
    async text(ask) {
      if (isDemo()) {
        const full = String(await demoAnswer(ask));
        if (ask.onText) {
          const words = full.split(/(?<=\s)/);
          const step = Math.max(1, Math.ceil(words.length / 24));
          for (let i = step; i < words.length; i += step) {
            ask.onText(words.slice(0, i).join(''));
            await sleep(18, ask.signal);
          }
          ask.onText(full);
        }
        return full;
      }
      const body = buildBody(ask);
      return climb(modelsFor(ask), ask.signal, (model) =>
        ask.onText ? streamOnce(model, body, ask.signal, ask.onText) : wholeOnce(model, body, ask.signal),
      );
    },

    /**
     * Asks for data in a fixed shape and checks it before you see it.
     * @param {Ask & {schema: object}} ask
     */
    async json(ask) {
      const read = (raw) => {
        const value = typeof raw === 'string' ? parseJson(raw) : raw;
        const problems = checkShape(value, ask.schema);
        if (problems.length) throw new WarshaError('bad_json', { detail: problems.slice(0, 3).join('; ') });
        return value;
      };
      if (isDemo()) return read(await demoAnswer(ask));
      return climb(modelsFor(ask), ask.signal, async (model) => {
        try {
          return read(await wholeOnce(model, buildBody(ask, { schema: ask.schema }), ask.signal));
        } catch (error) {
          // Some models refuse a schema they find too complex. The same request in words still works.
          if (error.code !== 'bad_request') throw error;
          return read(await wholeOnce(model, buildBody(ask, { schema: ask.schema, plain: true }), ask.signal));
        }
      });
    },

    /**
     * Reads a text aloud. Returns a WAV blob, or null in demo mode (use the browser voice then).
     * @param {{text: string, voice?: string, style?: string, signal?: AbortSignal}} ask
     * @returns {Promise<Blob|null>}
     */
    async speak({ text, voice = 'Kore', style = '', signal }) {
      if (isDemo()) return null;
      const send = (model, part, voiceConfig) => {
        const body = {
          contents: [{ role: 'user', parts: [part] }],
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig } },
        };
        return request(`/models/${encodeURIComponent(model)}:generateContent`, body, signal, async (response) => {
          const audio = readParts(await response.json()).find((p) => p?.inlineData?.data)?.inlineData;
          if (!audio) throw new WarshaError('empty', { detail: 'no audio' });
          return audioBlob(audio.data, audio.mimeType);
        });
      };
      return climb(FREE_VOICE_MODELS, signal, async (model) => {
        const part = { text: String(text) };
        try {
          return await send(model, style ? { ...part, speech_metadata: { style } } : part, { voice });
        } catch (error) {
          // The older request shape, which takes no style.
          if (error.code !== 'bad_request') throw error;
          return send(model, part, { prebuiltVoiceConfig: { voiceName: voice } });
        }
      });
    },

    /** The models this key can see. */
    async listModels(signal) {
      const names = [];
      let page = '';
      for (let i = 0; i < 5; i += 1) {
        const query = `?pageSize=200${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`;
        const reply = await request(`/models${query}`, null, signal, (response) => response.json());
        for (const m of reply.models ?? []) names.push(String(m.name ?? '').replace(/^models\//, ''));
        page = reply.nextPageToken ?? '';
        if (!page) break;
      }
      return names;
    },

    /**
     * Checks the key by listing models, which generates nothing.
     * @returns {Promise<{ok: boolean, error?: WarshaError, free?: string[]}>}
     */
    async checkKey(signal) {
      try {
        const names = new Set(await this.listModels(signal));
        const free = [...new Set([...FREE_TEXT_MODELS, ...FREE_VOICE_MODELS])].filter((m) => names.has(m));
        return { ok: true, free };
      } catch (error) {
        return { ok: false, error };
      }
    },
  };
}

/* --------------------------------------------------------------------- sound */

export function base64ToBytes(base64) {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

export function bytesToBase64(bytes) {
  let text = '';
  // In pieces: spreading a large array into one call overflows the stack.
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}

/** Wraps 16-bit mono samples in a WAV header. */
export function wavFromPcm(pcm, sampleRate = 24_000) {
  const bytes = new Uint8Array(44 + pcm.length);
  const view = new DataView(bytes.buffer);
  const word = (at, text) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  word(0, 'RIFF');
  view.setUint32(4, 36 + pcm.length, true);
  word(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  word(36, 'data');
  view.setUint32(40, pcm.length, true);
  bytes.set(pcm, 44);
  return bytes;
}

/** Gemini sends a whole WAV or bare samples, depending on the model. Players need the WAV. */
function audioBlob(base64, mime = '') {
  const bytes = base64ToBytes(base64);
  const isWav = String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF';
  const rate = Number(/rate=(\d+)/.exec(mime)?.[1]) || 24_000;
  return new Blob([isWav ? bytes : wavFromPcm(bytes, rate)], { type: 'audio/wav' });
}

/** Averages samples down to a lower rate. Speech needs no more than 16 kHz. */
export function resample(samples, from, to) {
  if (from <= to) return samples;
  const ratio = from / to;
  const out = new Float32Array(Math.floor(samples.length / ratio));
  for (let i = 0; i < out.length; i += 1) {
    const start = Math.floor(i * ratio);
    const end = Math.min(samples.length, Math.max(start + 1, Math.floor((i + 1) * ratio)));
    let sum = 0;
    for (let j = start; j < end; j += 1) sum += samples[j];
    out[i] = sum / (end - start);
  }
  return out;
}

export function pcmFromFloat(samples) {
  const view = new DataView(new ArrayBuffer(samples.length * 2));
  samples.forEach((s, i) => {
    const v = Math.max(-1, Math.min(1, s));
    view.setInt16(i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true);
  });
  return new Uint8Array(view.buffer);
}

/**
 * Records the microphone. Every browser records a different format, so the
 * result is always converted to a mono WAV of 16 kHz or less, which Gemini accepts.
 * @returns {Promise<{stop: () => Promise<{mime: string, data: string, seconds: number, blob: Blob, samples: Float32Array, rate: number}>, cancel: () => void}>}
 */
export async function recordVoice({ maxSeconds = 90, onLimit = () => {} } = {}) {
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    throw new WarshaError('no_mic', { detail: String(error?.name ?? error) });
  }
  const release = () => stream.getTracks().forEach((track) => track.stop());
  let recorder;
  const chunks = [];
  try {
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);
    recorder.start(1000);
  } catch (error) {
    release();
    throw new WarshaError('no_mic', { detail: String(error?.name ?? error) });
  }
  const ended = new Promise((resolve) => recorder.addEventListener('stop', resolve, { once: true }));
  const limit = setTimeout(onLimit, maxSeconds * 1000);
  const finish = async () => {
    clearTimeout(limit);
    if (recorder.state !== 'inactive') recorder.stop();
    await ended;
    release();
  };
  return {
    async stop() {
      await finish();
      return voiceToWav(new Blob(chunks, { type: recorder.mimeType }), maxSeconds);
    },
    cancel() {
      finish();
    },
  };
}

/** Converts any sound the browser can play to a mono WAV of 16 kHz or less. */
export async function voiceToWav(blob, maxSeconds = 90) {
  let context;
  try {
    context = new (globalThis.AudioContext ?? globalThis.webkitAudioContext)();
    const decoded = await context.decodeAudioData(await blob.arrayBuffer());
    const rate = Math.min(16_000, decoded.sampleRate);
    const samples = resample(decoded.getChannelData(0), decoded.sampleRate, rate).subarray(0, maxSeconds * rate);
    const wav = wavFromPcm(pcmFromFloat(samples), rate);
    return {
      mime: 'audio/wav',
      data: bytesToBase64(wav),
      seconds: samples.length / rate,
      blob: new Blob([wav], { type: 'audio/wav' }),
      samples,
      rate,
    };
  } catch (error) {
    throw new WarshaError('bad_file', { detail: String(error?.message ?? error) });
  } finally {
    context?.close();
  }
}

/** Reads text with the voice built into the device. Free, and works without a key. */
export function speakWithDevice(text, lang = currentLang) {
  if (!globalThis.speechSynthesis) return false;
  speechSynthesis.cancel();
  const words = new SpeechSynthesisUtterance(String(text));
  words.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
  speechSynthesis.speak(words);
  return true;
}

/* -------------------------------------------------------------------- images */

/** Shrinks a photo before sending it. Phone photos are far larger than Gemini needs. */
export async function imageFromFile(file, { maxSide = 1280, quality = 0.85 } = {}) {
  if (!file?.type?.startsWith('image/')) throw new WarshaError('bad_file', { detail: file?.type ?? 'no file' });
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const paint = canvas.getContext('2d');
    paint.fillStyle = '#fff'; // JPEG has no transparency
    paint.fillRect(0, 0, canvas.width, canvas.height);
    paint.drawImage(image, 0, 0, canvas.width, canvas.height);
    const preview = canvas.toDataURL('image/jpeg', quality);
    return { mime: 'image/jpeg', data: preview.split(',')[1], preview };
  } catch (error) {
    throw new WarshaError('bad_file', { detail: String(error?.message ?? error) });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ---------------------------------------------------------------------- page */

/**
 * Builds an element. Text is always added as text, never as HTML, so nothing the
 * model or a stranger writes can run as code in your page.
 *
 *   h('button', { class: 'w-btn', onclick: save }, 'Save')
 */
export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (name === 'class') element.className = value;
    else if (name === 'style' && typeof value === 'object') {
      for (const [rule, setting] of Object.entries(value)) element.style.setProperty(rule, setting);
    } else if (name.startsWith('on')) {
      if (typeof value !== 'function') throw new Error(`h() needs a function for ${name}`);
      element.addEventListener(name.slice(2), value);
    } else if (/^(innerHTML|outerHTML|srcdoc)$/i.test(name)) throw new Error(`h() does not accept ${name}`);
    else if (name === 'value' || name === 'checked' || name === 'disabled' || name === 'selected') element[name] = value;
    else if ((name === 'href' || name === 'src') && !safeUrl(value)) continue;
    else element.setAttribute(name, value === true ? '' : value);
  }
  add(element, children);
  return element;
}

function add(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false || child === true) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/** Replaces what is inside an element. */
export function fill(element, ...children) {
  element.replaceChildren();
  add(element, children);
  return element;
}

/** Allows web pages, mail, relative links, and images made in this page. Refuses `javascript:`. */
export function safeUrl(url) {
  const text = String(url).replace(/[\u0000-\u0020]/g, '');
  if (!/^[a-z][a-z0-9+.-]*:/i.test(text)) return true;
  return /^(https?:|mailto:|blob:|data:(image|audio)\/)/i.test(text);
}

/** Turns the Markdown that models write into elements: headings, lists, tables, bold, code and links. */
export function richText(markdown) {
  const box = document.createDocumentFragment();
  const lines = String(markdown ?? '').replace(/\r/g, '').split('\n');
  let list = null;
  let paragraph = [];
  const closeParagraph = () => {
    if (paragraph.length) box.append(h('p', { dir: 'auto' }, inline(paragraph.join(' '))));
    paragraph = [];
  };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      const code = [];
      for (i += 1; i < lines.length && !/^\s*```/.test(lines[i]); i += 1) code.push(lines[i]);
      closeParagraph();
      list = null;
      box.append(h('pre', { dir: 'ltr' }, h('code', {}, code.join('\n'))));
      continue;
    }
    if (line.includes('|') && isTableRule(lines[i + 1])) {
      const rows = [];
      for (; i < lines.length && lines[i].includes('|'); i += 1) rows.push(cellsOf(lines[i]));
      i -= 1;
      closeParagraph();
      list = null;
      const [head, , ...body] = rows;
      box.append(
        h(
          'div',
          { class: 'w-table' },
          h('table', { dir: 'auto' }, h('thead', {}, h('tr', {}, head.map((cell) => h('th', {}, inline(cell))))), h('tbody', {}, body.map((row) => h('tr', {}, row.map((cell) => h('td', {}, inline(cell))))))),
        ),
      );
      continue;
    }
    const heading = /^\s{0,3}(#{1,4})\s+(.+?)\s*#*$/.exec(line);
    const bullet = /^\s*[-*•]\s+(.+)$/.exec(line);
    const number = /^\s*(\d+|[٠-٩]+)[.)]\s+(.+)$/.exec(line);
    if (heading) {
      closeParagraph();
      list = null;
      box.append(h(`h${Math.min(6, heading[1].length + 2)}`, { dir: 'auto' }, inline(heading[2])));
    } else if (bullet || number) {
      closeParagraph();
      const tag = bullet ? 'UL' : 'OL';
      if (list?.tagName !== tag) {
        // The direction goes on the list, not on its items: `auto` skips children that have their own,
        // and the bullets of an Arabic list would end up on the wrong side.
        // A list that was interrupted goes on with its own number.
        list = h(tag.toLowerCase(), { dir: 'auto', start: number && westernNumber(number[1]) !== 1 ? westernNumber(number[1]) : null });
        box.append(list);
      }
      list.append(h('li', {}, inline(bullet ? bullet[1] : number[2])));
    } else if (!line.trim()) {
      closeParagraph();
    } else {
      list = null;
      paragraph.push(line.trim());
    }
  }
  closeParagraph();
  return box;
}

const isTableRule = (line) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line ?? '') && line.includes('|');
const cellsOf = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim());
/** Reads "12" and "١٢". */
const westernNumber = (digits) => Number(digits.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660));

function inline(text) {
  const out = [];
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let from = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > from) out.push(text.slice(from, m.index));
    if (m[1]) out.push(h('code', { dir: 'ltr' }, m[1]));
    else if (m[2]) out.push(h('strong', {}, m[2]));
    else if (m[3]) out.push(h('em', {}, m[3]));
    else out.push(h('a', { href: m[5], target: '_blank', rel: 'noopener noreferrer' }, m[4]));
    from = m.index + m[0].length;
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

/* ----------------------------------------------------------- parts for an app */

/**
 * Settings for one app. The builder writes `window.WARSHA_CONFIG`; without it
 * the defaults from `app.js` are used.
 */
export function appConfig(defaults) {
  const settings = { ...defaults, ...(globalThis.WARSHA_CONFIG ?? {}) };
  setLang(settings.lang ?? store.get('warsha.lang', null) ?? currentLang);
  if (typeof document !== 'undefined') {
    if (settings.title) document.title = t(settings.title);
    if (/^#[0-9a-f]{6}$/i.test(settings.color ?? '')) {
      document.documentElement.style.setProperty('--w-accent', settings.color);
      document.documentElement.style.setProperty('--w-on-accent', readableOn(settings.color));
    }
  }
  return settings;
}

/** Black or white, whichever is easier to read on this colour. */
export function readableOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}

/** The box where the user pastes a key. `onChange` runs after the key is saved or removed. */
export function keyPanel(ai, { onChange = () => {} } = {}) {
  const privacy = h(
    'p',
    { class: 'w-note' },
    t({
      ar: 'في الخطة المجانية قد تستخدم Google ما ترسله لتحسين خدماتها، وقد يراجعه بشر. لا ترسل معلومات خاصة. العمر المطلوب 18 سنة أو أكثر.',
      en: 'On the free plan Google may use what you send to improve its products, and people may review it. Do not send private information. You must be 18 or older.',
    }),
  );
  if (ai.usesProxy) return privacy;
  const say = h('p', { class: 'w-note', role: 'status' });
  const input = h('input', {
    class: 'w-input',
    type: 'password',
    dir: 'ltr',
    autocomplete: 'off',
    spellcheck: 'false',
    'aria-label': t({ ar: 'مفتاح Gemini', en: 'Gemini key' }),
    placeholder: 'AQ.…',
  });
  const badge = h('span', { class: 'w-badge' });
  const remember = h('input', { type: 'checkbox', checked: true });
  const show = () => {
    const live = ai.hasKey && !ai.isDemo;
    badge.textContent = live ? t({ ar: 'متصل بمفتاحك', en: 'Using your key' }) : ai.isDemo ? t({ ar: 'وضع التجربة', en: 'Demo mode' }) : t({ ar: 'لا يوجد مفتاح', en: 'No key yet' });
    badge.dataset.state = live ? 'live' : 'demo';
  };
  const save = async (event) => {
    event.preventDefault();
    if (!input.value.trim()) return;
    say.textContent = t({ ar: 'أتحقق من المفتاح…', en: 'Checking the key…' });
    const before = keyStore.get();
    const wasRemembered = keyStore.isRemembered();
    keyStore.set(input.value, { remember: remember.checked });
    const result = await ai.checkKey();
    if (result.ok) {
      input.value = '';
      say.textContent = t({ ar: 'المفتاح يعمل.', en: 'The key works.' });
    } else {
      // Google never saw the key when the connection failed, so it is kept.
      if (result.error.code !== 'network' && result.error.code !== 'timeout') {
        if (before) keyStore.set(before, { remember: wasRemembered });
        else keyStore.clear();
      }
      say.textContent = explain(result.error);
    }
    show();
    onChange();
  };
  const forget = () => {
    keyStore.clear();
    say.textContent = t({ ar: 'حُذف المفتاح من هذا الجهاز.', en: 'The key was removed from this device.' });
    show();
    onChange();
  };
  show();
  return h(
    'details',
    { class: 'w-key' },
    h('summary', {}, badge, ' ', t({ ar: 'مفتاح Gemini', en: 'Gemini key' })),
    h(
      'form',
      { onsubmit: save },
      h(
        'p',
        {},
        t({
          ar: 'أنشئ مفتاحاً مجانياً ثم الصقه. يبقى في هذا المتصفح ويُرسل إلى Google فقط.',
          en: 'Create a free key and paste it. It stays in this browser and is sent to Google only.',
        }),
        ' ',
        h('a', { href: KEY_PAGE, target: '_blank', rel: 'noopener noreferrer' }, t({ ar: 'أنشئ مفتاحاً', en: 'Create a key' })),
      ),
      input,
      h('label', { class: 'w-check' }, remember, ' ', t({ ar: 'تذكّره على هذا الجهاز', en: 'Remember it on this device' })),
      h(
        'div',
        { class: 'w-row' },
        h('button', { class: 'w-btn', type: 'submit' }, t({ ar: 'احفظ وتحقق', en: 'Save and check' })),
        h('button', { class: 'w-btn w-quiet', type: 'button', onclick: forget }, t({ ar: 'احذف المفتاح', en: 'Remove key' })),
      ),
      say,
      privacy,
    ),
  );
}
