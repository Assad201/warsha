/**
 * Turns a template and the user's settings into one HTML file that works on its own,
 * even when it is opened from a folder without a server.
 */

const IMPORT = /^import\s*\{([^}]*)\}\s*from\s*['"]\.\/warsha\.js['"];?[ \t]*$/m;
const API_ORIGIN = 'https://generativelanguage.googleapis.com';

/**
 * @param {object} parts
 * @param {string} parts.core The text of warsha.js
 * @param {string} parts.js The text of the template's app.js
 * @param {string[]} parts.css Style sheets, in order
 * @param {object} [parts.config] Becomes `window.WARSHA_CONFIG`
 * @param {string} [parts.title]
 * @param {'ar'|'en'} [parts.lang]
 * @returns {Promise<string>}
 */
export async function bundleApp({ core, js, css, config = {}, title = 'Warsha', lang = 'ar' }) {
  const names = IMPORT.exec(js)?.[1];
  if (names === undefined) throw new Error("app.js must import what it needs from './warsha.js'");
  const code = js.replace(IMPORT, '');
  if (/^\s*import\b|\bimport\s*\(/m.test(code)) throw new Error('app.js may import only from ./warsha.js');

  const wanted = names
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
  for (const name of wanted) {
    if (!/^[\w$]+$/.test(name)) throw new Error(`Unsupported import: ${name}`);
    if (!exportedNames(core).includes(name)) throw new Error(`warsha.js has no ${name}`);
  }

  const script = escapeScript(
    [
      `globalThis.WARSHA_CONFIG = ${JSON.stringify({ ...config, lang })};`,
      `const { ${wanted.join(', ')} } = (() => {`,
      core.replace(/^export /gm, ''),
      `return { ${wanted.join(', ')} };`,
      '})();',
      code,
    ].join('\n'),
  );
  const style = css.join('\n').replace(/<\/style/gi, '<\\/style');
  const connect = [API_ORIGIN, originOf(config.proxyUrl)].filter(Boolean).join(' ');
  // Only this exact script may run. Anything else that ends up in the page is dead text.
  const policy = [
    "default-src 'none'",
    `script-src 'sha256-${await sha256(script)}'`,
    "style-src 'unsafe-inline'",
    'img-src data: blob:',
    'media-src data: blob:',
    `connect-src ${connect}`,
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  return `<!doctype html>
<html lang="${lang === 'en' ? 'en' : 'ar'}" dir="${lang === 'en' ? 'ltr' : 'rtl'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<title>${escapeHtml(title)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%2314241f'/%3E%3Cpath d='M8 10h16v5H8zM8 18h10v5H8z' fill='%23ffcb2e'/%3E%3C/svg%3E">
<style>
${style}
</style>
</head>
<body>
<main id="app"></main>
<script type="module">${script}</script>
</body>
</html>
`;
}

export function exportedNames(core) {
  return [...core.matchAll(/^export (?:async )?(?:const|let|class|function\*?)\s+([\w$]+)/gm)].map((m) => m[1]);
}

/** `</script` inside the code would end the tag early. `<!--` can swallow the rest of the page. */
function escapeScript(code) {
  return code.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return '';
  }
}

async function sha256(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}
