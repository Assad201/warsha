# warsha-core

ملف واحد يكلم النماذج المجانية من Gemini ويعالج ما يتعطل عادة: نموذج مشغول، وحصة منتهية، ورد ناقص، وبيانات بشكل خاطئ. الشرح التالي بالإنجليزية، والدروس العربية في [موقع ورشة](https://assad201.github.io/warsha/#/learn).

One file that talks to the free Gemini models and handles what usually breaks: a busy model, a used-up quota, a reply that stops
half way, data in the wrong shape. No dependencies. It runs in a browser and in Node 20.11 or newer.

It is not on npm yet. Copy [`src/warsha.js`](src/warsha.js) next to your page and import it:

```js
import { createAI, explain } from './warsha.js';
```

## Ask for text

```js
import { createAI, explain } from './warsha.js';

const ai = createAI({
  onDemo: ({ prompt }) => `This is an example answer to: ${prompt}`,
});

try {
  console.log(await ai.text({ system: 'Answer in one sentence.', prompt: 'Why is the sky blue?' }));
} catch (error) {
  console.log(explain(error)); // a sentence for the user, in Arabic or English
}
```

Before there is a key, answers come from `onDemo` and `ai.isDemo` is true. Save the user's key with `keyStore.set(key)`, or show
the ready-made box with `keyPanel(ai)`. In Node, pass it yourself: `createAI({ key: process.env.GEMINI_API_KEY })`.

If a model refuses, the next free one is asked. Each model has its own quota.

## Show the answer while it is written

`onText` always receives all of the text so far, so replace what is on the page and do not add to it.

```js
import { createAI, fill, richText } from './warsha.js';

const ai = createAI({ onDemo: () => 'Once there was **a small fish**.' });
const box = document.querySelector('#answer');
const stop = new AbortController(); // stop.abort() cancels

await ai.text({
  prompt: 'Tell me a short story',
  signal: stop.signal,
  onText: (soFar) => fill(box, richText(soFar)),
});
```

`richText` turns simple Markdown into elements. It never creates HTML from text, so nothing a model writes can run as code.

## Keep a conversation

```js
import { createAI } from './warsha.js';

const ai = createAI({ onDemo: ({ messages }) => `You said: ${messages.at(-1).text}` });

const messages = [
  { role: 'user', text: 'My name is Salma.' },
  { role: 'model', text: 'Hello Salma!' },
  { role: 'user', text: 'What is my name?' },
];
console.log(await ai.text({ messages }));
```

The model remembers nothing by itself. You send the conversation each time.

## Ask for data

```js
import { createAI } from './warsha.js';

const ai = createAI({ onDemo: () => ({ dishes: [{ name: 'Lentil soup', minutes: 30 }] }) });

const { dishes } = await ai.json({
  prompt: 'Two dishes with lentils',
  schema: {
    type: 'object',
    required: ['dishes'],
    properties: {
      dishes: {
        type: 'array',
        minItems: 1,
        items: {
          type: 'object',
          required: ['name', 'minutes'],
          properties: { name: { type: 'string' }, minutes: { type: 'integer', minimum: 1 } },
        },
      },
    },
  },
});
console.log(dishes[0].name);
```

The reply is checked against the schema, and so is your demo answer. If it does not fit, the next model is asked.

## Pictures and sound

```js
import { createAI, imageFromFile, recordVoice } from './warsha.js';

const ai = createAI();

async function describe(file) {
  const picture = await imageFromFile(file); // smaller, and always a JPEG
  return ai.text({ prompt: 'What is in this picture?', files: [picture] });
}

async function transcribe(seconds) {
  const recording = await recordVoice();
  await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
  const sound = await recording.stop(); // always a WAV, whatever the browser recorded
  return ai.text({ prompt: 'Write down what is said.', files: [sound] });
}

async function readAloud(text) {
  const sound = await ai.speak({ text }); // null in demo mode
  if (sound) await new Audio(URL.createObjectURL(sound)).play();
}
```

`speakWithDevice(text)` uses the voice of the device instead. It is free and needs no key.

## Errors

Everything throws a `WarshaError`. `explain(error)` gives a sentence for the user, `error.detail` is for you, and `error.retryIn`
is the number of seconds to wait when Google says so. `error.code` is one of:

| Code | Meaning |
| --- | --- |
| `no_key`, `bad_key`, `forbidden`, `region` | The key or the account |
| `quota_minute`, `quota_day` | A limit of the free tier |
| `no_model`, `server`, `timeout`, `network` | The service or the connection |
| `blocked`, `cut_short`, `looped`, `empty`, `bad_json` | The reply |
| `too_large`, `bad_request`, `bad_file`, `no_mic` | What was sent |
| `cancelled`, `unknown` | The user stopped it, or something else |

## Keep your key on a server

`createAI({ proxyUrl: 'https://your-server.example' })` sends requests to your server and no key from the browser. Two small servers are in
[`deploy/`](https://github.com/Assad201/warsha/tree/main/deploy).

## Other parts

| | |
| --- | --- |
| `t`, `setLang`, `getLang` | Text in two languages, and the page direction |
| `h`, `fill`, `safeUrl` | Build a page without HTML strings |
| `store`, `keyStore` | Storage that never throws |
| `appConfig`, `readableOn` | The settings and colour of an app |
| `ai.checkKey`, `ai.listModels` | Test a key without using quota for an answer |
| `wavFromPcm`, `voiceToWav`, `resample`, `pcmFromFloat`, `base64ToBytes`, `bytesToBase64` | Sound data |
| `parseJson`, `checkShape`, `looksLooped`, `readEvents`, `classifyError` | The checks used inside, if you want them |

Every function has types in [`warsha.d.ts`](warsha.d.ts). `warsha-core/bundle` exports `bundleApp`, which packs an app into one HTML file.

## Before you publish an app

On the free tier Google uses prompts and answers to improve its products, and people may review them. Users must be 18 or older, and an app
may not be aimed at or likely to be used by anyone younger, or give medical advice. The API is meant for professional or business building,
not for consumer use. Offering an app to users in the EEA, Switzerland or the UK requires the paid tier. Never put your own key in a public page.

This project is not affiliated with Google. MIT licence.
