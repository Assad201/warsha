/** Every template must keep the promises in SPEC.md. New templates are checked without changing this file. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { bundleApp } from '../packages/warsha-core/src/bundle.js';
import { readTemplates } from '../scripts/build.mjs';

const root = join(import.meta.dirname, '..');
const read = (...path) => readFile(join(root, ...path), 'utf8');
const both = (text, where) => assert.ok(text?.ar?.trim() && text?.en?.trim(), `${where} needs Arabic and English`);
const USES = ['text', 'stream', 'json', 'image', 'voice', 'speech', 'offline', 'game'];

const core = await read('packages/warsha-core/src/warsha.js');
const base = await read('templates/_shared/base.css');
const reference = await read('templates/chat/index.html');

for (const template of await readTemplates()) {
  test(`template ${template.id}`, async () => {
    const [html, js, css] = await Promise.all(['index.html', 'app.js', 'style.css'].map((f) => read('templates', template.id, f)));

    both(template.name, 'name');
    both(template.summary, 'summary');
    assert.match(template.color, /^#[0-9a-f]{6}$/i);
    assert.ok([1, 2, 3].includes(template.level));
    assert.ok(template.uses.length && template.uses.every((u) => USES.includes(u)), 'uses');
    assert.ok([null, 'fasaha', 'library', 'backrooms', 'coach'].includes(template.inspiredBy));
    assert.equal(template.teaches.ar.length, template.teaches.en.length);

    for (const field of template.fields) {
      assert.match(field.id, /^[a-z][a-zA-Z0-9]*$/);
      assert.ok(!['title', 'color', 'lang', 'proxyUrl'].includes(field.id), `${field.id} belongs to the builder`);
      both(field.label, field.id);
      assert.ok(js.includes(`app.${field.id}`), `app.js never uses ${field.id}`);
      if (field.type === 'select') {
        assert.ok(field.options.some((o) => o.value === field.default), `${field.id}: the default is not an option`);
        field.options.forEach((o) => both(o.label, field.id));
      } else if (field.type === 'toggle') assert.equal(typeof field.default, 'boolean');
      else {
        assert.ok(['text', 'textarea'].includes(field.type), field.type);
        both(field.default, field.id);
        assert.ok(field.maxLength >= Math.max(field.default.ar.length, field.default.en.length), `${field.id}: maxLength`);
      }
    }

    const withoutTitle = (text) => text.replace(/<title>.*?<\/title>/, '');
    assert.equal(withoutTitle(html), withoutTitle(reference), 'index.html differs from the reference');
    assert.doesNotMatch(js, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function/);
    assert.match(js, /onDemo/);
    assert.match(js, /keyPanel\(/);
    assert.doesNotMatch(css, /(margin|padding|border)-(left|right)|[^-]\b(left|right)\s*:|text-align:\s*(left|right)/, 'use logical properties');
    assert.doesNotMatch(js + css + html, /AIza[\w-]{30}|https?:\/\/(cdn|fonts|unpkg)/);

    const page = await bundleApp({ core, js, css: [base, css], config: { color: template.color }, title: '</title><b>', lang: 'en' });
    assert.equal(page.match(/<\/script>/g).length, 1);
    assert.match(page, /script-src 'sha256-/);
    assert.ok(page.includes('&lt;/title&gt;'));
  });
}

test('the bundler keeps settings from ending the script', async () => {
  const js = "import { t } from './warsha.js';\nt('x');";
  const page = await bundleApp({ core, js, css: [], config: { facts: '</script><script>alert(1)</script><!--' } });
  assert.equal(page.match(/<\/script>/g).length, 1);
  assert.ok(!page.includes('<!--'));
});

test('the bundler refuses other imports', async () => {
  const good = "import { t } from './warsha.js';\n";
  await assert.rejects(bundleApp({ core, css: [], js: 'console.log(1)' }));
  await assert.rejects(bundleApp({ core, css: [], js: `${good}import x from 'https://example.com/x.js';` }));
  await assert.rejects(bundleApp({ core, css: [], js: `${good}import('./x.js');` }));
  await assert.rejects(bundleApp({ core, css: [], js: "import { nothing } from './warsha.js';" }));
});
