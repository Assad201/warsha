/** The key doctor: checks a key, tests one request, and explains every error. */
import { classifyError, createAI, ERROR_HELP, explain, fill, FREE_TEXT_MODELS, FREE_VOICE_MODELS, h, KEY_PAGE, keyStore, LIMITS_PAGE, parseJson, t } from '../../warsha.js';
import { codeWords, copyButton, drawing, icon, keyChanged, link, onKeyChange, outside, pageHead, path, rect } from '../ui.js';

/** What was pasted stays after a change of language. A key is never kept here. */
const typed = { error: '', search: '' };

export default {
  id: 'doctor',
  title: { ar: 'طبيب المفتاح', en: 'Key doctor' },
  render(root) {
    const list = errorList();
    const check = keyCheck();
    fill(
      root,
      pageHead({
        title: { ar: 'طبيب المفتاح', en: 'Key doctor' },
        lead: { ar: 'المفتاح لا يعمل؟ ظهرت رسالة خطأ؟ ابدأ من هنا.', en: 'Your key does not work, or you saw an error message? Start here.' },
        art: drawing(220, 130, null,
          rect(10, 30, 200, 96, 'd-board', 10), rect(76, 8, 68, 34, 'd-ink', 6), rect(88, 20, 44, 22, 'd-cut'),
          rect(94, 50, 32, 60, 'd-mark'), rect(80, 64, 60, 32, 'd-mark'), rect(24, 62, 26, 8, 'd-white'), rect(170, 62, 26, 8, 'd-white')),
      }),
      check.section,
      pasteBox(list.open),
      headerFinding(),
      list.section,
    );
    return check.leave;
  },
};

/* --------------------------------------------------------------- the check */

const MODEL_USE = {
  text: { ar: 'نصوص وصور وأصوات', en: 'text, images and sound' },
  voice: { ar: 'قراءة بصوت', en: 'reading aloud' },
};

function keyCheck() {
  let working = null; // the request that can be cancelled
  const input = h('input', { class: 'w-input', id: 'doctor-key', type: 'password', dir: 'ltr', autocomplete: 'off', spellcheck: 'false', placeholder: 'AQ.…' });
  const remember = h('input', { type: 'checkbox', checked: true });
  const label = h('label', { class: 'w-label', for: 'doctor-key' });
  const saved = h('p');
  const button = h('button', { class: 'w-btn', type: 'submit' });
  const report = h('ol', { class: 'doctor-report' });

  const showSaved = () => {
    const key = keyStore.get();
    fill(saved, key ? t({ ar: 'في هذا المتصفح مفتاح محفوظ ينتهي بـ ', en: 'This browser has a saved key that ends in ' }) : t({ ar: 'لا يوجد مفتاح محفوظ. الصق واحداً، أو ', en: 'There is no saved key. Paste one, or ' }), key ? h('code', { dir: 'ltr' }, key.slice(-4)) : outside(KEY_PAGE, {}, t({ ar: 'أنشئ مفتاحاً مجانياً', en: 'create a free key' })), '.');
    label.textContent = key ? t({ ar: 'أو افحص مفتاحاً آخر', en: 'Or check another key' }) : t({ ar: 'المفتاح', en: 'Key' });
    button.textContent = working ? t({ ar: 'أوقف الفحص', en: 'Stop' }) : key ? t({ ar: 'افحص المفتاح', en: 'Check the key' }) : t({ ar: 'افحص واحفظ', en: 'Check and save' });
  };

  /** One line of the report. `state` is wait, good, bad or idle. */
  const line = (state, title, ...details) =>
    h('li', { 'data-state': state }, h('span', { class: 'doctor-lamp' }, state === 'good' ? icon('check', 22) : state === 'bad' ? icon('cross', 22) : icon('clock', 22)), h('div', {}, h('strong', { class: state === 'wait' ? 'w-busy' : null }, t(title)), details));

  const PLAN = {
    shape: { ar: 'شكل المفتاح', en: 'The shape of the key' },
    accepted: { ar: 'هل تقبله Google؟', en: 'Does Google accept it?' },
    models: { ar: 'النماذج المجانية المتاحة له', en: 'The free models it can use' },
    request: { ar: 'طلب حقيقي صغير', en: 'A small real request' },
  };
  const later = (...names) => names.map((name) => line('idle', PLAN[name]));

  async function run(event) {
    event.preventDefault();
    if (working) {
      working.abort();
      return;
    }
    const pasted = input.value.trim();
    const key = pasted || keyStore.get();
    if (!key) {
      input.focus();
      return;
    }
    const looksRight = keyStore.looksRight(key);
    const shape = line(
      looksRight ? 'good' : 'bad',
      PLAN.shape,
      h('p', {}, looksRight ? t({ ar: 'شكله صحيح.', en: 'It looks right.' }) : codeWords(t({ ar: 'المفتاح يبدأ عادة بـ `AQ.` أو `AIza` وهو أطول من هذا. ربما لم تنسخه كاملاً. سأسأل Google على كل حال.', en: 'A key usually starts with `AQ.` or `AIza` and is longer than this. You may have copied only part of it. I will ask Google anyway.' }))),
    );
    const stop = new AbortController();
    working = stop;
    showSaved();
    fill(report, shape, line('wait', PLAN.accepted), later('models', 'request'));
    // This client uses the pasted key only for this check. It is saved below, after Google accepts it.
    const result = await createAI({ key }).checkKey(stop.signal);
    if (working !== stop) return; // the visitor left the page
    working = null;
    if (!result.ok) {
      const { code, retryIn } = result.error;
      fill(report, shape, code === 'cancelled' ? line('idle', PLAN.accepted, h('p', {}, t({ ar: 'أوقفت الفحص.', en: 'You stopped the check.' }))) : line('bad', PLAN.accepted, help(code, retryIn)), later('models', 'request'));
      showSaved();
      return;
    }
    if (pasted) {
      keyStore.set(pasted, { remember: remember.checked });
      input.value = '';
      keyChanged();
    }
    const request = line('idle', PLAN.request);
    drawRequest(request);
    const can = new Set(result.free);
    fill(
      report,
      shape,
      line('good', PLAN.accepted, h('p', {}, pasted ? (remember.checked ? t({ ar: 'نعم، وحفظته في هذا المتصفح.', en: 'Yes, and it is now saved in this browser.' }) : t({ ar: 'نعم. سأنساه عندما تغلق الصفحة.', en: 'Yes. It will be forgotten when you close the page.' })) : t({ ar: 'نعم، المفتاح يعمل.', en: 'Yes, the key works.' }))),
      line(can.size ? 'good' : 'bad', PLAN.models, can.size ? null : h('p', {}, t({ ar: 'لم أجد في قائمتك أي نموذج مجاني نعرفه. ربما تغيرت الأسماء عند Google.', en: 'None of the free models we know is in your list. Google may have changed the names.' })), modelTable(can)),
      request,
    );
    showSaved();
  }

  function modelTable(can) {
    const rows = [...FREE_TEXT_MODELS.map((name) => [name, 'text']), ...FREE_VOICE_MODELS.map((name) => [name, 'voice'])];
    return h(
      'ul',
      { class: 'doctor-models' },
      rows.map(([name, use]) =>
        h('li', { 'data-can': can.has(name) ? 'yes' : 'no' }, icon(can.has(name) ? 'check' : 'cross', 18), h('code', { dir: 'ltr' }, name), h('span', {}, can.has(name) ? t(MODEL_USE[use]) : t({ ar: 'غير متاح لهذا المفتاح', en: 'not available to this key' }))),
      ),
    );
  }

  /** The list of models costs nothing. This test does, so it runs only when the visitor asks. */
  function drawRequest(place) {
    const answer = h('div', { role: 'status' });
    const send = h('button', { class: 'w-btn w-quiet', type: 'button' }, t({ ar: 'أرسل طلباً صغيراً', en: 'Send a small request' }));
    place.lastChild.append(h('p', {}, t({ ar: 'قد يعمل المفتاح وتكون حصتك منتهية. هذا الفحص يستهلك طلباً واحداً من حصتك، أو أكثر إذا كان النموذج الأول مشغولاً.', en: 'A key can work while its quota is used up. This test takes one request from your quota, or more if the first model is busy.' })), send, answer);
    send.addEventListener('click', async () => {
      if (working) {
        working.abort();
        return;
      }
      const stop = new AbortController();
      const refused = [];
      working = stop;
      send.textContent = t({ ar: 'أوقف', en: 'Stop' });
      fill(answer, h('p', { class: 'w-busy' }, t({ ar: 'أنتظر الرد', en: 'Waiting for the reply' })));
      const ai = createAI({ onEvent: (event) => event.type === 'refused' && event.code !== 'cancelled' && refused.push(event) });
      const start = performance.now();
      let ok = false;
      try {
        const text = await ai.text({ prompt: t({ ar: 'اكتب جملة ترحيب من خمس كلمات.', en: 'Write a welcome sentence of five words.' }), light: true, signal: stop.signal });
        const seconds = ((performance.now() - start) / 1000).toFixed(1);
        ok = true;
        fill(answer, h('p', {}, t({ ar: 'رد النموذج ', en: 'The model ' }), h('code', { dir: 'ltr' }, ai.lastModel), t({ ar: ` بعد ${seconds} ثانية:`, en: ` answered after ${seconds} seconds:` })), h('blockquote', { dir: 'auto' }, text));
      } catch (error) {
        fill(answer, error.code === 'cancelled' ? h('p', {}, explain(error)) : help(error.code, error.retryIn));
      }
      if (refused.length && ok) {
        answer.append(h('p', { class: 'w-note' }, t({ ar: 'قبله اعتذرت نماذج أخرى: ', en: 'Before it, other models refused: ' }), refused.map((event, i) => [i > 0 && ' · ', h('code', { dir: 'ltr' }, `${event.model} ${event.code}`)])));
      }
      if (working === stop) working = null;
      place.dataset.state = ok ? 'good' : stop.signal.aborted ? 'idle' : 'bad';
      fill(place.firstChild, icon(ok ? 'check' : stop.signal.aborted ? 'clock' : 'cross', 22));
      send.textContent = t({ ar: 'أرسل مرة أخرى', en: 'Send again' });
    });
  }

  showSaved();
  fill(report, later('shape', 'accepted', 'models', 'request'));
  const stopListening = onKeyChange(showSaved);
  return {
    leave() {
      stopListening();
      const last = working;
      working = null;
      last?.abort();
    },
    section: h(
      'section',
      { class: 's-in doctor-check', 'aria-labelledby': 'doctor-check' },
      h(
        'form',
        { onsubmit: run },
        h('h2', { id: 'doctor-check' }, t({ ar: 'افحص مفتاحك', en: 'Check your key' })),
        saved,
        label,
        input,
        h('label', { class: 'w-check' }, remember, t({ ar: 'تذكّره على هذا الجهاز', en: 'Remember it on this device' })),
        button,
        h('p', { class: 'w-note' }, t({ ar: 'يُرسل المفتاح إلى Google وحدها. الفحص الأول يقرأ قائمة النماذج ولا يستهلك من حصة الردود.', en: 'The key is sent to Google only. The first check reads the list of models and generates nothing.' })),
      ),
      h('div', { role: 'status', class: 'doctor-paper' }, report),
    ),
  };
}

/* ------------------------------------------------------- the pasted message */

/** Google also sends the name of the problem in capitals. Useful when the number is missing. */
const STATUS_WORDS = {
  RESOURCE_EXHAUSTED: 429,
  UNAUTHENTICATED: 401,
  PERMISSION_DENIED: 403,
  NOT_FOUND: 404,
  INVALID_ARGUMENT: 400,
  FAILED_PRECONDITION: 400,
  DEADLINE_EXCEEDED: 504,
  UNAVAILABLE: 503,
  INTERNAL: 500,
};

/** What Google writes when the number was not copied along with the message. */
const PHRASES = [
  [503, /model is overloaded|try again later|high demand/i],
  [404, /is not found for api version|models\/\S+ is not found|model not found/i],
  [403, /reported as leaked|permission denied(?! by)|has been denied access/i],
  [429, /exceeded your current quota|quota exceeded|too many requests|rate limit/i],
];

/** Messages from the browser or from a finished reply. They never reach `classifyError`. */
const OTHER_SIGNS = [
  ['network', /failed to fetch|networkerror|load failed|err_(internet|name|connection|network)/i],
  ['no_mic', /notallowederror|permission denied by (user|system)|microphone/i],
  ['cut_short', /max_tokens/i],
  ['blocked', /"?(finishReason|blockReason)"?\s*[:=]\s*"?(SAFETY|PROHIBITED_CONTENT|BLOCKLIST|RECITATION|SPII|OTHER)|prohibited_content/i],
  ['timeout', /timeouterror|timed? ?out/i],
  ['bad_json', /unexpected (token|end)|json\.parse|is not valid json/i],
  ['cancelled', /aborterror|was aborted/i],
];

/** Works out the error from pasted JSON or plain text, on this device only. */
export function readPasted(text) {
  const own = Object.entries(ERROR_HELP).find(([, help]) => Object.values(help).some((sentence) => text.includes(sentence.split(/[.،]/)[0])));
  if (own) return { code: own[0], retryIn: 0 };
  const ownCode = Object.keys(ERROR_HELP).find((code) => code.includes('_') && new RegExp(`\\b${code}\\b`).test(text));
  if (ownCode) return { code: ownCode, retryIn: 0 };
  // The browser check answers 403 too, but the cause is a header and not the key.
  if (/api-revision|\bcors\b|preflight/i.test(text)) return { code: 'network', retryIn: 0 };
  let body = null;
  try {
    body = parseJson(text);
  } catch {
    /* plain text, handled below */
  }
  const inside = (Array.isArray(body) ? body[0] : body)?.error;
  const word = Object.keys(STATUS_WORDS).find((name) => text.includes(name));
  // A number on its own can also be a limit or a size ("limit: 500"), so it is the last thing to believe.
  const named = /(?:code|status|error|http)\W{0,4}(4\d\d|5\d\d)\b/i.exec(text)?.[1] ?? /^\s*(4\d\d|5\d\d)\b/.exec(text)?.[1];
  const phrase = PHRASES.find(([, sign]) => sign.test(text))?.[0];
  const number = Number(inside?.code) || Number(named) || STATUS_WORDS[word] || phrase || Number(/\b(4\d\d|5\d\d)\b/.exec(text)?.[1]) || 0;
  const error = classifyError(number, inside && typeof inside === 'object' ? body : { error: { message: text } });
  if (error.code !== 'unknown') return error;
  const other = OTHER_SIGNS.find(([, sign]) => sign.test(text));
  return other ? { code: other[0], retryIn: 0 } : error;
}

const EXAMPLES = [
  [{ ar: 'الخطأ 429', en: 'Error 429' }, '{\n  "error": {\n    "code": 429,\n    "message": "You exceeded your current quota. Quota: GenerateRequestsPerDayPerProjectPerModel-FreeTier",\n    "status": "RESOURCE_EXHAUSTED"\n  }\n}'],
  [{ ar: 'مفتاح مرفوض', en: 'A refused key' }, '{\n  "error": {\n    "code": 400,\n    "message": "API key not valid. Please pass a valid API key.",\n    "status": "INVALID_ARGUMENT"\n  }\n}'],
  [{ ar: 'رسالة من المتصفح', en: 'A browser message' }, 'TypeError: Failed to fetch'],
];

const HAS_KEY = /AIza[\w-]{20,}|AQ\.[\w.-]{20,}/;

function pasteBox(openInList) {
  const answer = h('div', { class: 'doctor-answer', role: 'status' });
  const box = h('textarea', {
    class: 'w-input',
    id: 'doctor-paste',
    rows: 5,
    dir: 'ltr',
    spellcheck: 'false',
    value: typed.error,
    placeholder: '{ "error": { "code": 429, "status": "RESOURCE_EXHAUSTED" } }',
    oninput: () => show(),
  });
  const show = () => {
    const text = box.value.trim();
    typed.error = HAS_KEY.test(text) ? '' : text;
    if (!text) {
      fill(
        answer,
        h('p', { class: 'doctor-quiet' }, t({ ar: 'سيظهر الشرح هنا. ليست عندك رسالة؟ جرّب مثالاً:', en: 'The explanation will appear here. No message yet? Try an example:' })),
        h('div', { class: 'w-row' }, EXAMPLES.map(([name, example]) => h('button', { class: 'w-btn w-quiet', type: 'button', onclick: () => { box.value = example; show(); box.focus(); } }, t(name)))),
      );
      return;
    }
    const { code, retryIn } = readPasted(text);
    fill(
      answer,
      HAS_KEY.test(text) && h('p', { class: 'w-error' }, t({ ar: 'في هذا النص مفتاح. احذفه قبل أن ترسل النص إلى أي أحد.', en: 'This text contains a key. Remove it before you send the text to anyone.' })),
      h('p', { class: 'doctor-code' }, h('code', { dir: 'ltr' }, code)),
      help(code, retryIn),
      code === 'unknown'
        ? h('p', { class: 'w-note' }, t({ ar: 'لم أتعرف على الرسالة. الصقها كاملة، ومعها رقم الخطأ إن وجد.', en: 'I did not recognise the message. Paste all of it, with the error number if there is one.' }))
        : h('button', { class: 'w-btn w-quiet', type: 'button', onclick: () => openInList(code) }, t({ ar: 'أين هو في القائمة؟', en: 'Show it in the list' })),
    );
  };
  show();
  return h(
    'section',
    { class: 's-wall doctor-paste', 'aria-labelledby': 'doctor-paste-title' },
    h(
      'div',
      { class: 's-in' },
      h(
        'div',
        {},
        h('h2', { id: 'doctor-paste-title' }, t({ ar: 'الصق رسالة الخطأ', en: 'Paste your error message' })),
        h('label', { for: 'doctor-paste' }, t({ ar: 'الصق الرسالة كما هي، نصاً أو JSON. تُقرأ على جهازك ولا تُرسل إلى أي مكان.', en: 'Paste it as it is, text or JSON. It is read on your device and sent nowhere.' })),
        box,
      ),
      answer,
    ),
  );
}

/* ------------------------------------------------------------- the finding */

function headerFinding() {
  const broken = "fetch(url, {\n  method: 'POST',\n  headers: {\n    'x-goog-api-key': key,\n    'Api-Revision': '…',\n  },\n  body,\n});";
  const works = "fetch(url, {\n  method: 'POST',\n  headers: {\n    'x-goog-api-key': key,\n    'Content-Type': 'application/json',\n  },\n  body,\n});";
  const sample = (side, sign, label, code) => h('div', { 'data-side': side }, h('p', { class: 'doctor-sample' }, icon(sign, 20), t(label)), h('pre', { dir: 'ltr', tabindex: '0', role: 'region', 'aria-label': t(label) }, h('code', {}, code)));
  return h(
    'section',
    { class: 's-in doctor-finding', 'aria-labelledby': 'doctor-finding' },
    h(
      'div',
      {},
      h('h2', { id: 'doctor-finding' }, t({ ar: 'يعمل في الأوامر ويفشل في المتصفح؟', en: 'Works in the terminal, fails in the browser?' })),
      h(
        'p',
        {},
        codeWords(
          t({
            ar: 'أمثلة `curl` الرسمية ترسل ترويسة اسمها `Api-Revision`. إذا نسختها إلى كود في صفحة ويب رفضها فحص المتصفح برقم `403` قبل أن يُرسل طلبك، فتظن أن المفتاح معطل. احذف هذا السطر وحده ويعمل الطلب.',
            en: 'The official `curl` examples send a header named `Api-Revision`. Copy it into the code of a web page and the browser check is refused with `403` before your request is sent, which looks like a broken key. Delete that one line and the request works.',
          }),
        ),
      ),
      h('p', { class: 'w-note' }, t({ ar: 'جرّبنا الحالتين في 25 ديسمبر 2026.', en: 'We tested both on 25 December 2026.' })),
      copyButton(() => works, { label: { ar: 'انسخ الشكل الذي يعمل', en: 'Copy the version that works' } }),
    ),
    h('div', { class: 'doctor-samples' }, sample('bad', 'cross', { ar: 'يرفضه المتصفح', en: 'Refused by the browser' }, broken), sample('good', 'check', { ar: 'يعمل', en: 'Works' }, works)),
  );
}

/* ---------------------------------------------------------- every error code */

const LIMITS_LINK = () => outside(LIMITS_PAGE, {}, t({ ar: 'حدودك في AI Studio', en: 'Your limits in AI Studio' }));
const KEYS_LINK = () => outside(KEY_PAGE, {}, t({ ar: 'مفاتيحك في AI Studio', en: 'Your keys in AI Studio' }));

const GROUPS = [
  { title: { ar: 'المفتاح', en: 'The key' }, codes: ['no_key', 'bad_key', 'forbidden', 'region'] },
  { title: { ar: 'الحصة والنموذج', en: 'Quota and model' }, codes: ['quota_minute', 'quota_day', 'server', 'no_model'] },
  { title: { ar: 'ما أرسلته', en: 'What you sent' }, codes: ['bad_request', 'too_large', 'blocked'] },
  { title: { ar: 'الرد', en: 'The reply' }, codes: ['cut_short', 'looped', 'empty', 'bad_json'] },
  { title: { ar: 'الجهاز والاتصال', en: 'Device and connection' }, codes: ['network', 'timeout', 'cancelled', 'no_mic', 'bad_file'] },
  { title: { ar: 'غير ذلك', en: 'Anything else' }, codes: ['unknown'] },
];

/** `sign` is what the error looks like in a console or a log. It also helps the search. */
const DETAILS = {
  no_key: {
    sign: 'x-goog-api-key',
    cause: { ar: 'التطبيق يحاول أن يسأل Gemini وليس معه مفتاح.', en: 'The app tried to ask Gemini without a key.' },
    steps: { ar: ['أنشئ مفتاحاً مجانياً بحسابك في Google.', 'الصقه في مربع المفتاح داخل التطبيق.', 'أو أكمل في وضع التجربة بإجابات جاهزة.'], en: ['Create a free key with your Google account.', 'Paste it into the key box in the app.', 'Or stay in demo mode, with example answers.'] },
    link: KEYS_LINK,
  },
  bad_key: {
    sign: '400 · 401 · API_KEY_INVALID',
    cause: { ar: 'نقص حرف من المفتاح عند النسخ، أو حُذف المفتاح، أو أنشأته قبل ثوانٍ ولم يصل إلى كل خوادم Google.', en: 'A character was lost while copying, the key was deleted, or it is seconds old and has not reached all of Google’s servers.' },
    steps: { ar: ['انسخ المفتاح بزر النسخ في AI Studio، لا بالتحديد.', 'إذا كان جديداً فانتظر دقيقة ثم افحصه مرة أخرى.', 'إذا فشل مرة ثانية فأنشئ مفتاحاً آخر.'], en: ['Copy the key with the copy button in AI Studio, not by selecting it.', 'If it is new, wait a minute and check again.', 'If it fails again, create another key.'] },
    link: KEYS_LINK,
  },
  forbidden: {
    sign: '403 · PERMISSION_DENIED',
    cause: { ar: 'تعرف Google المفتاح لكنها لا تسمح له بهذا الطلب. السبب عادة قيد على المفتاح أو مشكلة في المشروع.', en: 'Google knows the key but does not allow this request. Usually the key is restricted, or the project has a problem.' },
    steps: { ar: ['افتح صفحة المفاتيح وانظر إلى حالة المشروع.', 'إذا كان المفتاح مقيداً بمواقع أو خدمات فتأكد أن موقعك وخدمة Gemini بينها.', 'في كود المتصفح: احذف الترويسة `Api-Revision` إن وجدت.'], en: ['Open the keys page and look at the state of the project.', 'If the key is limited to some websites or services, check that your site and the Gemini API are among them.', 'In browser code, delete the `Api-Revision` header if you have it.'] },
    link: KEYS_LINK,
  },
  region: {
    sign: '400 · User location is not supported',
    cause: { ar: 'الطلب خرج من بلد لا تصله الخدمة. قد يحدث هذا أيضاً عند استخدام شبكة VPN.', en: 'The request came from a country without the service. A VPN can cause this too.' },
    steps: { ar: ['إذا كنت تستخدم VPN فأوقفها وأعد المحاولة.', 'راجع قائمة البلدان المتاحة عند Google.', 'أكمل التعلم في وضع التجربة، فهو يعمل في كل مكان.'], en: ['If you use a VPN, turn it off and try again.', 'Look at Google’s list of available countries.', 'Keep learning in demo mode, which works everywhere.'] },
    link: () => outside('https://ai.google.dev/gemini-api/docs/available-regions', {}, t({ ar: 'البلدان المتاحة', en: 'Available countries' })),
  },
  quota_minute: {
    sign: '429 · RESOURCE_EXHAUSTED · PerMinute',
    cause: { ar: 'لكل نموذج عدد محدود من الطلبات والكلمات في الدقيقة. الضغط المتكرر على زر الإرسال يكفي لتجاوزه.', en: 'Each model allows a limited number of requests and words a minute. Pressing send again and again is enough to pass it.' },
    steps: { ar: ['انتظر دقيقة ثم أعد المحاولة.', 'عطّل زر الإرسال أثناء العمل حتى لا يتكرر الطلب.', 'أرسل آخر المحادثة فقط وليس كلها.'], en: ['Wait a minute, then try again.', 'Disable the send button while the app works, so that one press is one request.', 'Send the end of the conversation, not all of it.'] },
    link: LIMITS_LINK,
  },
  quota_day: {
    sign: '429 · RESOURCE_EXHAUSTED · PerDay',
    cause: { ar: 'استهلكت عدد الطلبات اليومي لهذا النموذج. الحصة للمشروع كله، فمفتاح جديد في المشروع نفسه لا يزيدها.', en: 'You used all of today’s requests for this model. The quota belongs to the project, so a new key in the same project does not add any.' },
    steps: { ar: ['جرّب نموذجاً آخر، فلكل نموذج حصته. مكتبة ورشة تفعل ذلك وحدها.', 'انتظر منتصف الليل بتوقيت المحيط الهادئ.', 'اختبر تطبيقك في وضع التجربة حتى لا تضيع الحصة.'], en: ['Try another model, because each has its own quota. The Warsha library does this for you.', 'Wait for midnight Pacific time.', 'Test your app in demo mode, so that testing costs nothing.'] },
    link: LIMITS_LINK,
  },
  server: {
    sign: '500 · 503 · UNAVAILABLE · overloaded',
    cause: { ar: 'عدد كبير من الناس يستخدم هذا النموذج الآن. مفتاحك سليم وكودك سليم.', en: 'Many people are using this model right now. Your key is fine and so is your code.' },
    steps: { ar: ['انتظر قليلاً ثم أعد المحاولة.', 'جرّب نموذجاً آخر.', 'لا تعد المحاولة عشرات المرات في الثانية، فهذا يستهلك حصتك.'], en: ['Wait a little, then try again.', 'Try another model.', 'Do not retry many times a second. That uses up your quota.'] },
  },
  no_model: {
    sign: '404 · NOT_FOUND · models/… is not found',
    cause: { ar: 'اسم النموذج فيه خطأ، أو أوقفته Google، أو لا يتاح لمفتاحك. هذا شائع مع كود قديم من الإنترنت.', en: 'The model name has a typo, Google retired it, or your key cannot use it. This is common with old code from the web.' },
    steps: { ar: ['افحص مفتاحك في أعلى هذه الصفحة وانسخ اسماً من القائمة.', 'لا تكتب اسم نموذج واحد في الكود، بل قائمة يجرّبها بالترتيب.'], en: ['Check your key at the top of this page and copy a name from the list.', 'Do not put one model name in your code. Use a list and try them in order.'] },
  },
  bad_request: {
    sign: '400 · INVALID_ARGUMENT',
    cause: { ar: 'في الطلب حقل ناقص أو اسمه خطأ، أو مخطط بيانات أعقد مما يقبله النموذج.', en: 'A field in the request is missing or misspelled, or the data schema is more complex than the model accepts.' },
    steps: { ar: ['اقرأ نص الرسالة، فهي تذكر اسم الحقل غالباً.', 'احذف الأجزاء واحداً بعد آخر حتى يعمل الطلب، ثم أعدها.', 'بسّط المخطط: خيارات أقل ومستويات أقل.'], en: ['Read the message. It often names the field.', 'Remove parts one by one until the request works, then put them back.', 'Make the schema simpler, with fewer choices and fewer levels.'] },
    link: () => link('lab', {}, t({ ar: 'شاهد شكل الطلب الصحيح في المختبر', en: 'See a correct request in the lab' })),
  },
  too_large: {
    sign: '413 · Request payload size exceeds the limit',
    cause: { ar: 'الصورة أو التسجيل أكبر من المسموح. صور الهاتف الحديثة كبيرة جداً.', en: 'The image or recording is over the limit. Photos from modern phones are very large.' },
    steps: { ar: ['صغّر الصورة قبل إرسالها. الدالة `imageFromFile` في المكتبة تفعل ذلك.', 'اجعل التسجيل أقصر.', 'قسّم الملف الطويل وأرسله أجزاء.'], en: ['Shrink the image before sending it. `imageFromFile` in the library does that.', 'Make the recording shorter.', 'Split a long file and send it in parts.'] },
  },
  blocked: {
    sign: 'finishReason: SAFETY · blockReason',
    cause: { ar: 'رأى نظام السلامة عند Google في السؤال أو في الرد شيئاً لا يسمح به. قد يخطئ أحياناً مع كلام عادي.', en: 'Google’s safety system saw something it does not allow, in the question or in the reply. It can be wrong about ordinary text.' },
    steps: { ar: ['أعد كتابة الطلب بكلمات أوضح وأهدأ.', 'اشرح الغرض، مثل: «لمقال في التاريخ».', 'أظهر للمستخدم رسالة مفهومة، ولا تكرر الطلب نفسه.'], en: ['Write the request again in clearer, calmer words.', 'Say what it is for, such as “for a history article”.', 'Show the user a clear message, and do not resend the same request.'] },
  },
  cut_short: {
    sign: 'finishReason: MAX_TOKENS',
    cause: { ar: 'وصل الرد إلى الحد الأقصى لطوله، أو انقطع الاتصال قبل نهايته. ما وصل ناقص حتى لو بدا كاملاً.', en: 'The reply reached its maximum length, or the connection ended early. What arrived is incomplete, even when it looks whole.' },
    steps: { ar: ['اطلب رداً أقصر وحدد العدد: «ثلاث نقاط».', 'قسّم العمل الطويل إلى أجزاء.', 'إذا وضعت `maxTokens` في الكود فارفعه أو احذفه.'], en: ['Ask for a shorter reply and give a number, such as “three points”.', 'Split long work into parts.', 'If your code sets `maxTokens`, raise it or remove it.'] },
  },
  looped: {
    sign: 'looped',
    cause: { ar: 'أحياناً يعلق النموذج في جملة ويكررها حتى تنتهي حصته من الكلام. المكتبة تلاحظ ذلك وتوقفه.', en: 'Now and then a model gets stuck on one sentence and repeats it until it runs out of room. The library notices and stops it.' },
    steps: { ar: ['أعد المحاولة، فالغالب أن تنجح.', 'اطلب نصاً أقصر في كل مرة.', 'جرّب نموذجاً آخر إذا تكرر الأمر.'], en: ['Try again. It usually works.', 'Ask for less text at a time.', 'Use another model if it keeps happening.'] },
  },
  empty: {
    sign: 'candidates: []',
    cause: { ar: 'انتهى الطلب بنجاح لكن بلا نص.', en: 'The request succeeded but there was no text in it.' },
    steps: { ar: ['أعد المحاولة.', 'تأكد أن سؤالك ليس فارغاً.', 'لا تعرض للمستخدم صندوقاً فارغاً، بل قل له ما حدث.'], en: ['Try again.', 'Check that your question is not empty.', 'Do not show the user an empty box. Say what happened.'] },
  },
  bad_json: {
    sign: 'SyntaxError · Unexpected token',
    cause: { ar: 'طلبت بيانات مرتبة، فأضاف النموذج كلاماً حولها أو نسي حقلاً.', en: 'You asked for structured data, and the model added words around it or left out a field.' },
    steps: { ar: ['استخدم `ai.json` مع مخطط `schema`، ولا تكتفِ بقول «أجب بصيغة JSON».', 'اجعل المخطط صغيراً.', 'افحص القيم في الكود قبل عرضها.'], en: ['Use `ai.json` with a `schema`, not only the words “reply in JSON”.', 'Keep the schema small.', 'Check the values in code before showing them.'] },
  },
  network: {
    sign: 'TypeError: Failed to fetch · CORS',
    cause: { ar: 'الإنترنت مقطوع، أو شبكتك أو إضافة في المتصفح تمنع العنوان، أو رفض المتصفح ترويسة في طلبك.', en: 'The internet is down, your network or a browser extension blocks the address, or the browser refused a header in your request.' },
    steps: { ar: ['افتح موقعاً آخر لتتأكد من الاتصال.', 'أوقف مانع الإعلانات في هذه الصفحة وجرّب.', 'إذا كتبت الكود بنفسك فاحذف الترويسة `Api-Revision`.'], en: ['Open another website to test the connection.', 'Turn off your ad blocker on this page and try again.', 'If you wrote the code yourself, delete the `Api-Revision` header.'] },
  },
  timeout: {
    sign: 'TimeoutError · 408',
    cause: { ar: 'مرّ وقت طويل بلا أي كلمة من النموذج، فأوقفت المكتبة الانتظار.', en: 'A long time passed without a word from the model, so the library stopped waiting.' },
    steps: { ar: ['تأكد من سرعة اتصالك.', 'اعرض الرد أثناء كتابته، فالانتظار الصامت أطول في عين المستخدم.', 'أرسل طلباً أصغر.'], en: ['Check the speed of your connection.', 'Show the reply while it is written. A silent wait feels longer.', 'Send a smaller request.'] },
  },
  cancelled: {
    sign: 'AbortError',
    cause: { ar: 'أوقفت الطلب بنفسك، أو أُغلقت الصفحة أثناء العمل. هذا ليس عطلاً.', en: 'You stopped the request, or the page closed while it was working. This is not a fault.' },
    steps: { ar: ['أرسل الطلب من جديد إذا أردت.', 'في الكود: لا تعرض هذه الحالة كأنها خطأ.'], en: ['Send it again if you want to.', 'In code, do not show this as an error.'] },
  },
  no_mic: {
    sign: 'NotAllowedError',
    cause: { ar: 'رفض المتصفح أو نظام الجهاز استخدام الميكروفون، أو فُتحت الصفحة بلا `https`.', en: 'The browser or the device refused the microphone, or the page was opened without `https`.' },
    steps: { ar: ['اضغط الرمز بجانب عنوان الصفحة واسمح بالميكروفون.', 'تأكد من إذن المتصفح في إعدادات الجهاز.', 'أغلق أي تطبيق آخر يستخدم الميكروفون.'], en: ['Press the symbol next to the page address and allow the microphone.', 'Check the browser’s permission in the device settings.', 'Close any other app that is using the microphone.'] },
  },
  bad_file: {
    sign: 'EncodingError',
    cause: { ar: 'الملف تالف، أو نوعه لا يفتحه هذا المتصفح.', en: 'The file is damaged, or this browser cannot open its type.' },
    steps: { ar: ['جرّب صورة `JPEG` أو `PNG`.', 'افتح الملف على جهازك لتتأكد أنه سليم.', 'إذا كانت صورة من آيفون فالتقط لها لقطة شاشة وأرسل اللقطة.'], en: ['Try a `JPEG` or `PNG` image.', 'Open the file on your device to see that it is fine.', 'For an iPhone photo, take a screenshot of it and use that.'] },
  },
  unknown: {
    sign: '',
    cause: { ar: 'خطأ لا نعرف سببه، وقد يكون من كود التطبيق نفسه.', en: 'An error we do not recognise. It may come from the app’s own code.' },
    steps: { ar: ['أعد المحاولة مرة واحدة.', 'افتح أدوات المطور في المتصفح واقرأ آخر سطر أحمر.', 'الصق ذلك السطر في المربع أعلى هذه الصفحة.'], en: ['Try once more.', 'Open the browser’s developer tools and read the last line in red.', 'Paste that line into the box above.'] },
  },
};

/** The message, why it happens, and what to do. */
function help(code, retryIn = 0) {
  const known = ERROR_HELP[code] ? code : 'unknown';
  const details = DETAILS[known];
  return h(
    'div',
    { class: 'doctor-help' },
    h('p', { class: 'doctor-message' }, t(ERROR_HELP[known])),
    // For a daily quota Google still sends a few seconds, which would only mislead.
    retryIn > 0 && known !== 'quota_day' && h('p', {}, t({ ar: `تقول Google: أعد المحاولة بعد ${Math.ceil(retryIn)} ثانية.`, en: `Google says: try again in ${Math.ceil(retryIn)} seconds.` })),
    details && [
      h('p', {}, h('strong', {}, t({ ar: 'السبب: ', en: 'Why: ' })), codeWords(t(details.cause))),
      h('ol', {}, t(details.steps).map((step) => h('li', {}, codeWords(step)))),
      details.link && h('p', { class: 'doctor-link' }, details.link()),
    ],
  );
}

/** Arabic is written with and without vowel marks and hamza, so the search ignores them. */
const plain = (text) => String(text).toLowerCase().replace(/[\u064b-\u0652\u0640`]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

function errorList() {
  const listed = GROUPS.flatMap((group) => group.codes);
  // A code that is added to the library later still appears here.
  const groups = GROUPS.map((group) => (group.codes.includes('unknown') ? { ...group, codes: [...group.codes, ...Object.keys(ERROR_HELP).filter((code) => !listed.includes(code))] } : group));
  const entries = [];
  const nothing = h('p', { role: 'status' });
  const sections = groups.map((group) => {
    const items = group.codes.filter((code) => ERROR_HELP[code]).map((code) => {
      const details = DETAILS[code];
      const box = h(
        'details',
        { id: `error-${code}` },
        h('summary', {}, h('span', { class: 'doctor-name' }, h('code', { dir: 'ltr' }, code), details?.sign && h('small', { dir: 'ltr' }, details.sign)), h('span', {}, t(ERROR_HELP[code]))),
        help(code),
      );
      const words = plain([code, details?.sign, ...[ERROR_HELP[code], details?.cause].flatMap((text) => [text?.ar, text?.en]), ...(details ? [...details.steps.ar, ...details.steps.en] : [])].join(' '));
      entries.push({ code, box, words });
      return box;
    });
    return h('section', {}, h('h3', {}, t(group.title)), items);
  });
  const search = h('input', { class: 'w-input', id: 'doctor-search', type: 'search', dir: 'auto', autocomplete: 'off', value: typed.search, placeholder: t({ ar: 'مثال: 429 أو ميكروفون', en: 'Example: 429 or microphone' }), oninput: () => filter() });
  const filter = () => {
    typed.search = search.value;
    const words = plain(search.value).split(/\s+/).filter(Boolean);
    let found = 0;
    for (const entry of entries) {
      const fits = words.every((word) => entry.words.includes(word));
      entry.box.hidden = !fits;
      if (fits) found += 1;
    }
    for (const section of sections) section.hidden = !section.querySelector('details:not([hidden])');
    nothing.textContent = found ? '' : t({ ar: 'لا شيء بهذه الكلمات. جرّب رقم الخطأ وحده، أو الصق الرسالة كلها في المربع أعلاه.', en: 'Nothing with these words. Try the error number alone, or paste the whole message in the box above.' });
  };
  filter();
  return {
    open(code) {
      search.value = '';
      filter();
      const { box } = entries.find((entry) => entry.code === code);
      box.open = true;
      box.scrollIntoView({ block: 'start' });
      box.querySelector('summary').focus({ preventScroll: true });
    },
    section: h(
      'section',
      { class: 's-in doctor-all', 'aria-labelledby': 'doctor-all' },
      h('div', { class: 'doctor-all-head' }, h('h2', { id: 'doctor-all' }, t({ ar: 'كل رسائل الخطأ', en: 'Every error message' })), h('div', { class: 'w-field' }, h('label', { class: 'w-label', for: 'doctor-search' }, t({ ar: 'ابحث برقم أو كلمة', en: 'Search by number or word' })), search)),
      nothing,
      sections,
    ),
  };
}
