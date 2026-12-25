/** The lessons and stories: complete in both languages, with code samples that really run. */
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { lessons } from '../site/content/lessons.js';
import { stories } from '../site/content/stories.js';
import { exportedNames } from '../packages/warsha-core/src/bundle.js';
import { leftovers, makeDocs } from '../scripts/lessons-to-docs.mjs';

const root = join(import.meta.dirname, '..');
const corePath = join(root, 'packages/warsha-core/src/warsha.js');
const exported = exportedNames(await readFile(corePath, 'utf8'));
const templates = (await readdir(join(root, 'templates'), { withFileTypes: true })).filter((e) => e.isDirectory() && !e.name.startsWith('_')).map((e) => e.name);
const PAGES = ['home', 'learn', 'build', 'studio', 'apps', 'lab', 'doctor', 'stories'];

/* ------------------------------------------------------------------ writing */

/** A text must exist in both languages, and the two must not be mixed up. */
function both(text, where, { plain = false, sameAllowed = false } = {}) {
  for (const lang of ['ar', 'en']) assert.ok(typeof text?.[lang] === 'string' && text[lang].trim(), `${where}: no ${lang}`);
  if (!sameAllowed) {
    assert.match(text.ar, /[\u0600-\u06ff]/, `${where}: the Arabic text has no Arabic`);
    assert.doesNotMatch(text.en, /[\u0600-\u06ff]/, `${where}: the English text has Arabic`);
  }
  for (const lang of ['ar', 'en']) {
    const value = text[lang];
    if (plain) assert.doesNotMatch(value, /[`*]|\]\(/, `${where}: this place shows plain text`);
    // richText() does not look for code inside bold.
    for (const [, bold] of value.matchAll(/\*\*([^*]+)\*\*/g)) assert.doesNotMatch(bold, /`/, `${where}: code inside bold`);
    assert.equal((value.replace(/```/g, '').match(/`/g) ?? []).length % 2, 0, `${where}: an open code mark`);
    assert.equal((value.replace(/`[^`]*`/g, '').match(/\*\*/g) ?? []).length % 2, 0, `${where}: open bold`);
    assert.doesNotMatch(value, /—|\p{Extended_Pictographic}/u, `${where}: no emoji or long dashes`);
    // Outside code marks an angle bracket would disappear on GitHub.
    assert.doesNotMatch(value.replace(/`[^`]*`/g, ''), /<\/?[a-z]/i, `${where}: a tag outside code marks`);
    for (const [, address] of value.matchAll(/\]\(([^)]*)\)/g)) assert.match(address, /^https:\/\//, `${where}: ${address}`);
  }
}

function checkBlock(block, where) {
  switch (block.type) {
    case 'text':
    case 'tip':
    case 'warning':
      return both(block.text, where);
    case 'steps':
      assert.ok(block.items.length > 1, where);
      return block.items.forEach((item, i) => {
        both(item.title, `${where} step ${i + 1}`, { plain: true });
        both(item.text, `${where} step ${i + 1}`);
      });
    case 'code':
      assert.ok(['js', 'json'].includes(block.lang), where);
      if (block.lang === 'json') JSON.parse(block.code);
      return both(block.note, where);
    case 'compare':
      for (const half of [block.bad, block.good]) {
        both(half.label, where, { plain: true });
        both(half.text, where, { sameAllowed: /^`.*`$/.test(half.text.ar) });
      }
      return undefined;
    default:
      return assert.fail(`${where}: unknown block ${block.type}`);
  }
}

function checkRoute(route, where) {
  const [page, id] = route.split('/');
  assert.ok(PAGES.includes(page), `${where}: no page ${route}`);
  if (page === 'build' && id) assert.ok(templates.includes(id), `${where}: no template ${id}`);
}

test('there are fourteen lessons with different ids', () => {
  assert.equal(lessons.length, 14);
  assert.equal(new Set(lessons.map((lesson) => lesson.id)).size, 14);
});

for (const [number, lesson] of lessons.entries()) {
  test(`lesson ${number + 1} ${lesson.id}`, () => {
    assert.match(lesson.id, /^[a-z]+(-[a-z]+)*$/);
    assert.ok(lesson.minutes >= 4 && lesson.minutes <= 8, 'minutes');
    both(lesson.title, 'title', { plain: true });
    both(lesson.goal, 'goal');
    lesson.blocks.forEach((block, i) => checkBlock(block, `block ${i + 1}`));
    assert.ok(new Set(lesson.blocks.map((block) => block.type)).size >= 4, 'varied blocks');

    assert.ok(lesson.quiz.length >= 2 && lesson.quiz.length <= 3, 'two or three questions');
    for (const item of lesson.quiz) {
      both(item.question, 'question');
      both(item.why, 'why');
      assert.ok(item.options.length >= 3);
      item.options.forEach((option) => both(option, 'option'));
      assert.ok(Number.isInteger(item.answer) && item.options[item.answer], 'answer');
      assert.equal(new Set(item.options.map((option) => option.ar)).size, item.options.length);
    }
    checkRoute(lesson.tryIt.route, 'tryIt');
    both(lesson.tryIt.label, 'tryIt', { plain: true });
  });
}

test('the right answers are not always in the same place', () => {
  const places = lessons.flatMap((lesson) => lesson.quiz.map((item) => item.answer));
  for (const place of [0, 1, 2]) assert.ok(places.filter((p) => p === place).length >= places.length / 5, `place ${place}`);
});

test('the four stories are complete', () => {
  assert.deepEqual(stories.map((story) => [story.id, story.template]), [
    ['fasaha', 'fasaha'],
    ['library', 'library'],
    ['backrooms', 'maze'],
    ['coach', 'planner'],
  ]);
  for (const story of stories) {
    assert.ok(templates.includes(story.template), story.template);
    for (const text of [story.name, story.kind, story.summary, ...story.screens]) both(text, story.id, { plain: true });
    assert.ok(story.lessons.length >= 5);
    for (const { title, problem, fix } of story.lessons) {
      for (const text of [title, problem, fix]) both(text, `${story.id}: ${title.en}`, { plain: true });
      // The page draws the last paragraph as the part to copy.
      assert.match(fix.ar, /\n\nانقل إلى تطبيقك: /, title.en);
      assert.match(fix.en, /\n\nCopy this: /, title.en);
    }
  }
});

/* -------------------------------------------------------------------- code */

const samples = lessons.flatMap((lesson) => lesson.blocks.filter((block) => block.type === 'code' && block.lang === 'js').map((block, i) => ({ name: `${lesson.id} ${i + 1}`, code: block.code })));

/** Just enough of a page to run a sample and press its buttons. */
class FakeElement {
  constructor(tag) {
    Object.assign(this, { tag, childNodes: [], listeners: {}, attributes: {}, dataset: {}, style: { setProperty() {} }, value: '', textContent: '' });
  }
  append(...nodes) {
    this.childNodes.push(...nodes);
  }
  replaceChildren(...nodes) {
    this.childNodes = nodes;
  }
  setAttribute(name, value) {
    this.attributes[name] = value;
  }
  addEventListener(name, run) {
    this.listeners[name] = run;
  }
  click() {}
  get all() {
    return [this, ...this.childNodes.flatMap((node) => node.all ?? [])];
  }
  get text() {
    return this.textContent + this.childNodes.map((node) => node.text ?? '').join('');
  }
}

/** The smallest answer that fits a schema, as a fake model would send it. */
function answerFor(schema) {
  if (schema.enum) return schema.enum[0];
  if (schema.type === 'object') return Object.fromEntries(Object.entries(schema.properties).map(([name, child]) => [name, answerFor(child)]));
  if (schema.type === 'array') return [answerFor(schema.items)];
  return schema.type === 'string' ? 'x' : (schema.minimum ?? 1);
}

function fakeGemini(url, init) {
  const body = JSON.parse(init.body);
  const schema = body.generationConfig?.responseJsonSchema;
  const part = body.generationConfig?.responseModalities
    ? { inlineData: { mimeType: 'audio/L16;rate=24000', data: btoa('abcd') } }
    : { text: schema ? JSON.stringify(answerFor(schema)) : 'An answer from the fake model.' };
  const reply = JSON.stringify({ candidates: [{ content: { parts: [part] }, finishReason: 'STOP' }] });
  return new Response(url.includes('alt=sse') ? `data: ${reply}\n\n` : reply);
}

/** Runs a sample as a module, presses every button, and returns what the page shows. */
async function run(code, { key }) {
  const page = new FakeElement('main');
  const saved = new Map(key ? [['warsha.key', JSON.stringify('AQ.test-key-that-is-not-real-000')]] : []);
  const calls = [];
  const world = {
    Node: FakeElement,
    document: {
      documentElement: new FakeElement('html'),
      querySelector: (query) => (assert.equal(query, '#app'), page),
      createElement: (tag) => new FakeElement(tag),
      createTextNode: (text) => Object.assign(new FakeElement('#text'), { textContent: text }),
      createDocumentFragment: () => new FakeElement('#fragment'),
    },
    localStorage: { getItem: (name) => saved.get(name) ?? null, setItem: (name, value) => saved.set(name, value), removeItem: (name) => saved.delete(name) },
    fetch: async (url, init) => (calls.push(url), fakeGemini(url, init)),
    console: { ...console, log() {}, warn() {} },
  };
  const before = Object.fromEntries(Object.keys(world).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  for (const [name, value] of Object.entries(world)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  try {
    const source = code.replace("'./warsha.js'", JSON.stringify(pathToFileURL(corePath).href));
    await import(`data:text/javascript,${encodeURIComponent(`${source}\n// key: ${key} ${Math.random()}`)}`);
    for (const element of page.all) if (element.tag === 'textarea' || (element.tag === 'input' && element.attributes.type === undefined)) element.value = 'some text';
    for (const element of page.all) {
      const press = element.tag === 'button' && !/^submit$|^button$/.test(element.attributes.type) && element.listeners.click;
      if (press) await press({ target: element });
      if (element.listeners.input) element.listeners.input({ target: element });
    }
    // Some buttons start work without waiting for it. Streaming in demo mode writes every few milliseconds.
    for (let shown = null; shown !== page.text; ) {
      shown = page.text;
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    return { page, calls, saved };
  } finally {
    for (const [name, old] of Object.entries(before)) {
      if (old) Object.defineProperty(globalThis, name, old);
      else delete globalThis[name];
    }
  }
}

for (const { name, code } of samples) {
  test(`sample ${name} is correct and runs`, async () => {
    const [, names] = /^import \{ ([^}]+) \} from '\.\/warsha\.js';\n/.exec(code) ?? assert.fail('the first line imports from ./warsha.js');
    const rest = code.replace(/^import .*\n/, '');
    assert.doesNotMatch(rest, /\bimport\b/, 'one import only');
    new vm.Script(`(async () => {${rest}\n})`, { filename: name });
    for (const imported of names.split(', ')) {
      assert.ok(exported.includes(imported), `warsha.js has no ${imported}`);
      assert.match(rest, new RegExp(`\\b${imported}\\b`), `${imported} is never used`);
    }
    assert.doesNotMatch(rest, /innerHTML|\beval\b/);
    assert.ok(code.split('\n').every((line) => line.length < 260), 'lines stay readable');

    const oops = /unexpected|خطأ غير متوقع/;
    const demo = await run(code, { key: false });
    assert.doesNotMatch(demo.page.text, oops);
    if (!code.includes('proxyUrl')) assert.equal(demo.calls.length, 0, 'demo mode sends nothing');
    const live = await run(code, { key: true });
    assert.doesNotMatch(live.page.text, oops);
    // Choosing a file and using a microphone need a person. The other samples must reach the model.
    if (/createAI/.test(code) && !/imageFromFile|recordVoice/.test(code)) assert.ok(live.calls.length > 0, 'asks the model');
  });
}

/* -------------------------------------------------------------------- docs */

test('docs/ar and docs/en are up to date. If this fails, run: npm run docs', async () => {
  const files = makeDocs();
  for (const [path, text] of files) assert.equal(await readFile(join(root, path), 'utf8').catch(() => ''), text, path);
  assert.deepEqual(await leftovers(files), []);
});
