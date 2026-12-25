/**
 * Looks for things that must never be published, and for text that has gone stale.
 *
 *   node scripts/check-repo.mjs         reports problems
 *   node scripts/check-repo.mjs --fix   also rewrites the list of templates in the two README files
 */
import { existsSync } from 'node:fs';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readTemplates } from './build.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://assad201.github.io/warsha/';

/* ---------------------------------------------------------------------- files */

/** Reads .gitignore: names, names with a star, and paths that start at the root. */
export function ignoreRules(text) {
  const rules = text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const fromRoot = line.startsWith('/');
      const body = line.replace(/^\/|\/$/g, '').replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*');
      return { fromRoot, pattern: new RegExp(`^${body}$`) };
    });
  return (path) => rules.some(({ fromRoot, pattern }) => pattern.test(fromRoot ? path : path.split('/').at(-1)));
}

/** Every file that could end up on GitHub, as paths from the root. */
export async function listFiles(folder = root) {
  const ignored = ignoreRules(await readFile(join(folder, '.gitignore'), 'utf8').catch(() => ''));
  const files = [];
  async function walk(inside) {
    for (const entry of await readdir(join(folder, inside), { withFileTypes: true })) {
      const path = inside ? `${inside}/${entry.name}` : entry.name;
      if (entry.name === '.git' || entry.name === 'node_modules' || path === 'dist') continue;
      // On GitHub's machines a file that should be ignored can only be there because someone committed it.
      if (ignored(path) && !process.env.GITHUB_ACTIONS) continue;
      if (entry.isDirectory()) await walk(path);
      else files.push(path);
    }
  }
  await walk('');
  return files.sort();
}

/* --------------------------------------------------------------------- checks */

const SECRETS = [
  ['a Gemini key', /(?<![\w-])AIza[\w-]{30,}/g],
  ['a Gemini key', /(?<![\w-])AQ\.[\w-]{20,}/g],
  ['a GitHub token', /(?<![\w-])(?:gh[pousr]_|github_pat_)\w{20,}/g],
  ['a secret key', /(?<![\w-])sk-[\w-]{20,}/g],
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
];

/** The key used in tests says what it is. A row of the same letter is a drawing of a key. */
const isFakeKey = (text) => /test-key-that-is-not-real/.test(text) || /(.)\1{9,}/.test(text);

/** Domains kept free for examples: nobody receives mail there. */
const EXAMPLE_MAIL = /@(?:[\w-]+\.)*(?:example\.(?:com|org|net)|example|test|invalid)$/i;

/** Returns what must not be in a public file, without repeating the secret itself. */
export function findPrivate(text) {
  const problems = [];
  const lineOf = (index) => text.slice(0, index).split('\n').length;
  for (const [name, pattern] of SECRETS) {
    for (const match of text.matchAll(pattern)) if (!isFakeKey(match[0])) problems.push(`line ${lineOf(match.index)}: looks like ${name}`);
  }
  for (const match of text.matchAll(/[\w.%+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}(?![\w-])/gi)) {
    if (!EXAMPLE_MAIL.test(match[0])) problems.push(`line ${lineOf(match.index)}: an email address`);
  }
  for (const match of text.matchAll(/(?<![\w.#/-])\/(?:Users|home)\/[\w.-]+|[A-Z]:\\Users\\[\w.-]+/g)) {
    problems.push(`line ${lineOf(match.index)}: a path from someone's computer`);
  }
  return problems;
}

const JUNK = /(?:^|\/)(?:\.env(?:\..+)?|\.dev\.vars|\.DS_Store|Thumbs\.db)$|\.(?:min\.js|min\.css|map|log|tgz|zip|pem|key|p12|bak|orig|swp)$/i;
const TEXT = /(?:\.(?:js|mjs|cjs|ts|json|md|css|html|svg|toml|yml|yaml|txt)|(?:^|\/)(?:\.\w+|LICENSE))$/i;
const LARGEST = 600_000;

/** Links in a Markdown file that point to a file or folder in the repository. */
export function localLinks(markdown) {
  const text = markdown.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');
  const found = [
    ...text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g),
    ...text.matchAll(/^\[[^\]]+\]:\s*(\S+)/gm),
    ...text.matchAll(/<(?:a|img)\b[^>]*\b(?:href|src)="([^"]+)"/g),
  ].map((match) => match[1]);
  return found.filter((link) => !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(link)).map((link) => decodeURIComponent(link.split(/[?#]/)[0]));
}

/* ---------------------------------------------------------- the template list */

const START = '<!-- templates:start -->';
const END = '<!-- templates:end -->';
const WORDS = {
  ar: { head: ['التطبيق', 'ماذا يفعل', 'المستوى', 'جرّبه'], levels: ['سهل', 'متوسط', 'متقدم'], open: 'افتحه' },
  en: { head: ['App', 'What it does', 'Level', 'Try it'], levels: ['Easy', 'Medium', 'Advanced'], open: 'Open' },
};
const README = { 'README.md': 'ar', 'README.en.md': 'en' };

export function templateTable(templates, lang) {
  const words = WORDS[lang];
  const cell = (text) => String(text).replace(/\s+/g, ' ').replace(/\|/g, '\\|');
  const row = (cells) => `| ${cells.join(' | ')} |`;
  return [
    row(words.head),
    row(words.head.map(() => '---')),
    ...templates.map(({ id, name, summary, level }) =>
      row([`[${cell(name[lang])}](templates/${id}/)`, cell(summary[lang]), words.levels[level - 1], `[${words.open}](${SITE}templates/${id}/)`]),
    ),
  ].join('\n');
}

/** Puts the table between the two markers. */
export function withTable(readme, table) {
  const [from, to] = [readme.indexOf(START), readme.indexOf(END)];
  if (from < 0 || to < from) throw new Error(`The README needs ${START} and ${END}`);
  return `${readme.slice(0, from + START.length)}\n\n${table}\n\n${readme.slice(to)}`;
}

/* ------------------------------------------------------------------------ all */

/** Returns a list of problems, empty when everything is fine. */
export async function checkRepo({ fix = false } = {}) {
  const problems = [];
  for (const path of await listFiles()) {
    const full = join(root, path);
    if (JUNK.test(path)) problems.push(`${path}: does not belong in the repository`);
    const { size } = await stat(full);
    if (size > LARGEST) problems.push(`${path}: larger than ${LARGEST / 1000} KB`);
    if (!TEXT.test(path) || size > LARGEST) continue;
    const text = await readFile(full, 'utf8');
    problems.push(...findPrivate(text).map((problem) => `${path}: ${problem}`));
    if (!path.endsWith('.md')) continue;
    for (const link of localLinks(text)) {
      const target = join(root, link.startsWith('/') ? '' : dirname(path), link);
      if (relative(root, target).split(sep)[0] === '..' || !existsSync(target)) problems.push(`${path}: the link ${link} leads nowhere`);
    }
  }
  const templates = await readTemplates();
  for (const [name, lang] of Object.entries(README)) {
    const before = await readFile(join(root, name), 'utf8');
    const now = withTable(before, templateTable(templates, lang));
    if (now === before) continue;
    if (fix) await writeFile(join(root, name), now);
    else problems.push(`${name}: the list of templates is out of date. Run: node scripts/check-repo.mjs --fix`);
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = await checkRepo({ fix: process.argv.includes('--fix') });
  console.log(problems.length ? problems.join('\n') : 'Everything is in order.');
  if (problems.length) process.exitCode = 1;
}
