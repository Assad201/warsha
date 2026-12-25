/** Opens the built project in a real browser, with a fake Gemini so that no key or quota is needed. */
import { mkdtemp, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from '../../scripts/build.mjs';
import { serve } from '../../scripts/serve.mjs';

/** Finds Playwright in the project, or a global copy when NODE_PATH points to one. */
const { chromium } = createRequire(import.meta.url)('playwright');

export const FAKE_KEY = 'AQ.test-key-that-is-not-real-000';

/**
 * @param {object} [options]
 * @param {'ar'|'en'} [options.lang]
 * @param {{width: number, height: number}} [options.viewport]
 * @param {boolean} [options.key] Save a fake key first, so that pages leave demo mode.
 * @param {boolean} [options.dark]
 * @param {(body: object, url: string) => ({status?: number, text?: string, json?: object})} [options.gemini]
 */
export async function openSite({ lang = 'ar', viewport = { width: 1280, height: 860 }, key = false, gemini, dark = false } = {}) {
  const folder = await mkdtemp(join(tmpdir(), 'warsha-'));
  await build(folder);
  const { server, url } = await serve(folder);
  // CI installs Playwright's own browser. On a personal computer the installed Chrome is enough.
  const browser = await chromium.launch(process.env.CI ? {} : { channel: 'chrome' });
  const context = await browser.newContext({ viewport, colorScheme: dark ? 'dark' : 'light', acceptDownloads: true });
  const saved = { 'warsha.lang': lang, ...(key ? { 'warsha.key': FAKE_KEY } : {}) };
  await context.addInitScript((items) => {
    try {
      // Only on the first visit, so that a page can change these and reload.
      for (const [name, value] of Object.entries(items)) if (localStorage.getItem(name) === null) localStorage.setItem(name, JSON.stringify(value));
    } catch {
      /* the sandboxed preview has no storage */
    }
  }, saved);

  /** Requests to anywhere but this computer. Only Gemini is expected here, and only with a key. */
  const outside = [];
  const requests = [];
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, async (route) => {
    const request = route.request();
    outside.push(request.url());
    if (!request.url().startsWith('https://generativelanguage.googleapis.com/')) return route.abort();
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 200, headers });
    const body = request.postDataJSON() ?? {};
    requests.push({ url: request.url(), body, headers: request.headers() });
    const { status = 200, text = 'ok', json } = gemini?.(body, request.url()) ?? {};
    const reply = json ?? { candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP' }] };
    const streaming = status === 200 && request.url().includes('alt=sse');
    return route.fulfill({
      status,
      headers: { ...headers, 'content-type': streaming ? 'text/event-stream' : 'application/json' },
      body: streaming ? `data: ${JSON.stringify(reply)}\n\n` : JSON.stringify(reply),
    });
  });

  const page = await context.newPage();
  /** Anything a developer would see in red. A clean run leaves this empty. */
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) errors.push(message.text());
  });

  return {
    url,
    page,
    context,
    errors,
    outside,
    requests,
    async close() {
      await browser.close();
      server.closeAllConnections();
      server.close();
      await rm(folder, { recursive: true, force: true });
    },
  };
}

/** True when the page scrolls sideways, which on a phone means something is too wide. */
export const isTooWide = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
