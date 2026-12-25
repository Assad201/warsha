/**
 * Shows an app inside the closed box of `preview.html`.
 *
 *   const preview = createPreview({ onError: ({ message }) => … });
 *   root.append(preview.element);
 *   preview.show(html);
 *   preview.size('phone');
 */
import { h, t } from '../warsha.js';

/** An app that reports the same thing all day must not freeze the page around it. */
const MAX_REPORTS = 12;
const START_LIMIT_MS = 9000;

/**
 * Added to an app only while it is previewed. A key would be useless here, because the box
 * cannot contact Gemini, so the form is replaced by a sentence that says where the key goes.
 */
export const previewCss = (lang) => `
.w-key form { display: none; }
.w-key[open]::after {
  content: "${
    lang === 'en'
      ? 'The key goes in the file you download. This preview cannot contact Gemini.'
      : 'مكان المفتاح هو الملف الذي ستحمّله. هذه المعاينة لا تستطيع الاتصال بـ Gemini.'
  }";
  display: block;
  padding: 4px 18px 18px;
  color: var(--w-ink-soft);
}`;

/**
 * The line of the app where an error happened, or '' when it is unknown or inside the library.
 * Some browsers count from the start of the script and others from the start of the page, so
 * both are tried. The library in front of the app is long enough to keep the two apart.
 */
export function appLine(html, line) {
  if (!Number.isInteger(line) || line < 1) return '';
  const lines = html.split('\n');
  const script = lines.findIndex((text) => text.startsWith('<script type="module">'));
  const library = lines.findIndex((text, i) => i > script && text === '})();' && lines[i - 1].startsWith('return {'));
  if (script < 0 || library < 0) return '';
  const at = [script + line - 1, line - 1].find((i) => i > library && i < lines.length);
  return at === undefined ? '' : lines[at].trim().slice(0, 200);
}

export function createPreview({ onError = () => {}, onShown = () => {}, label = 'Preview' } = {}) {
  const element = h('div', { class: 'pv-frame', 'data-size': 'phone' });
  /** The frame people see, and the one being prepared behind it. */
  let visible = null;
  let coming = null;

  function discard(frame) {
    clearTimeout(frame?.timer);
    frame?.element.remove();
  }

  function reveal(frame) {
    if (coming !== frame) return;
    clearTimeout(frame.timer);
    discard(visible);
    visible = frame;
    coming = null;
    frame.element.removeAttribute('data-waiting');
    frame.element.removeAttribute('tabindex');
    onShown();
  }

  function listen(event) {
    const frame = [coming, visible].find((f) => f && event.source === f.element.contentWindow);
    if (!frame) return; // another window, or a frame that was already replaced
    const { type, message, line } = event.data ?? {};
    if (type === 'warsha:ready' && !frame.sent) {
      frame.sent = true;
      event.source.postMessage({ type: 'warsha:show', html: frame.html }, '*'); // a sandboxed page has no origin to name
      frame.timer = setTimeout(() => {
        onError({ message: 'The app did not finish starting. It may contain an endless loop.', near: '', starting: true });
        reveal(frame);
      }, START_LIMIT_MS);
    } else if (type === 'warsha:shown') reveal(frame);
    else if (type === 'warsha:error' && frame.reports < MAX_REPORTS) {
      frame.reports += 1;
      onError({
        message: String(message ?? '').slice(0, 600),
        near: appLine(frame.html, line),
        starting: frame === coming,
      });
    }
  }
  addEventListener('message', listen);

  return {
    element,

    /** Every app gets a new frame, so nothing is left over from the one before. */
    show(html) {
      if (coming && !coming.sent) {
        coming.html = html; // still loading: it will ask for the newest text
        return;
      }
      discard(coming);
      coming = {
        html,
        sent: false,
        reports: 0,
        timer: 0,
        element: h('iframe', {
          src: 'preview.html',
          title: label,
          // Never add allow-same-origin: it would let the app read the saved key.
          sandbox: 'allow-scripts allow-forms',
          referrerpolicy: 'no-referrer',
          'data-waiting': true,
          tabindex: -1,
        }),
      };
      element.append(coming.element);
    },

    /** @param {'phone'|'wide'} size */
    size(size) {
      element.dataset.size = size === 'phone' ? 'phone' : 'wide';
    },

    clear() {
      discard(coming);
      discard(visible);
      coming = null;
      visible = null;
    },

    destroy() {
      discard(coming);
      discard(visible);
      removeEventListener('message', listen);
    },
  };
}

const WIDE = 1000;

/**
 * The preview with its title, the phone / wide switch and an honest label.
 * `note` is what stands under the frame.
 */
export function previewPane({ title, note, onError, onShown }) {
  const preview = createPreview({ onError, onShown, label: t(title) });
  const buttons = [
    ['phone', { ar: 'هاتف', en: 'Phone' }],
    ['wide', { ar: 'حاسوب', en: 'Computer' }],
  ].map(([size, name]) => {
    const button = h('button', { type: 'button', 'aria-pressed': String(size === 'phone') }, t(name));
    button.addEventListener('click', () => {
      preview.size(size);
      for (const other of buttons) other.setAttribute('aria-pressed', String(other === button));
    });
    return button;
  });
  const element = h(
    'section',
    { class: 'pv', 'aria-labelledby': 'pv-title' },
    h(
      'div',
      { class: 'pv-bar' },
      h('h2', { id: 'pv-title' }, t(title)),
      h('div', { class: 'pv-switch', role: 'group', 'aria-label': t({ ar: 'حجم المعاينة', en: 'Preview size' }) }, buttons),
    ),
    preview.element,
    h('p', { class: 'pv-note' }, h('span', { class: 'w-badge', 'data-state': 'demo' }, t({ ar: 'إجابات تجريبية', en: 'Example answers' })), ' ', t(note)),
  );
  // A computer screen does not fit beside the form, so it is drawn at full width and then made smaller.
  const watcher = new ResizeObserver(([entry]) => {
    const width = entry.contentRect.width;
    if (width) preview.element.style.setProperty('--pv-scale', Math.min(1, width / WIDE).toFixed(4));
  });
  watcher.observe(preview.element);
  return {
    element,
    show: preview.show,
    clear: preview.clear,
    destroy() {
      watcher.disconnect();
      preview.destroy();
    },
  };
}
