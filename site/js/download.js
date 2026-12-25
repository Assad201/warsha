/**
 * Everything that leaves this site as a file, and the settings files that come back in.
 * Nothing is imported at the top, so the tests can use the plain functions without a browser.
 */

/* ------------------------------------------------------------------ keys */

const KEY_SHAPE = /(?<![\w.])(?:AIza[\w-]{20,}|AQ\.[\w.-]{20,})/;

/** True when a text contains something that looks like a Gemini key. */
export const hasKey = (text) => KEY_SHAPE.test(String(text ?? ''));

/** Covers every key in a text before it is shown, copied or sent to a model. */
export function hideKeys(text, savedKey = '') {
  let safe = String(text ?? '');
  if (savedKey) safe = safe.split(savedKey).join('•••');
  return safe.replace(new RegExp(KEY_SHAPE, 'g'), '•••');
}

export const KEY_WARNING = {
  ar: 'يبدو أن هنا مفتاحاً. احذفه: كل من يفتح التطبيق سيراه ويستعمله.',
  en: 'This looks like a key. Take it out: everyone who opens the app could see and use it.',
};

/* ----------------------------------------------------------------- files */

/** A file name that every computer accepts. Arabic letters are fine, slashes and quotes are not. */
export function fileName(title, extension = 'html') {
  const name = String(title ?? '')
    .normalize('NFC')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  const short = [...name].slice(0, 50).join('').replace(/-+$/, '');
  // Windows keeps a few names for itself.
  const safe = !short || /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(short) ? `warsha-${short || 'app'}` : short;
  return `${safe}.${extension}`;
}

export function saveFile(name, text, type = 'text/html') {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers start reading the file a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Loads text files of this site and remembers them, except when loading failed. */
const loaded = new Map();
export function loadText(path) {
  if (!loaded.has(path)) {
    const waiting = fetch(new URL(`../${path}`, import.meta.url)).then((response) => {
      if (!response.ok) throw new Error(`${path}: ${response.status}`);
      return response.text();
    });
    waiting.catch(() => loaded.delete(path));
    loaded.set(path, waiting);
  }
  return loaded.get(path);
}

/**
 * Builds the finished app as one HTML text. Refuses to build when a key got in,
 * so no page can preview, copy or download one by mistake.
 */
export async function makeApp({ js, css = [], config, title, lang }) {
  const [{ bundleApp }, { keyStore }, core, base] = await Promise.all([
    import('../bundle.js'),
    import('../warsha.js'),
    loadText('warsha.js'),
    loadText('css/base.css'),
  ]);
  const html = await bundleApp({ core, js, css: [base, ...css], config, title, lang });
  const saved = keyStore.get();
  if (hasKey(html) || (saved && html.includes(saved))) throw new Error('key_inside');
  return html;
}

/* -------------------------------------------------------------- settings */

export const TITLE_FIELD = {
  id: 'title',
  type: 'text',
  maxLength: 60,
  label: { ar: 'اسم التطبيق', en: 'App name' },
};

const isColor = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

/**
 * Looks at one value from the form or from a file.
 * Returns null when it is fine, or `{ level, ar, en }`. Only an 'error' stops the download.
 */
export function checkField(field, value) {
  if (field.type === 'toggle') return typeof value === 'boolean' ? null : error('اختر نعم أو لا.', 'Choose yes or no.');
  if (field.type === 'select') {
    return field.options.some((option) => option.value === value) ? null : error('اختر من القائمة.', 'Choose from the list.');
  }
  if (typeof value !== 'string') return error('اكتب نصاً هنا.', 'Write some text here.');
  if (hasKey(value)) return error(KEY_WARNING.ar, KEY_WARNING.en);
  if (field.maxLength && value.length > field.maxLength) {
    const extra = value.length - field.maxLength;
    return error(`النص أطول من المسموح. احذف ${extra} من الحروف.`, `Too long. Remove ${extra} characters.`);
  }
  if (!value.trim()) {
    if (field.id === 'title') return error('اكتب اسماً للتطبيق.', 'Give the app a name.');
    return { level: 'note', ar: 'تركت هذا فارغاً. قد لا يعرف التطبيق ماذا يفعل.', en: 'You left this empty. The app may not know what to do.' };
  }
  return null;
}

const error = (ar, en) => ({ level: 'error', ar, en });

/** The text of a settings file. A friend can open it here and continue from the same point. */
export function writeSettings({ template, lang, color, values }) {
  return `${JSON.stringify({ app: 'warsha', version: 1, template, lang, color, values }, null, 2)}\n`;
}

/**
 * Reads a settings file. Values that do not fit the template are left out and named in `skipped`.
 * @returns {{ok: true, template: string, lang: 'ar'|'en', color: string, values: object, skipped: string[]} | {ok: false, ar: string, en: string}}
 */
export function readSettings(text, templates) {
  const refuse = (ar, en) => ({ ok: false, ar, en });
  if (String(text).length > 200_000) return refuse('الملف كبير جداً، وليس ملف إعدادات.', 'The file is too large to be a settings file.');
  let file;
  try {
    file = JSON.parse(text);
  } catch {
    return refuse('هذا ليس ملف إعدادات من ورشة.', 'This is not a Warsha settings file.');
  }
  if (file?.app !== 'warsha' || typeof file.values !== 'object' || file.values === null) {
    return refuse('هذا ليس ملف إعدادات من ورشة.', 'This is not a Warsha settings file.');
  }
  if (file.version !== 1) return refuse('هذا الملف من إصدار أحدث من الموقع.', 'This file comes from a newer version of the site.');
  const template = templates.find((item) => item.id === file.template);
  if (!template) return refuse('القالب المذكور في الملف غير موجود هنا.', 'The template named in this file does not exist here.');

  const values = {};
  const skipped = [];
  for (const field of [TITLE_FIELD, ...template.fields]) {
    if (!Object.hasOwn(file.values, field.id)) continue;
    const value = file.values[field.id];
    if (checkField(field, value)?.level === 'error') skipped.push(field.id);
    else values[field.id] = value;
  }
  if (!isColor(file.color)) skipped.push('color');
  return {
    ok: true,
    template: template.id,
    lang: file.lang === 'en' ? 'en' : 'ar',
    color: isColor(file.color) ? file.color : template.color,
    values,
    skipped,
  };
}

/* --------------------------------------------------- settings from a model */

/** The shape Gemini must answer with when it fills in the form of a template. */
export function schemaFor(template) {
  const properties = {
    title: { type: 'string', description: `App name, at most ${TITLE_FIELD.maxLength} characters` },
    color: { type: 'string', description: 'Main colour as #rrggbb, not very pale' },
  };
  for (const field of template.fields) {
    const about = [field.label.en, field.help?.en].filter(Boolean).join('. ');
    if (field.type === 'toggle') properties[field.id] = { type: 'boolean', description: about };
    else if (field.type === 'select') {
      const meanings = field.options.map((option) => `${option.value} = ${option.label.en}`).join('; ');
      properties[field.id] = { type: 'string', enum: field.options.map((option) => option.value), description: `${about} (${meanings})` };
    } else properties[field.id] = { type: 'string', description: `${about} At most ${field.maxLength} characters.` };
  }
  return { type: 'object', properties, required: Object.keys(properties) };
}

/** Keeps only what fits the form. A model can write too much, or invent a colour. */
export function cleanSuggestion(template, answer) {
  const values = {};
  for (const field of [TITLE_FIELD, ...template.fields]) {
    let value = answer?.[field.id];
    if (typeof value === 'string' && field.maxLength) value = value.trim().slice(0, field.maxLength);
    if (value !== '' && value !== undefined && checkField(field, value) === null) values[field.id] = value;
  }
  return { values, color: isColor(answer?.color) ? answer.color.toLowerCase() : null };
}

/* ---------------------------------------------------------- code to copy */

const text = (value) => JSON.stringify(String(value ?? ''));

/** The same request as a few lines of JavaScript with warsha.js. Never contains a key. */
export function toJavaScript({ system, prompt, light, schema, files }) {
  const lines = [
    system?.trim() ? `  system: ${text(system)},` : '',
    `  prompt: ${text(prompt)},`,
    files?.length ? '  files: [photo],' : '',
    light ? '  light: true,' : '',
    schema ? `  schema: ${JSON.stringify(schema, null, 2).replace(/\n/g, '\n  ')},` : '',
  ].filter(Boolean);
  const names = files?.length ? 'createAI, imageFromFile' : 'createAI';
  return hideKeys(`import { ${names} } from './warsha.js';

// The user adds the key in the box made by keyPanel(ai). Never write a key here.
const ai = createAI();
${files?.length ? "const photo = await imageFromFile(document.querySelector('input[type=file]').files[0]);\n" : ''}
const answer = await ai.${schema ? 'json' : 'text'}({
${lines.join('\n')}
});
console.log(answer);
`);
}

/**
 * The same request for a terminal. The key is read from the environment, and the body goes in
 * through a quoted here-document, so nothing inside a prompt can become a command.
 */
export function toCurl({ url, body }) {
  return hideKeys(`curl "${url}" \\
  -H "x-goog-api-key: $GEMINI_API_KEY" \\
  -H "Content-Type: application/json" \\
  --data-binary @- <<'JSON'
${JSON.stringify(body, null, 2)}
JSON
`);
}
