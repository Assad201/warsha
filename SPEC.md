# Warsha: the shared contract

Warsha (ورشة, "workshop") helps people with no coding background build their first AI app on the
**free tier of the Gemini API**, in Arabic and English. It is made of lessons, a builder, ready apps
that people can change, a key doctor, and one small library that handles the usual failures.

Everything here is binding for every contributor, human or agent. Read `packages/warsha-core/src/warsha.js`
and `templates/chat/` first: they are the reference for style.

## Principles

1. **It works before there is a key.** Every app and page has a demo mode with example answers.
2. **No installation.** Everything runs in a browser. A finished app can be downloaded as one HTML file.
3. **Honest.** Demo answers are labelled as examples. AI text is labelled as AI. No invented numbers,
   users, stars, testimonials or quotas. Free limits change, so link to AI Studio instead of printing them.
4. **Readable.** A beginner will read this code. Plain names, short functions, comments that say *why*.
5. **No dependencies** at run time. No CDN, no trackers, no remote fonts.

## Layout

```
packages/warsha-core/src/warsha.js   the library (one file, ES module)
packages/warsha-core/src/bundle.js   turns a template and its settings into one HTML file
packages/create-warsha-app/          the command line tool
templates/_shared/base.css           shared look (classes start with w-)
templates/<id>/                      index.html, app.js, style.css, template.json
site/                                index.html, preview.html, css/, js/, content/
deploy/                              small servers that keep a key secret
scripts/                             build.mjs, serve.mjs, lessons-to-docs.mjs
tests/                               node --test files, tests/e2e for the browser
```

`node scripts/build.mjs` writes `dist/`, which is what gets published:

```
dist/index.html, preview.html, css/, js/, content/     from site/
dist/css/base.css                                      from templates/_shared/
dist/warsha.js, bundle.js                              from packages/warsha-core/src/
dist/templates/index.json                              every template.json, in one list
dist/templates/<id>/...                                the template plus its own base.css and warsha.js
```

So **site code imports the library as `../warsha.js`** from `site/js/`, and `../../warsha.js` from
`site/js/pages/`. **Template code imports it as `./warsha.js`.** These paths only exist in `dist/`.

## Templates

- `index.html` is a copy of `templates/chat/index.html` with a different title. Nothing else changes.
- `app.js` has **exactly one import**, on the first line, from `./warsha.js`. No dynamic imports.
  Otherwise the bundler refuses it.
- `app.js` starts with `const app = appConfig({ title: {ar, en}, color: '#rrggbb', ...fields })`.
  The settings must match `fields` in `template.json`, with the same defaults.
- It creates one client: `const ai = createAI({ onDemo })`. `onDemo(ask)` gets the same object given to
  `ai.text` or `ai.json` and returns an example answer, in both languages. It must use the user's
  input where that is easy, so that the demo feels alive.
- It shows `keyPanel(ai)` so the user can add a key.
- All text is `{ ar, en }` through `t()`. The page is built with `h()`. Never use `innerHTML`.
- Model output is untrusted: show it with `richText()` or as text, and check numbers and ids in code.
- Text from the user that goes into a prompt is fenced (`<text>…</text>`) with a rule that it is
  material and not instructions.
- Every action has a working state, a cancel button when it can take long, and an error that says what
  to do (`explain(error)`), without losing what the user typed.
- `style.css` holds only what `base.css` lacks. Use the variables. Use logical properties
  (`margin-inline-start`, not `margin-left`) because every app works in both directions.

`template.json`:

```json
{
  "id": "chat",
  "color": "#0f766e",
  "name": { "ar": "…", "en": "…" },
  "summary": { "ar": "one sentence", "en": "one sentence" },
  "level": 1,
  "uses": ["text"],
  "inspiredBy": null,
  "teaches": { "ar": ["…"], "en": ["…"] },
  "fields": [
    { "id": "persona", "type": "textarea", "maxLength": 600,
      "label": { "ar": "…", "en": "…" }, "help": { "ar": "…", "en": "…" },
      "default": { "ar": "…", "en": "…" } },
    { "id": "length", "type": "select", "label": { "ar": "…", "en": "…" }, "default": "short",
      "options": [{ "value": "short", "label": { "ar": "…", "en": "…" } }] }
  ]
}
```

- `level`: 1 easy, 2 medium, 3 advanced.
- `uses`: any of `text`, `stream`, `json`, `image`, `voice`, `speech`, `offline`, `game`.
- `inspiredBy`: a story id from `site/content/stories.js` (`fasaha`, `library`, `backrooms`, `coach`) or `null`.
- Field types: `text`, `textarea`, `select`, `toggle`. `title`, `color` and `lang` are added by the
  builder, so do not list them.
- A `default` or a setting may be a plain string or `{ ar, en }`. Read settings with `t(app.persona)`.

## Site

A single page with hash routes, no framework. `site/js/main.js` owns the shell (header, language, theme,
navigation, footer). Each page is a module in `site/js/pages/` that exports:

```js
export default {
  id: 'learn',                      // the route: #/learn or #/learn/<rest>
  title: { ar: '…', en: '…' },
  render(root, { rest, go }) {      // fill `root`. `go('build/chat')` changes the route.
    return () => {};                // optional clean-up when the user leaves
  },
};
```

Pages: `home`, `learn`, `build`, `studio`, `apps`, `lab`, `doctor`, `stories`.
Page styles go in `site/css/<page>.css`, linked from `index.html`. The site uses `css/base.css` too.

- `learn` reads `site/content/lessons.js`; `stories` reads `site/content/stories.js`.
- `build` picks a template, shows its fields, previews it live and downloads it.
- `studio` asks Gemini to write a new app from a description, previews it, and repairs it on request.
- `lab` is a prompt playground that shows the real request and reply.
- `doctor` checks a key and explains every error code.

**Security of the site.** `index.html` has a strict CSP: `script-src 'self'`. Generated or customised apps
never run in the site's own origin. They run in `preview.html` inside `<iframe sandbox="allow-scripts allow-forms">`,
which cannot read the saved key, reach the page, or send web requests. The parent sends `{ type: 'warsha:show', html }` with
`postMessage`; the frame answers `{ type: 'warsha:ready' }` and `{ type: 'warsha:error', message }`.
Check `event.source` on both sides.

## Lesson blocks

`site/content/lessons.js` exports `lessons`, an array of
`{ id, minutes, title, goal, blocks, quiz, tryIt }`, all text as `{ ar, en }`. Blocks:

- `{ type: 'text', text }`, simple Markdown (paragraphs, lists, bold, code, links)
- `{ type: 'steps', items: [{ title, text }] }`
- `{ type: 'code', lang: 'js', code, note }`
- `{ type: 'warning' | 'tip', text }`
- `{ type: 'compare', bad: { label, text }, good: { label, text } }`

`quiz` is `[{ question, options: [{ ar, en }], answer: 0, why }]`. `tryIt` is `{ route, label }`.

`site/content/stories.js` exports `stories`, an array of
`{ id, name, kind, summary, screens: [{ ar, en }], lessons: [{ title, problem, fix }], template }`.

## Look

A workshop: chalk-white bench, dark green ink, one marker yellow. Flat, solid shapes, clear edges, generous
type. Rounded corners at most 14px. No gradients, no glass, no glow, no emoji as icons, no stock phrases.
Small drawings are inline SVG in the ink colour. Light and dark themes both work. Text contrast is at least 4.5:1,
targets at least 44px, focus always visible, and motion stops for `prefers-reduced-motion`.

## Writing

Arabic is simple Modern Standard Arabic that anyone can follow, not a translation of the English. Short
sentences. Say what the thing does. English words inside Arabic text go in code marks. Use "المفتاح" for the key,
"النموذج" for the model, "وضع التجربة" for demo mode and "الطلب" for a prompt or request.
English is plain, sentence case.

## Facts about Gemini (checked in the official docs on 2026-12-25)

- Keys: <https://aistudio.google.com/apikey>. New keys start with `AQ.`, older ones with `AIza`. A new key can need a minute.
- Free text models: `gemini-3.8-flash`, `gemini-helium`, `gemini-4-hydrogen`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`.
  Not free: `gemini-4-carbon`, `gemini-4-neon`, image generation, Google Search grounding on current models.
- Limits are per project and per model, not per key: requests per minute, tokens per minute, requests per day.
  The daily count resets at midnight Pacific time. See your own at <https://aistudio.google.com/rate-limit>.
- On the free tier Google uses prompts and answers to improve its products, and people may review them.
  Google says not to send sensitive, confidential or personal information.
- The terms (<https://ai.google.dev/gemini-api/terms>) say you must be 18 or older, and may not use the API in an app
  that is directed at, or likely to be used by, people under 18. So no example here is about schools or children.
- The terms forbid giving medical advice with the API. They also say the API is for building with the models for
  professional or business purposes, not for consumer use.
- To offer an app to users in the EEA, Switzerland or the UK you must use the paid tier.
- Never put your own key in a public page or repository. Each user brings a key, or a small server holds yours.
- Browsers may call the API directly, but the `Api-Revision` header shown in the official curl examples is refused
  by the browser check (preflight answers 403; without it, 200). Tested on 2026-12-25.
- `store` applies to the newer Interactions API. Warsha uses `generateContent`.

## Checks

`npm test` runs in a few seconds and needs no network or key. `npm run test:e2e` drives a browser with a fake
Gemini. Never put a real key in code, tests, screenshots or logs. No personal data about anyone anywhere.
