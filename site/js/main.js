/**
 * The shell of the site: header, language, theme, key, footer, and the router.
 * Every page is loaded on its own, so one broken page cannot break the others.
 */
import { createAI, fill, getLang, h, keyStore, setLang, store, t } from '../warsha.js';
import { icon, keyBox, link, onKeyChange, outside, wordmark } from './ui.js';

const REPOSITORY = 'https://github.com/Assad201/warsha';
const SITE_NAME = { ar: 'ورشة', en: 'Warsha' };

/* `short` is for the row at the bottom of a phone, where seven links must fit. */
const PAGES = {
  home: { load: () => import('./pages/home.js') },
  learn: { load: () => import('./pages/learn.js'), label: { ar: 'الدروس', en: 'Lessons' }, short: { ar: 'الدروس', en: 'Learn' } },
  apps: { load: () => import('./pages/apps.js'), label: { ar: 'التطبيقات', en: 'Apps' }, short: { ar: 'تطبيقات', en: 'Apps' } },
  build: { load: () => import('./pages/build.js'), label: { ar: 'عدّل تطبيقاً', en: 'Change an app' }, short: { ar: 'عدّل', en: 'Change' } },
  studio: { load: () => import('./pages/studio.js'), label: { ar: 'اطلب تطبيقاً', en: 'Describe an app' }, short: { ar: 'اطلب', en: 'Ask' } },
  lab: { load: () => import('./pages/lab.js'), label: { ar: 'المختبر', en: 'Lab' }, short: { ar: 'المختبر', en: 'Lab' } },
  doctor: { load: () => import('./pages/doctor.js'), label: { ar: 'طبيب المفتاح', en: 'Key doctor' }, short: { ar: 'الطبيب', en: 'Doctor' } },
  stories: { load: () => import('./pages/stories.js'), label: { ar: 'القصص', en: 'Stories' }, short: { ar: 'القصص', en: 'Stories' } },
};

const site = document.querySelector('#site');
const view = h('main', { id: 'main', tabindex: '-1' });
const ai = createAI({ onDemo: () => '' });

/* -------------------------------------------------------------------- header */

const THEMES = ['auto', 'light', 'dark'];
const THEME_WORDS = {
  auto: { ar: 'المظهر: مثل الجهاز', en: 'Theme: same as device' },
  light: { ar: 'المظهر: فاتح', en: 'Theme: light' },
  dark: { ar: 'المظهر: داكن', en: 'Theme: dark' },
};
const THEME_ICONS = { auto: 'auto', light: 'sun', dark: 'moon' };

const savedTheme = () => (THEMES.includes(store.get('warsha.theme', 'auto')) ? store.get('warsha.theme', 'auto') : 'auto');

function themeButton() {
  const words = h('span', { class: 'w-hidden-text', role: 'status' });
  const picture = h('span', { class: 's-tool-icon' });
  const button = h('button', { class: 's-tool', type: 'button', id: 'theme-switch' }, picture, words);
  const show = (theme) => {
    fill(picture, icon(THEME_ICONS[theme]));
    words.textContent = t(THEME_WORDS[theme]);
    button.title = t(THEME_WORDS[theme]);
  };
  button.addEventListener('click', () => {
    const theme = THEMES[(THEMES.indexOf(savedTheme()) + 1) % THEMES.length];
    store.set('warsha.theme', theme);
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    show(theme);
  });
  show(savedTheme());
  return button;
}

function languageButton() {
  const other = getLang() === 'ar' ? 'en' : 'ar';
  return h(
    'button',
    {
      class: 's-tool s-lang',
      type: 'button',
      id: 'language-switch',
      lang: other,
      onclick: () => {
        setLang(other);
        store.set('warsha.lang', other);
        drawShell();
        showPage({ quiet: true });
        document.querySelector('#language-switch').focus();
      },
    },
    other === 'en' ? 'English' : 'العربية',
  );
}

function keyDialog() {
  const dialog = h('dialog', { class: 's-dialog', 'aria-labelledby': 'key-title' });
  const close = () => dialog.close();
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close(); // a click outside the box
  });
  dialog.addEventListener('close', () => fill(dialog)); // a half-typed key must not stay in the page
  const open = () => {
    fill(
      dialog,
      h(
        'div',
        { class: 's-dialog-box' },
        h(
          'div',
          { class: 's-dialog-head' },
          h('h2', { id: 'key-title', tabindex: '-1', autofocus: true }, t({ ar: 'مفتاحك المجاني', en: 'Your free key' })),
          h('button', { class: 's-tool', type: 'button', onclick: close, 'aria-label': t({ ar: 'أغلق', en: 'Close' }) }, icon('cross')),
        ),
        h(
          'p',
          {},
          t({
            ar: 'كل شيء هنا يعمل بلا مفتاح، لكن بإجابات تجريبية. أضف مفتاحك لتحصل على إجابات حقيقية من Gemini.',
            en: 'Everything here works without a key, with example answers. Add your key to get real answers from Gemini.',
          }),
        ),
        keyBox(ai, { open: true }),
        h('p', {}, link('doctor', { onclick: close }, t({ ar: 'المفتاح لا يعمل؟ افحصه هنا', en: 'The key does not work? Check it here' }))),
      ),
    );
    dialog.showModal();
  };
  return { dialog, open };
}

function keyButton(open) {
  const words = h('span', { class: 's-key-words' });
  const button = h('button', { class: 's-tool s-key', type: 'button', id: 'key-status', onclick: open }, icon('key'), words);
  const show = () => {
    const live = Boolean(keyStore.get());
    button.dataset.state = live ? 'live' : 'demo';
    words.textContent = live ? t({ ar: 'مفتاحك', en: 'Your key' }) : t({ ar: 'وضع التجربة', en: 'Demo mode' });
    button.setAttribute(
      'aria-label',
      live
        ? t({ ar: 'أنت تستخدم مفتاحك. افتح إعدادات المفتاح', en: 'You are using your key. Open the key settings' })
        : t({ ar: 'وضع التجربة. أضف مفتاح Gemini', en: 'Demo mode. Add a Gemini key' }),
    );
  };
  show();
  return { button, show };
}

let showKeyState = () => {};

function drawShell() {
  const { dialog, open } = keyDialog();
  const key = keyButton(open);
  showKeyState = key.show;
  fill(
    site,
    h(
      'a',
      {
        class: 's-skip',
        href: '#main',
        onclick: (event) => {
          event.preventDefault(); // the address after # belongs to the router
          view.focus();
        },
      },
      t({ ar: 'انتقل إلى المحتوى', en: 'Skip to the content' }),
    ),
    h(
      'header',
      { class: 's-header' },
      h(
        'div',
        { class: 's-bar' },
        link('home', { class: 's-brand', 'aria-label': t({ ar: 'ورشة، الصفحة الرئيسية', en: 'Warsha, home page' }) }, wordmark(), h('span', { class: 's-brand-latin', dir: 'ltr' }, 'Warsha')),
        h('div', { class: 's-tools' }, key.button, languageButton(), themeButton()),
        h(
          'nav',
          { class: 's-nav', 'aria-label': t({ ar: 'صفحات الموقع', en: 'Site pages' }) },
          Object.entries(PAGES)
            .filter(([, page]) => page.label)
            .map(([id, page]) =>
              link(id, { 'data-page': id }, icon(id), h('span', { class: 's-nav-long' }, t(page.label)), h('span', { class: 's-nav-short' }, t(page.short))),
            ),
        ),
      ),
    ),
    view,
    footer(),
    dialog,
  );
}

function footer() {
  return h(
    'footer',
    { class: 's-footer' },
    h(
      'div',
      { class: 's-footer-in' },
      h(
        'div',
        { class: 's-footer-about' },
        wordmark('s-wordmark s-wordmark-big'),
        h('p', {}, t({ ar: 'تعلّم بناء تطبيقات الذكاء الاصطناعي بمفتاح Gemini المجاني.', en: 'Learn to build AI apps with the free Gemini API.' })),
      ),
      h(
        'ul',
        { class: 's-footer-facts' },
        h('li', {}, t({ ar: 'لا خادم لنا ولا تتبّع. مفتاحك وعملك يبقيان في متصفحك.', en: 'No server, no tracking. Your key and your work stay in your browser.' })),
        h('li', {}, t({ ar: 'مشروع مستقل، لا علاقة لـ Google به.', en: 'An independent project, not affiliated with Google.' })),
        h('li', {}, t({ ar: 'مفتوح المصدر برخصة MIT.', en: 'Open source under the MIT licence.' })),
      ),
      h(
        'p',
        { class: 's-footer-links' },
        outside(REPOSITORY, { class: 'w-btn s-btn-paper' }, icon('external', 18), t({ ar: 'الكود على GitHub', en: 'Code on GitHub' })),
      ),
    ),
  );
}

/* -------------------------------------------------------------------- router */

let leavePage = null;
let visit = 0;

/** `#/learn/first-app` becomes `{ id: 'learn', rest: 'first-app' }`. */
function readRoute() {
  const [id = '', ...rest] = location.hash.replace(/^#\/?/, '').split('/');
  let tail = rest.join('/');
  try {
    tail = decodeURIComponent(tail);
  } catch {
    /* a half-written %-code: use it as it is */
  }
  return { id: id || 'home', rest: tail };
}

function go(route) {
  const hash = `#/${route}`;
  if (location.hash === hash) showPage();
  else location.hash = hash;
}

function setTitle(title) {
  document.title = title ? `${t(title)} · ${t(SITE_NAME)}` : t({ ar: 'ورشة: ابنِ أول تطبيق ذكاء اصطناعي لك', en: 'Warsha: build your first AI app' });
}

/** Shows the page in the address. `quiet` leaves the focus and the scroll position alone. */
async function showPage({ quiet = false } = {}) {
  const mine = (visit += 1);
  const { id, rest } = readRoute();
  try {
    leavePage?.();
  } catch (error) {
    console.error(error);
  }
  leavePage = null;
  for (const item of site.querySelectorAll('.s-nav a')) {
    if (item.dataset.page === id) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }

  const root = h('div', { class: `s-page p-${id.replace(/[^\w-]/g, '')}` });
  if (!Object.hasOwn(PAGES, id)) {
    setTitle({ ar: 'الصفحة غير موجودة', en: 'Page not found' });
    drawMissing(root);
  } else {
    try {
      const { default: page } = await PAGES[id].load();
      if (mine !== visit) return; // the user already left
      setTitle(id === 'home' ? null : page.title);
      const clean = page.render(root, { rest, go, setTitle });
      leavePage = typeof clean === 'function' ? clean : null;
    } catch (error) {
      console.error(error);
      if (mine !== visit) return;
      setTitle({ ar: 'تعذر فتح الصفحة', en: 'Page could not be opened' });
      drawBroken(root);
    }
  }
  fill(view, root);
  if (quiet) return;
  window.scrollTo(0, 0);
  focusHeading(root);
  const leave = leavePage;
  const stop = keepFocus(root);
  leavePage = () => {
    stop();
    leave?.();
  };
}

function focusHeading(root) {
  const heading = root.querySelector('h1') ?? view;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

/**
 * Some pages draw their heading again after loading data, and then the focus is lost.
 * This gives it back, but only until the visitor does something. Returns the clean-up.
 */
function keepFocus(root) {
  const watcher = new MutationObserver(() => {
    if ([document.body, view].includes(document.activeElement)) focusHeading(root);
  });
  const stop = () => {
    watcher.disconnect();
    for (const type of ['pointerdown', 'keydown']) window.removeEventListener(type, stop, true);
  };
  watcher.observe(root, { childList: true, subtree: true });
  for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, stop, true);
  return stop;
}

function drawMissing(root) {
  fill(
    root,
    h(
      'div',
      { class: 's-plain' },
      h('h1', {}, t({ ar: 'لا توجد صفحة بهذا العنوان', en: 'There is no page at this address' })),
      h('p', {}, t({ ar: 'ربما تغيّر الرابط أو نقص منه حرف.', en: 'The link may have changed, or a letter is missing.' })),
      h('div', { class: 'w-row' }, link('home', { class: 'w-btn' }, t({ ar: 'الصفحة الرئيسية', en: 'Home page' })), link('learn', { class: 'w-btn w-quiet' }, t({ ar: 'الدروس', en: 'Lessons' }))),
    ),
  );
}

function drawBroken(root) {
  fill(
    root,
    h(
      'div',
      { class: 's-plain' },
      h('h1', {}, t({ ar: 'تعذر فتح هذه الصفحة', en: 'This page could not be opened' })),
      h('p', {}, t({ ar: 'تأكد من الإنترنت ثم أعد المحاولة. بقية الصفحات تعمل.', en: 'Check your connection, then try again. The other pages still work.' })),
      h('button', { class: 'w-btn', type: 'button', onclick: () => location.reload() }, icon('refresh', 18), t({ ar: 'أعد المحاولة', en: 'Try again' })),
    ),
  );
}

/* --------------------------------------------------------------------- start */

setLang(store.get('warsha.lang', 'ar'));
drawShell();
showPage({ quiet: true });
window.addEventListener('hashchange', () => showPage());
onKeyChange(() => showKeyState());
window.addEventListener('storage', () => showKeyState()); // the key changed in another tab
