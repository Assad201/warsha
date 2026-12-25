/**
 * Small helpers that every page of the site shares, and the drawings.
 *
 * All drawings are made here from simple solid shapes, so there are no image files
 * and they follow the light and dark themes by themselves.
 */
import { getLang, h, keyPanel, t } from '../warsha.js';

/* ------------------------------------------------------------------ drawing */

/** Like `h()`, for SVG. Colours come from the classes in site.css, not from the drawing. */
export function svg(tag, attributes = {}, ...children) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value !== null && value !== undefined && value !== false) element.setAttribute(name, value);
  }
  for (const child of children.flat(Infinity)) if (child || child === 0) element.append(child);
  return element;
}

/** A drawing that only decorates. Screen readers skip it. */
export function drawing(width, height, className, ...children) {
  return svg('svg', { viewBox: `0 0 ${width} ${height}`, class: className, 'aria-hidden': 'true', focusable: 'false' }, ...children);
}

export const rect = (x, y, width, height, className, rx = 0) => svg('rect', { x, y, width, height, class: className, rx: rx || null });
export const path = (d, className) => svg('path', { d, class: className });
export const circle = (cx, cy, r, className) => svg('circle', { cx, cy, r, class: className });

/* Each icon is one or two solid shapes on a 24 x 24 grid: [ink, marker, cut-out]. */
const ICONS = {
  learn: ['M2 5h9v15H2z M13 5h9v15h-9z', 'M16 5h4v9l-2-2-2 2z'],
  apps: ['M3 3h8v8H3z M13 13h8v8h-8z M3 13h8v8H3z', 'M13 3h8v8h-8z'],
  build: ['M4 3h12l4 4v4H4z', 'M9 11h5v11H9z'],
  studio: ['M14.5 2.5l7 7L10 21l-7-7z', 'M2 22l1.7-6.6 4.9 4.9z'],
  lab: ['M8 2h8v2.5h-1.5v5L21 20c.5 1-.2 2-1.3 2H4.3C3.2 22 2.5 21 3 20L9.5 9.5v-5H8z', 'M8.7 14.5h6.6l3 5H5.7z'],
  doctor: ['M8 5V2h8v3h6v16H2V5zm2 0h4V4h-4z', 'M10.3 8h3.4v3.3H17v3.4h-3.3V18h-3.4v-3.3H7v-3.4h3.3z'],
  stories: ['M4 2h16v20H4z', 'M8 6h8v5H8z'],
  key: ['M8 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 5-3.3h1.7v3h3v-3H22V10h-9a5.5 5.5 0 0 0-5-3.5zM8 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'],
  sun: [
    'M11 1h2v4h-2z M11 19h2v4h-2z M1 11h4v2H1z M19 11h4v2h-4z M4.2 5.6l1.4-1.4 2.5 2.5-1.4 1.4z M15.9 17.3l1.4-1.4 2.5 2.5-1.4 1.4z M17.3 8.1l-1.4-1.4 2.5-2.5 1.4 1.4z M6.7 15.9l1.4 1.4-2.5 2.5-1.4-1.4z',
    'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
  ],
  moon: ['M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11z'],
  auto: ['M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2.5v15a7.5 7.5 0 0 0 0-15z'],
  check: ['M3 12.5l3.2-3.2 4.3 4.3L17.8 6 21 9.2 10.5 19.8z'],
  cross: ['M4.5 7.3l2.8-2.8L12 9.2l4.7-4.7 2.8 2.8L14.8 12l4.7 4.7-2.8 2.8L12 14.8l-4.7 4.7-2.8-2.8L9.2 12z'],
  copy: ['M8 2h13v15h-3V5H8z M3 7h13v15H3z'],
  arrow: ['M2 10h11V4l9 8-9 8v-6H2z'],
  external: ['M3 5h8v3H6v10h10v-5h3v8H3z M13 2h9v9l-3-3-5.5 5.5-2.5-2.5L16.5 5.5z'],
  play: ['M5 3l16 9-16 9z'],
  stop: ['M5 5h14v14H5z'],
  download: ['M10 2h4v8h5l-7 7-7-7h5z', 'M3 19h18v3H3z'],
  search: ['M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M15 17.2l2.2-2.2 5.6 5.6-2.2 2.2z'],
  refresh: ['M12 3a9 9 0 0 1 7.9 4.7L22 5.6V13h-7.4l3-3A6 6 0 1 0 17.2 15l2.6 1.5A9 9 0 1 1 12 3z'],
  warning: ['M12 2l11 20H1z', 'M10.8 9h2.4v6h-2.4z M10.8 16.8h2.4v2.4h-2.4z'],
  tip: ['M8.5 17.5h7V20h-7z M10 21h4v1.5h-4z', 'M12 1.5a7.3 7.3 0 0 1 3.8 13.5v1.5H8.2V15A7.3 7.3 0 0 1 12 1.5z'],
  clock: ['M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20z', 'M10.9 6h2.3v5.3l4 2.3-1.2 2-5.1-3z'],
  text: ['M2 3h20v14H12l-6 5v-5H2z', 'M6 7h12v2.3H6z M6 11h7v2.3H6z'],
  stream: ['M3 4h18v3.5H3z M3 10.2h18v3.5H3z M3 16.5h8V20H3z', 'M13.5 15h3.5v6.5h-3.5z'],
  json: ['M9 4h13v4H9z M9 10h13v4H9z M9 16h13v4H9z', 'M2 4h4.5v4H2z M2 10h4.5v4H2z M2 16h4.5v4H2z'],
  image: ['M2 3h20v18H2z', 'M7.5 6a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z', 'M4 18.5l6-7 3.5 4L16 13l4 5.5z'],
  voice: ['M12 2a3.5 3.5 0 0 1 3.5 3.5v6a3.5 3.5 0 0 1-7 0v-6A3.5 3.5 0 0 1 12 2z M4.5 10H7v1.5a5 5 0 0 0 10 0V10h2.5v1.5a7.5 7.5 0 0 1-6.2 7.4V22h-2.6v-3.1a7.5 7.5 0 0 1-6.2-7.4z'],
  speech: ['M2 8.5h4.5L13 3v18l-6.5-5.5H2z', 'M15.5 8.5H18v7h-2.5z M20 5.5h2.5v13H20z'],
  offline: ['M7.5 2h3v5h-3z M13.5 2h3v5h-3z M5 8.5h14V12a7 7 0 0 1-5.5 6.8V22h-3v-3.2A7 7 0 0 1 5 12z'],
  game: ['M3 3h18v18H3z', 'M6 6h3.5v3.5H6z M14.5 6H18v3.5h-3.5z M6 14.5h3.5V18H6z M14.5 14.5H18V18h-3.5z M10.3 10.3h3.5v3.5h-3.5z'],
};

export const iconNames = Object.keys(ICONS);

/** A decorative icon. The words next to it must say the same thing. */
export function icon(name, size = 22) {
  const [ink, mark, cut] = ICONS[name] ?? ICONS.apps;
  const picture = drawing(24, 24, `s-icon s-icon-${name}`, path(ink, 'd-self'), mark && path(mark, 'd-mark'), cut && path(cut, 'd-cut'));
  picture.setAttribute('width', size);
  picture.setAttribute('height', size);
  return picture;
}

/**
 * The name of the project in square letters, cut like pieces of wood.
 * The word is drawn from right to left: waw, ra, sheen, ta marbuta.
 */
export function wordmark(className = 's-wordmark') {
  const picture = drawing(42, 23, className,
    svg('g', { class: 'd-stroke' },
      path('M39 15H34V9H39V21H33', null),
      path('M29 11V21H23', null),
      path('M20 9V15H3V9H8V15 M16 9V15 M12 9V15', null),
    ),
    rect(17.5, 4, 2.6, 2.6, 'd-mark'),
    rect(12.7, 4, 2.6, 2.6, 'd-mark'),
    rect(15.1, 0.4, 2.6, 2.6, 'd-mark'),
    rect(2.3, 4, 2.6, 2.6, 'd-mark'),
    rect(6.3, 4, 2.6, 2.6, 'd-mark'),
  );
  return picture;
}

/* ---------------------------------------------------------------- templates */

export const USES = {
  text: { ar: 'نص', en: 'Text' },
  stream: { ar: 'رد مباشر', en: 'Live reply' },
  json: { ar: 'بيانات مرتبة', en: 'Structured data' },
  image: { ar: 'صورة', en: 'Image' },
  voice: { ar: 'تسجيل صوت', en: 'Voice recording' },
  speech: { ar: 'قراءة بصوت', en: 'Read aloud' },
  offline: { ar: 'يعمل بلا إنترنت', en: 'Works offline' },
  game: { ar: 'لعبة', en: 'Game' },
};

export const LEVELS = {
  1: { ar: 'سهل', en: 'Easy' },
  2: { ar: 'متوسط', en: 'Medium' },
  3: { ar: 'متقدم', en: 'Advanced' },
};

let templates = null;

/** The list of ready apps. It is loaded once; after a failure the next call tries again. */
export function loadTemplates() {
  templates ??= fetch('templates/index.json')
    .then((response) => {
      if (!response.ok) throw new Error(`templates/index.json answered ${response.status}`);
      return response.json();
    })
    .catch((error) => {
      templates = null;
      throw error;
    });
  return templates;
}

/** Which picture tells the most about an app. The first match wins. */
const PICTURE_ORDER = ['game', 'image', 'voice', 'speech', 'json', 'offline', 'text', 'stream'];

/** Some apps have a picture of their own. A new app gets one from what it uses. */
const PICTURE_OF = { planner: 'week', study: 'cards', library: 'books', story: 'branch', translate: 'pair' };

/** A number that is always the same for one id, so that two similar apps still look different. */
const seedOf = (text) => [...String(text)].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7);

/**
 * Draws a small window for an app from its colour and from what it uses.
 * It is a drawing and not a screenshot, so it is hidden from screen readers.
 */
export function appPreview({ id = '', color = '#0f766e', uses = ['text'] }, className = 's-preview') {
  const kind = PICTURE_OF[id] ?? PICTURE_ORDER.find((use) => uses.includes(use)) ?? 'text';
  const paint = /^#[0-9a-f]{6}$/i.test(color) ? color : '#0f766e';
  const seed = seedOf(id);
  const filled = (node) => {
    node.setAttribute('fill', paint);
    return node;
  };
  const colored = (...box) => filled(rect(...box.slice(0, 4), null, box[4]));
  const body = PICTURES[kind]({ seed, colored, filled });
  return drawing(240, 167, className, // it ends at the frame, so that it stands on a shelf
    rect(5, 5, 230, 160, 'd-frame', 8),
    filled(path('M13 5h214a8 8 0 0 1 8 8v19H5V13a8 8 0 0 1 8-8z', null)),
    rect(14, 14, 9, 9, 'd-mark'),
    rect(28, 14, 9, 9, 'd-white'),
    svg('g', { class: 'd-flip' }, body),
    rect(5, 5, 230, 160, 'd-edge', 8),
  );
}

const PICTURES = {
  week: ({ colored }) => [0, 1, 2, 3, 4, 5].map((day) => [
    rect(20 + day * 34, 44, 28, 10, 'd-line', 2),
    rect(20 + day * 34, 60, 28, 92, 'd-soft', 4),
    day % 3 !== 2 && colored(20 + day * 34, 66 + (day * 17) % 40, 28, 24, 4),
    day % 2 === 1 && rect(20 + day * 34, 124, 28, 18, 'd-mark', 4),
  ]),
  cards: ({ colored }) => [
    rect(66, 46, 134, 78, 'd-line', 6),
    rect(54, 56, 134, 78, 'd-mark', 6),
    colored(40, 66, 134, 78, 6),
    rect(54, 82, 78, 11, 'd-white', 3),
    rect(54, 102, 104, 7, 'd-white', 3),
    rect(54, 116, 62, 7, 'd-white', 3),
  ],
  books: ({ colored }) => [
    colored(24, 52, 16, 78), rect(43, 62, 13, 68, 'd-mark'), rect(59, 48, 20, 82, 'd-line'), colored(82, 66, 12, 64),
    rect(20, 130, 80, 8, 'd-ink'),
    rect(118, 46, 102, 106, 'd-soft', 5),
    rect(130, 60, 78, 8, 'd-ink', 2), rect(130, 76, 78, 7, 'd-line', 2), rect(130, 90, 78, 7, 'd-mark', 2), rect(130, 104, 78, 7, 'd-line', 2), rect(130, 118, 50, 7, 'd-line', 2),
  ],
  branch: ({ colored }) => [
    path('M46 98h40M86 98l40-34h50M86 98l40 34h50', 'd-path'),
    colored(22, 80, 36, 36, 6),
    rect(76, 88, 20, 20, 'd-ink', 4),
    rect(152, 46, 62, 36, 'd-mark', 6),
    colored(152, 114, 62, 36, 6),
    rect(162, 60, 34, 7, 'd-ink', 2),
    rect(162, 128, 34, 7, 'd-white', 2),
  ],
  pair: ({ colored }) => [
    rect(20, 46, 90, 104, 'd-soft', 6), colored(130, 46, 90, 104, 6),
    rect(32, 60, 60, 9, 'd-line', 3), rect(32, 78, 66, 9, 'd-line', 3), rect(32, 96, 44, 9, 'd-line', 3),
    rect(142, 60, 60, 9, 'd-white', 3), rect(142, 78, 66, 9, 'd-white', 3), rect(142, 96, 44, 9, 'd-white', 3),
    path('M102 114h22v-12l22 18-22 18v-12h-22z', 'd-mark'),
  ],
  text: ({ seed, colored }) => [
    rect(20, 46, 96 + (seed % 40), 26, 'd-soft', 6),
    colored(110 - (seed % 30), 80, 110 + (seed % 30), 26, 6),
    rect(20, 114, 130, 14, 'd-soft', 6),
    rect(20, 140, 160, 14, 'd-line', 4),
    colored(188, 140, 32, 14, 4),
  ],
  stream: (tools) => PICTURES.text(tools),
  json: ({ seed, colored }) => {
    const rows = [46, 74, 102, 130];
    return rows.map((y, i) => [
      i <= seed % 3 ? colored(20, y, 18, 18, 4) : rect(20, y, 18, 18, 'd-soft', 4),
      rect(48, y + 3, 70 + ((seed >> i) % 5) * 12, 12, 'd-line', 3),
      i === seed % 4 ? rect(186, y, 34, 18, 'd-mark', 4) : rect(194, y + 3, 26, 12, 'd-soft', 3),
    ]);
  },
  image: ({ seed, colored, filled }) => [
    rect(20, 44, 124, 108, 'd-soft', 6),
    circle(46 + (seed % 60), 68, 11, 'd-mark'),
    filled(path('M20 146l40-48 26 28 18-18 40 38v0a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z', null)),
    rect(156, 46, 64, 12, 'd-ink', 3),
    rect(156, 66, 56, 9, 'd-line', 3),
    rect(156, 82, 62, 9, 'd-line', 3),
    rect(156, 98, 40, 9, 'd-line', 3),
    colored(156, 132, 64, 20, 5),
  ],
  voice: ({ seed, colored }) => [
    Array.from({ length: 13 }, (_, i) => {
      const tall = 14 + ((seed * (i + 3) * (i + 7)) % 50);
      return i % 3 === 1 ? rect(22 + i * 15.3, 78 - tall / 2, 8, tall, 'd-mark') : colored(22 + i * 15.3, 78 - tall / 2, 8, tall);
    }),
    colored(98, 120, 44, 32, 16),
    rect(115, 126, 10, 20, 'd-white', 5),
  ],
  speech: ({ colored, filled }) => [
    rect(20, 46, 110, 12, 'd-line', 3),
    rect(20, 66, 96, 12, 'd-mark', 3),
    rect(20, 86, 110, 12, 'd-line', 3),
    rect(20, 106, 70, 12, 'd-line', 3),
    filled(path('M150 86h16l24-20v62l-24-20h-16z', null)),
    colored(198, 82, 7, 30),
    colored(212, 70, 7, 54),
    rect(20, 136, 200, 10, 'd-soft', 5),
    colored(20, 136, 84, 10, 5),
  ],
  offline: ({ seed, colored }) => [
    colored(20, 46, 60, 48, 5),
    rect(90, 46, 60, 48, seed % 2 ? 'd-mark' : 'd-soft', 5),
    rect(160, 46, 60, 48, 'd-soft', 5),
    rect(20, 104, 60, 48, 'd-soft', 5),
    colored(90, 104, 60, 48, 5),
    rect(160, 104, 60, 48, seed % 2 ? 'd-soft' : 'd-mark', 5),
  ],
  game: ({ seed, colored, filled }) => [
    rect(20, 44, 200, 108, 'd-soft', 6),
    path('M34 138V104h46V68h52v44h50V62h24', 'd-path'),
    colored(26, 128, 18, 18, 3),
    rect(74, 60 + (seed % 3) * 4, 14, 14, 'd-ink', 2),
    rect(126, 104, 14, 14, 'd-ink', 2),
    filled(path('M200 48h4v30h-4z', null)),
    path('M204 48l16 7-16 7z', 'd-mark'),
  ],
};

/**
 * Apps standing on shelves. Each one can be opened as it is, or taken to the builder.
 * `heading` is the heading tag that fits the page.
 */
export function shelf(list, { heading = 'h3' } = {}) {
  return h(
    'ul',
    { class: 's-shelf' },
    list.map((app) => {
      const name = t(app.name);
      return h(
        'li',
        {},
        h('div', { class: 's-shelf-stand' }, appPreview(app)),
        h(
          'div',
          { class: 's-shelf-label' },
          h(heading, {}, link(`apps/${app.id}`, {}, name)),
          h('p', {}, t(app.summary)),
          usesList(app),
          h(
            'div',
            { class: 's-shelf-actions' },
            link(`build/${app.id}`, { class: 'w-btn', 'aria-label': `${t({ ar: 'عدّله', en: 'Change it' })}: ${name}` }, t({ ar: 'عدّله', en: 'Change it' })),
            outside(`templates/${app.id}/`, { class: 'w-btn w-quiet' }, t({ ar: 'جرّبه', en: 'Try it' }), h('span', { class: 'w-hidden-text' }, ` ${name}`)),
          ),
        ),
      );
    }),
  );
}

/** What an app uses, as small icons with words. */
export function usesList(app) {
  return h(
    'ul',
    { class: 's-tags', 'aria-label': t({ ar: 'يستخدم', en: 'Uses' }) },
    app.uses.filter((use) => USES[use]).map((use) => h('li', {}, icon(use, 18), t(USES[use]))),
  );
}

/* -------------------------------------------------------------- small parts */

/** A link to another page of the site: `link('build/chat', {class: 'w-btn'}, 'Change it')`. */
export function link(route, props = {}, ...children) {
  return h('a', { href: `#/${route}`, ...props }, ...children);
}

/** A link that leaves the site and says so to screen readers. */
export function outside(url, props = {}, ...children) {
  return h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', ...props }, ...children, h('span', { class: 'w-hidden-text' }, t({ ar: ' (يفتح في صفحة جديدة)', en: ' (opens in a new page)' })));
}

/** The heading at the top of a page. The shell moves the focus to its `h1`. */
export function pageHead({ title, lead, art }) {
  return h('header', { class: 's-pagehead' }, h('div', {}, h('h1', {}, t(title)), lead && h('p', { class: 's-lead' }, t(lead))), art);
}

/** Copies what `read()` returns, and says whether it worked. */
export function copyButton(read, { label = { ar: 'انسخ', en: 'Copy' }, className = 'w-btn w-quiet' } = {}) {
  const words = h('span', { 'aria-live': 'polite' }, t(label));
  let timer;
  return h(
    'button',
    {
      class: className,
      type: 'button',
      onclick: async () => {
        const copied = await copyText(String(read()));
        words.textContent = copied ? t({ ar: 'نُسخ', en: 'Copied' }) : t({ ar: 'تعذر النسخ', en: 'Could not copy' });
        clearTimeout(timer);
        timer = setTimeout(() => (words.textContent = t(label)), 2000);
      },
    },
    icon('copy', 18),
    words,
  );
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, and pages that are not on https.
    const box = h('textarea', { class: 'w-hidden-text', 'aria-hidden': 'true', value: text });
    const before = document.activeElement;
    document.body.append(box);
    box.select();
    const copied = document.execCommand('copy');
    box.remove();
    before?.focus();
    return copied;
  }
}

/** Text with `code` marks inside a sentence. For longer text use `richText()`. */
export function codeWords(text) {
  return String(text).split('`').map((part, i) => (i % 2 ? h('code', { dir: 'ltr' }, part) : part));
}

/** Arabic numbers have several plural forms: `count(3, {one, two, few, many}, {one, many})`. */
export function count(number, ar, en) {
  if (getLang() === 'en') return number === 1 ? en.one : `${number} ${en.many}`;
  if (number === 1) return ar.one;
  if (number === 2) return ar.two;
  return number % 100 >= 3 && number % 100 <= 10 ? `${number} ${ar.few}` : `${number} ${ar.many}`;
}

/* --------------------------------------------------------------- the key */

const KEY_EVENT = 'warsha:key';

/** Call it after the key changes, so that the header and the open page show the new state. */
export function keyChanged() {
  window.dispatchEvent(new Event(KEY_EVENT));
}

/** Runs `change` whenever the key is saved or removed. Returns the clean-up. */
export function onKeyChange(change) {
  window.addEventListener(KEY_EVENT, change);
  return () => window.removeEventListener(KEY_EVENT, change);
}

/** `keyPanel()` that also tells the rest of the site about a new key. */
export function keyBox(ai, { open = false, onChange = () => {} } = {}) {
  const panel = keyPanel(ai, {
    onChange: () => {
      onChange();
      keyChanged();
    },
  });
  if (open) panel.open = true;
  return panel;
}
