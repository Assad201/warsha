/** Uses the built project the way a visitor does. Pages run side by side to stay quick. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { after, before, describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { readTemplates } from '../../scripts/build.mjs';
import { FAKE_KEY, isTooWide, openSite } from './helper.js';

const PHONE = { width: 375, height: 812 };
const ROUTES = ['', 'learn', 'learn/good-request', 'apps', 'apps/library', 'build', 'build/chat', 'studio', 'lab', 'doctor', 'stories', 'nowhere'];
const templates = await readTemplates();

/** Opens an address and collects everything that goes wrong on the page. */
async function visit(site, address) {
  const page = await site.context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto(address.includes(':') ? address : `${site.url}/${address}`);
  await page.locator('h1').first().waitFor();
  return { page, errors };
}

/** A few at a time: enough to be quick, not enough to choke a small CI machine. */
async function each(items, job, atOnce = 4) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: atOnce }, async () => {
      while (queue.length) await job(queue.shift());
    }),
  );
}

for (const lang of ['ar', 'en']) {
  describe(`on a phone, in ${lang}`, () => {
    let site;
    before(async () => {
      site = await openSite({ lang, viewport: PHONE });
    });
    after(() => site?.close());

    test('every page of the site opens cleanly and fits', () =>
      each(ROUTES, async (route) => {
        const { page, errors } = await visit(site, `#/${route}`);
        await page.waitForTimeout(300);
        assert.deepEqual(errors, [], route);
        assert.equal(await isTooWide(page), false, `${route} is too wide`);
        assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
        await page.close();
      }));

    test('every ready app opens cleanly without a key', () =>
      each(templates, async ({ id }) => {
        const { page, errors } = await visit(site, `templates/${id}/`);
        await page.waitForTimeout(300);
        assert.deepEqual(errors, [], id);
        assert.equal(await isTooWide(page), false, `${id} is too wide`);
        await page.close();
      }));

    test('demo mode never uses the network', () => assert.deepEqual(site.outside, []));
  });
}

describe('things that went wrong once', () => {
  let site;
  before(async () => {
    site = await openSite({ lang: 'ar', key: true, viewport: PHONE });
  });
  after(() => site?.close());

  test('lists keep their numbers, and tables are tables', async () => {
    const { page } = await visit(site, '#/doctor');
    const seen = await page.evaluate(async () => {
      const { richText, h } = await import('./warsha.js');
      const box = h('div', {}, richText('1. أ\n   - فرع\n2. ب\n\nشرح\n\n٣. ج\n\n| اسم | سعر |\n|---|---|\n| خبز | 1 |\n\na | b'));
      return { starts: [...box.querySelectorAll('ol')].map((list) => list.start), cells: [...box.querySelectorAll('th, td')].map((cell) => cell.textContent), text: box.textContent };
    });
    assert.deepEqual(seen.starts, [1, 2, 3]);
    assert.deepEqual(seen.cells, ['اسم', 'سعر', 'خبز', '1']);
    assert.ok(seen.text.endsWith('a | b'));
  });

  test('the doctor understands messages without a number', async () => {
    const { page } = await visit(site, '#/doctor');
    const codes = await page.evaluate(async () => {
      const { readPasted } = await import('./js/pages/doctor.js');
      const { ERROR_HELP } = await import('./warsha.js');
      const own = Object.entries(ERROR_HELP).flatMap(([code, help]) => Object.values(help).map((sentence) => [code, readPasted(sentence).code]));
      const google = ['The model is overloaded. Please try again later.', 'models/gemini-1 is not found for API version v1beta', 'Your API key was reported as leaked.', 'Quota exceeded for metric: requests, limit: 500', 'HTTP 429', 'TypeError: Failed to fetch'];
      return { wrong: own.filter(([a, b]) => a !== b), google: google.map((text) => readPasted(text).code) };
    });
    assert.deepEqual(codes.wrong, []);
    assert.deepEqual(codes.google, ['server', 'no_model', 'forbidden', 'quota_minute', 'quota_minute', 'network']);
  });

  test('a lesson opens its own experiment in the lab', async () => {
    const { page } = await visit(site, '#/lab/injection');
    assert.match(await page.locator('.lab-shelf [aria-pressed="true"]').innerText(), /أوامر|خداع|تعليمات|بيانات/);
  });
});

describe('with a key', () => {
  let site;
  before(async () => {
    site = await openSite({ lang: 'en', key: true, gemini: () => ({ text: 'Hello from the fake model' }) });
  });
  after(() => site?.close());

  test('the downloaded app works on its own, and holds no key', async () => {
    const { page, errors } = await visit(site, '#/build/chat');
    await page.getByLabel(/^app name/i).fill('Corner bakery');
    const waiting = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download the app' }).click();
    const download = await waiting;
    const saved = `${await download.path()}.html`;
    await download.saveAs(saved);
    assert.ok(!(await readFile(saved, 'utf8')).includes(FAKE_KEY));
    assert.deepEqual(errors, []);

    const app = await visit(site, pathToFileURL(saved).href);
    assert.equal(await app.page.locator('h1').innerText(), 'Corner bakery');
    assert.deepEqual(app.errors, []);
  });

  test('the chat app sends its rules, and the key only in a header', async () => {
    const { page } = await visit(site, 'templates/chat/');
    await page.locator('#message').fill('When do you open?');
    await page.keyboard.press('Enter');
    await page.getByText('Hello from the fake model').waitFor();
    const { url, headers, body } = site.requests.at(-1);
    assert.equal(headers['x-goog-api-key'], FAKE_KEY);
    assert.ok(!url.includes(FAKE_KEY));
    assert.match(body.systemInstruction.parts[0].text, /<facts>/);
  });

  test('an app in the preview cannot reach the key, the page around it, or the network', async () => {
    const { page } = await visit(site, '#/doctor');
    const seen = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const html = `<!doctype html><body><script>
            const attempt = (name, action) => Promise.resolve().then(action).then(() => name + ': open', () => name + ': closed');
            Promise.all([
              attempt('storage', () => localStorage.getItem('warsha.key')),
              attempt('page', () => parent.document.title),
              attempt('network', () => fetch('https://generativelanguage.googleapis.com/v1beta/models')),
            ]).then((list) => parent.postMessage({ type: 'result', list }, '*'));
          <\/script>`;
          const frame = document.createElement('iframe');
          frame.setAttribute('sandbox', 'allow-scripts allow-forms');
          frame.src = 'preview.html';
          addEventListener('message', (event) => {
            if (event.source !== frame.contentWindow) return;
            if (event.data?.type === 'warsha:ready') frame.contentWindow.postMessage({ type: 'warsha:show', html }, '*');
            if (event.data?.type === 'result') resolve(event.data.list);
          });
          document.body.append(frame);
        }),
    );
    assert.deepEqual(seen, ['storage: closed', 'page: closed', 'network: closed']);
  });
});
