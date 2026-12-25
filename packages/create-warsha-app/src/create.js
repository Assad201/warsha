/** Makes the files of a new app. Nothing here talks to the user; that is the job of cli.js. */
import { existsSync } from 'node:fs';
import { copyFile, lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { appReadme, configHeading } from './texts.js';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');

/** A mistake the user can fix. `code` picks the sentence in texts.js. */
export class CreateError extends Error {
  constructor(code, value = '') {
    super(`${code}: ${value}`);
    this.code = code;
    this.value = value;
  }
}

/** Inside the repository the real files are used. The published package carries its own copy. */
export function findSources(base = here) {
  const root = join(base, '../..');
  const repo = { templates: join(root, 'templates'), core: join(root, 'packages/warsha-core/src') };
  if (existsSync(join(repo.templates, '_shared/base.css')) && existsSync(join(repo.core, 'warsha.js'))) return repo;
  return { templates: join(base, 'assets/templates'), core: join(base, 'assets/core') };
}

export async function listTemplates(sources = findSources()) {
  const folders = (await readdir(sources.templates, { withFileTypes: true })).filter(
    (entry) => entry.isDirectory() && !entry.name.startsWith('_') && existsSync(join(sources.templates, entry.name, 'template.json')),
  );
  const list = await Promise.all(
    folders.map(async ({ name }) => ({
      ...JSON.parse(await readFile(join(sources.templates, name, 'template.json'), 'utf8')),
      folder: join(sources.templates, name),
    })),
  );
  return list.sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
}

/** Windows does not allow these names, whatever the ending. */
const RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)(\..*)?$/i;

/** The name becomes a folder, so it may hold letters of any language, digits, dots, dashes and underscores. */
export function isGoodName(name) {
  return /^[\p{L}\p{N}][\p{L}\p{M}\p{N}._-]{0,63}$/u.test(name) && !name.endsWith('.') && !RESERVED.test(name);
}

const oneLine = (text) => String(text).replace(/[\s\p{Cc}]+/gu, ' ').trim();
const pick = (text, lang) => (text !== null && typeof text === 'object' ? (text[lang] ?? text.ar ?? text.en ?? '') : text);

/** The settings of the new app: what the user chose, and the default of every field in the chosen language. */
export function settingsFor(template, { lang, title }) {
  const settings = { title: oneLine(title || pick(template.name, lang)).slice(0, 80), color: template.color };
  for (const field of template.fields) settings[field.id] = pick(field.default, lang);
  return settings;
}

/** `config.js` is an ordinary script file, because the page's security policy refuses scripts written inside the page. */
export function configFile(template, settings, lang) {
  const labels = Object.fromEntries(template.fields.map((field) => [field.id, oneLine(pick(field.label, lang))]));
  const lines = Object.entries({ lang, ...settings }).map(
    ([name, value]) => `${labels[name] ? `\n  // ${labels[name]}\n` : ''}  ${/^[a-z]\w*$/i.test(name) ? name : JSON.stringify(name)}: ${JSON.stringify(value)},`,
  );
  return `// ${configHeading[lang]}\nglobalThis.WARSHA_CONFIG = {\n${lines.join('\n')}\n};\n`;
}

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The template's page with the chosen language and title, and with config.js loaded before the app. */
export function pageFor(html, { lang, title }) {
  const swap = (text, pattern, value) => {
    if (!pattern.test(text)) throw new Error(`index.html has no ${pattern}`);
    return text.replace(pattern, () => value);
  };
  let page = swap(html, /<html[^>]*>/, `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`);
  page = swap(page, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  return swap(page, /<script type="module"/, '<script src="./config.js"></script>\n<script type="module"');
}

async function kindOf(path) {
  try {
    const found = await lstat(path);
    if (!found.isDirectory()) return 'file';
    return (await readdir(path)).length ? 'full' : 'empty';
  } catch (error) {
    if (error.code === 'ENOENT') return 'nothing';
    throw error;
  }
}

/**
 * Writes the app and returns where it is.
 *
 * @param {{name: string, templateId: string, lang: 'ar'|'en', title?: string, single?: boolean, cwd?: string}} wish
 */
export async function createApp({ name, templateId, lang, title = '', single = false, cwd = process.cwd() }, sources = findSources()) {
  if (!isGoodName(name)) throw new CreateError('bad_name', name);
  const template = (await listTemplates(sources)).find((one) => one.id === templateId);
  if (!template) throw new CreateError('no_template', templateId);
  const settings = settingsFor(template, { lang, title });
  const read = (path) => readFile(path, 'utf8');
  const css = join(sources.templates, '_shared/base.css');
  const core = join(sources.core, 'warsha.js');

  if (single) {
    const path = join(cwd, `${name}.html`);
    const { bundleApp } = await import(pathToFileURL(join(sources.core, 'bundle.js')).href);
    const html = await bundleApp({
      core: await read(core),
      js: await read(join(template.folder, 'app.js')),
      css: [await read(css), await read(join(template.folder, 'style.css'))],
      config: settings,
      title: settings.title,
      lang,
    });
    // The flag `wx` refuses to replace a file that is already there.
    await writeFile(path, html, { flag: 'wx' }).catch((error) => {
      throw error.code === 'EEXIST' ? new CreateError('exists', `${name}.html`) : error;
    });
    return { path, files: [`${name}.html`], title: settings.title };
  }

  const path = join(cwd, name);
  const kind = await kindOf(path);
  if (kind === 'file') throw new CreateError('exists', name);
  if (kind === 'full') throw new CreateError('not_empty', name);
  const page = pageFor(await read(join(template.folder, 'index.html')), { lang, title: settings.title });
  await mkdir(path, { recursive: true });

  const own = (await readdir(template.folder, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.') && !['index.html', 'template.json'].includes(entry.name))
    .map((entry) => entry.name);
  await Promise.all(own.map((file) => copyFile(join(template.folder, file), join(path, file))));
  await copyFile(css, join(path, 'base.css'));
  await copyFile(core, join(path, 'warsha.js'));
  await copyFile(join(here, 'src/server.mjs'), join(path, 'server.mjs'));
  await writeFile(join(path, 'index.html'), page);
  await writeFile(join(path, 'config.js'), configFile(template, settings, lang));
  await writeFile(join(path, 'README.md'), appReadme({ lang, name, title: settings.title }));
  return { path, files: (await readdir(path)).sort(), title: settings.title };
}
