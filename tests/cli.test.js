import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { copyAssets } from '../packages/create-warsha-app/scripts/assets.mjs';
import { configFile, findSources, isGoodName, listTemplates, pageFor, settingsFor } from '../packages/create-warsha-app/src/create.js';
import * as core from '../packages/warsha-core/src/warsha.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bin = join(root, 'packages/create-warsha-app/bin/create-warsha-app.js');
const work = await mkdtemp(join(tmpdir(), 'warsha-cli-'));
after(() => rm(work, { recursive: true, force: true }));

/** Runs the real command. `answers` are typed into it. */
function run(args, { cwd = work, answers = '', command = bin } = {}) {
  return new Promise((resolve) => {
    const child = execFile(process.execPath, [command, ...args], { cwd }, (error, stdout, stderr) => {
      resolve({ code: error?.code ?? 0, out: stdout, err: stderr });
    });
    child.stdin.end(answers);
  });
}

const read = (...path) => readFile(join(work, ...path), 'utf8');

/** Runs config.js the way a browser would, and returns the settings. */
async function settingsIn(...path) {
  const scope = {};
  new Function('globalThis', await read(...path))(scope);
  return scope.WARSHA_CONFIG;
}

test('makes an app that the page can load under its own security policy', async () => {
  const title = `My "café" </title><script>x</script> $& \u2028 bot`;
  const { code, err } = await run(['one', '--template', 'chat', '--lang', 'en', '--title', title]);
  assert.equal(code, 0, err);
  assert.deepEqual((await readdir(join(work, 'one'))).sort(), [
    'README.md',
    'app.js',
    'base.css',
    'config.js',
    'index.html',
    'server.mjs',
    'style.css',
    'warsha.js',
  ]);
  const page = await read('one/index.html');
  assert.match(page, /<html lang="en" dir="ltr">/);
  assert.match(page, /script-src 'self'/);
  assert.ok(page.indexOf('src="./config.js"') < page.indexOf('src="./app.js"'), 'settings load first');
  assert.ok(!/<script(?![^>]*\bsrc=)/.test(page), 'no script is written inside the page');
  assert.ok(page.includes('&lt;/title&gt;&lt;script&gt;x&lt;/script&gt; $&amp;'));

  const settings = await settingsIn('one/config.js');
  assert.equal(settings.title, 'My "café" </title><script>x</script> $& bot');
  assert.equal(settings.lang, 'en');
  assert.match(settings.persona, /café/);
  assert.equal(await read('one/warsha.js'), await readFile(join(root, 'packages/warsha-core/src/warsha.js'), 'utf8'));
});

test('every template can be made in both languages', async () => {
  for (const template of await listTemplates()) {
    for (const lang of ['ar', 'en']) {
      const name = `${template.id}-${lang}`;
      const { code, out, err } = await run([name, '-t', template.id, '-l', lang]);
      assert.equal(code, 0, out + err);
      const settings = await settingsIn(name, 'config.js');
      assert.equal(settings.title, template.name[lang]);
      for (const field of template.fields) assert.ok(field.id in settings, `${template.id} has ${field.id}`);
      assert.match(await read(name, 'index.html'), lang === 'ar' ? /lang="ar" dir="rtl"/ : /lang="en" dir="ltr"/);
    }
  }
});

test('--single writes one complete file and never replaces one', async () => {
  const first = await run(['solo', '--single', '--lang', 'ar', '--title', 'مساعدي']);
  assert.equal(first.code, 0, first.err);
  const html = await read('solo.html');
  assert.match(html, /<title>مساعدي<\/title>/);
  assert.ok(!/<script[^>]+src=|<link(?![^>]*href="data:)/.test(html), 'nothing is loaded from outside');
  await writeFile(join(work, 'solo.html'), 'mine');
  assert.equal((await run(['solo', '--single'])).code, 1);
  assert.equal(await read('solo.html'), 'mine');
});

test('never writes into a folder that has files, a link, or a file', async () => {
  await mkdir(join(work, 'full'));
  await writeFile(join(work, 'full/mine.txt'), 'mine');
  await writeFile(join(work, 'plain'), 'mine');
  await mkdir(join(work, 'elsewhere'));
  await symlink(join(work, 'elsewhere'), join(work, 'link'));
  for (const name of ['full', 'plain', 'link']) assert.equal((await run([name])).code, 1, name);
  assert.deepEqual(await readdir(join(work, 'full')), ['mine.txt']);
  assert.deepEqual(await readdir(join(work, 'elsewhere')), []);
  await mkdir(join(work, 'empty'));
  assert.equal((await run(['empty'])).code, 0, 'an empty folder is fine');
});

test('refuses names that would leave the folder or break on another system', async () => {
  for (const name of ['../up', 'a/b', 'a\\b', '/tmp/x', '.', '..', '.hidden', '-x', '', 'a b', 'con', 'NUL.txt', 'end.', 'x'.repeat(65), 'a\0b']) {
    assert.equal(isGoodName(name), false, JSON.stringify(name));
  }
  for (const name of ['my-app', 'تطبيقي', 'app_2.0', 'x']) assert.equal(isGoodName(name), true, name);
  assert.equal((await run(['../up'])).code, 1);
  assert.equal((await run(['ok', '--template', '../chat'])).code, 1);
  assert.equal((await run(['ok', '--lang', 'fr'])).code, 1);
  assert.equal((await run(['ok', '--nonsense'])).code, 1);
  assert.equal((await run(['ok', 'two'])).code, 1);
  assert.ok(!(await readdir(work)).includes('ok'));
});

test('asks friendly questions when it is run without arguments', async () => {
  // Arabic, first template, own title, folder, a bad name, a taken name, then a good one.
  const { code, out, err } = await run([], { answers: '١\n1\nمساعد المحل\n\nbad name\nfull2\nasked\n', cwd: await taken() });
  assert.equal(code, 0, err);
  assert.match(out, /أي تطبيق تريد/);
  assert.match(out, /هذا الاسم لا يصلح/);
  assert.match(out, /المجلد موجود/);
  assert.equal((await settingsIn('questions/asked/config.js')).title, 'مساعد المحل');
});

async function taken() {
  await mkdir(join(work, 'questions/full2'), { recursive: true });
  await writeFile(join(work, 'questions/full2/x'), '');
  return join(work, 'questions');
}

test('stopping half way leaves nothing behind', async () => {
  await mkdir(join(work, 'stopped'));
  const { code, out } = await run([], { answers: '2\n', cwd: join(work, 'stopped') });
  assert.equal(code, 1);
  assert.match(out, /No files were made/);
  assert.deepEqual(await readdir(join(work, 'stopped')), []);
});

test('lists templates, and shows help and the version', async () => {
  const { out } = await run(['--list', '--lang', 'en']);
  for (const { id, name } of await listTemplates()) assert.ok(out.includes(id) && out.includes(name.en));
  assert.match((await run(['--help'])).out, /--template/);
  assert.equal((await run(['--version'])).out.trim(), core.VERSION);
});

test('works from the published package, far from the repository', async () => {
  const home = join(work, 'node_modules/create-warsha-app');
  const source = join(root, 'packages/create-warsha-app');
  const { files } = JSON.parse(await readFile(join(source, 'package.json'), 'utf8'));
  await mkdir(home, { recursive: true });
  for (const name of ['package.json', ...files.filter((name) => name !== 'assets')]) await cp(join(source, name), join(home, name), { recursive: true });
  await copyAssets(home);
  assert.equal(findSources(home).templates, join(home, 'assets/templates'));
  const command = join(home, 'bin/create-warsha-app.js');
  assert.equal((await run(['far'], { command })).code, 0);
  assert.equal((await run(['far', '--single'], { command })).code, 0);
  assert.equal(await read('far/base.css'), await readFile(join(root, 'templates/_shared/base.css'), 'utf8'));
});

test('the small server shows the app and nothing outside its folder', async () => {
  await run(['served']);
  const child = spawn(process.execPath, ['server.mjs'], { cwd: join(work, 'served'), env: { ...process.env, PORT: '0' } });
  try {
    const url = await new Promise((resolve) => child.stdout.once('data', (data) => resolve(String(data).trim().replace('localhost', '127.0.0.1'))));
    const home = await fetch(url);
    assert.match(home.headers.get('content-type'), /text\/html/);
    assert.match(await home.text(), /config\.js/);
    assert.match((await fetch(`${url}/config.js`)).headers.get('content-type'), /javascript/);
    for (const path of ['/..%2fsolo.html', '/%2e%2e/solo.html', '/README.md', '/missing.js']) assert.equal((await fetch(url + path)).status, 404, path);
  } finally {
    child.kill();
  }
});

test('labels cannot break out of the comments in config.js', () => {
  const field = { id: 'x', label: 'a\nalert(1)\u2028alert(2)', default: true };
  const template = { name: { ar: 'ا', en: 'a' }, color: '#000000', fields: [field] };
  const text = configFile(template, settingsFor(template, { lang: 'en' }), 'en');
  assert.match(text, /\/\/ a alert\(1\) alert\(2\)\n/);
  assert.throws(() => pageFor('<html></html>', { lang: 'ar', title: 'x' }));
});

test('the types describe exactly what warsha.js exports', async () => {
  const types = await readFile(join(root, 'packages/warsha-core/warsha.d.ts'), 'utf8');
  const typed = [...types.matchAll(/^export declare (?:const|function|class) ([\w$]+)/gm)].map((match) => match[1]);
  assert.deepEqual([...new Set(typed)].sort(), Object.keys(core).sort());
  const codes = [.../type ErrorCode =([^;]+);/.exec(types)[1].matchAll(/'(\w+)'/g)].map((match) => match[1]);
  assert.deepEqual(codes.sort(), Object.keys(core.ERROR_HELP).sort());
  const members = /interface AI \{([\s\S]*?)\n\}/.exec(types)[1].matchAll(/^ {2}(?:readonly )?(\w+)[<(:]/gm);
  assert.deepEqual([...members].map((match) => match[1]).sort(), Object.keys(core.createAI()).sort());
});

test('package files name real files and agree on the version', async () => {
  for (const name of ['warsha-core', 'create-warsha-app']) {
    const folder = join(root, 'packages', name);
    const info = JSON.parse(await readFile(join(folder, 'package.json'), 'utf8'));
    assert.equal(info.version, core.VERSION);
    assert.equal(info.dependencies, undefined);
    const exported = Object.values(info.exports ?? {}).flatMap((entry) => (typeof entry === 'string' ? entry : Object.values(entry)));
    const targets = [info.main, info.types, ...Object.values(info.bin ?? {}), ...exported].filter(Boolean);
    for (const target of targets) assert.ok(await readFile(join(folder, target)), target);
  }
});
