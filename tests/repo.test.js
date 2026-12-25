import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkRepo, findPrivate, ignoreRules, localLinks, templateTable, withTable } from '../scripts/check-repo.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('nothing private, no junk, no dead links, and the list of templates is up to date', async () => {
  assert.deepEqual(await checkRepo(), []);
});

// The samples are put together here, so that this file does not look like a leak itself.
const letters = 'Ab8RN6Kq2LmZx9TtWv3YcD5fGh7JkP1sQe4';

test('finds keys, tokens, addresses and home folders', () => {
  const bad = {
    'old key': `AI${'za'}Sy${letters}`,
    'new key': `const key = "A${'Q'}.${letters}"`,
    github: `gh${'p'}_${letters}`,
    openai: `s${'k'}-${letters}`,
    pem: `-----BEGIN ${'PRIVATE'} KEY-----`,
    mail: `write to someone${'@'}mail.com`,
    mac: `see /${'Users'}/someone/Desktop`,
    linux: `see "/${'home'}/someone"`,
    windows: `C:\\${'Users'}\\someone`,
  };
  for (const [name, text] of Object.entries(bad)) {
    assert.equal(findPrivate(`first line\n${text}`).length, 1, name);
    assert.match(findPrivate(`first line\n${text}`)[0], /^line 2/);
    assert.ok(!findPrivate(text)[0].includes(letters), 'the report does not repeat the secret');
  }
});

test('leaves ordinary text alone', () => {
  const fine = [
    'AQ.test-key-that-is-not-real-000',
    `AI${'za'}Sy${'x'.repeat(33)}`,
    'uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1',
    'npx wrangler@4.36.0 and package@latest',
    'a task-list-with-a-very-long-class-name-in-it',
    'go to #/home/start or site/home/page',
    'someone@example.com',
  ];
  for (const text of fine) assert.deepEqual(findPrivate(text), [], text);
});

test('reads links the way GitHub does', () => {
  const text = '[a](docs/a.md#part) [b](https://x.test) [c](#here) `[no](code.md)`\n```\n[no](block.md)\n```\n<img src="b.svg"> [d]( <my%20file.md> "title")\n[ref]: other.md';
  assert.deepEqual(localLinks(text).sort(), ['b.svg', 'docs/a.md', 'my file.md', 'other.md']);
});

test('understands the .gitignore of this project', async () => {
  const ignored = ignoreRules(await readFile(join(root, '.gitignore'), 'utf8'));
  for (const path of ['node_modules', 'dist', '.env', 'deploy/node/.env', 'deploy/node/.env.local', 'packages/create-warsha-app/assets', 'a/b.log']) assert.ok(ignored(path), path);
  for (const path of ['LICENSE', 'site/assets', 'README.md', 'site/js/log.js', 'env']) assert.ok(!ignored(path), path);
});

test('writes the list of templates between its markers', () => {
  const template = { id: 'x', level: 2, name: { ar: 'س', en: 'A | B' }, summary: { ar: 'ص', en: 'Two\nlines' } };
  const table = templateTable([template], 'en');
  assert.match(table, /\| \[A \\\| B\]\(templates\/x\/\) \| Two lines \| Medium \|/);
  const before = 'top\n<!-- templates:start -->\nold\n<!-- templates:end -->\nbottom';
  const after = withTable(before, table);
  assert.ok(after.startsWith('top\n') && after.endsWith('\nbottom') && after.includes(table) && !after.includes('old'));
  assert.equal(withTable(after, table), after, 'writing it twice changes nothing');
  assert.throws(() => withTable('no markers', table));
});

test('every action is pinned to a commit, and no workflow can write to the repository', async () => {
  const folder = join(root, '.github/workflows');
  for (const name of await readdir(folder)) {
    const text = await readFile(join(folder, name), 'utf8');
    for (const [, action] of text.matchAll(/uses:\s*(.+)/g)) assert.match(action, /^[\w./-]+@[0-9a-f]{40} # v\d/, `${name}: ${action}`);
    assert.match(text, /^permissions:\n {2}contents: read$/m, name);
    assert.ok(!/contents: write|write-all|pull_request_target|secrets\./.test(text), name);
  }
});
