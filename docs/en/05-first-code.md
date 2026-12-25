<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 5. Your first lines of code

**Goal:** Read a complete app of about thirty lines and understand what each part does.

**Code** is a set of instructions that a computer follows one after another, like the steps of a recipe. The language here is JavaScript, which every browser understands.

You do not have to memorise anything today. Read it like a recipe you have never cooked: what goes in, and what happens first?

```js
import { createAI } from './warsha.js';

const ai = createAI({ onDemo: () => 'مرسى، ركن، فنجان' });

const answer = await ai.text({ prompt: 'اقترح ثلاثة أسماء لمقهى صغير' });

console.log(answer);
```

Four steps: fetch the tool, set up the assistant, ask, show the answer. The Arabic request means “suggest three names for a small café”.

1. **Fetch the tool**<br>`import` takes `createAI` from the file `warsha.js`. That file is a **library**: code written once so that you can use it in every app.
2. **Set up the assistant**<br>`const` gives something a name so you can use it later. `onDemo` is the answer shown in demo mode, before there is a key.
3. **Ask and wait**<br>`ai.text` sends the request. `await` means: wait for the answer before going on, because it takes a few seconds.
4. **Show the answer**<br>`console.log` writes to the browser’s developer panel. People who use your app never see it, so the next example puts the answer on the page.

```js
import { createAI, explain, fill, h, keyPanel, richText, t } from './warsha.js';

const ai = createAI({
  onDemo: ({ prompt }) => t({
    ar: `هذا رد تجريبي على: ${prompt}`,
    en: `This is an example reply to: ${prompt}`,
  }),
});

const question = h('textarea', { class: 'w-input', rows: 3, 'aria-label': t({ ar: 'سؤالك', en: 'Your question' }) });
const answer = h('div', { role: 'status' });

async function ask() {
  const text = question.value.trim();
  if (!text) return;
  fill(answer, t({ ar: 'لحظة…', en: 'One moment…' }));
  try {
    const reply = await ai.text({ prompt: text });
    fill(answer, richText(reply));
  } catch (error) {
    fill(answer, explain(error));
  }
}

const button = h('button', { class: 'w-btn', onclick: ask }, t({ ar: 'اسأل', en: 'Ask' }));

fill(document.querySelector('#app'), question, button, answer, keyPanel(ai));
```

This is a whole app: a box for the question, a button, a place for the answer, and a panel for the key.

**The new words**

- `h` makes a piece of the page: a box, a button, a paragraph.
- `fill` empties a piece and puts something new inside.
- `t` picks the Arabic or the English text, depending on the app’s language.
- `richText` turns the marks a model writes, such as two stars around a word, into bold text and lists.
- `try` and `catch` mean: try this, and if it goes wrong, do that.
- `explain` turns an error into a sentence people understand.

> **Careful:** Examples online often put the model’s reply into `innerHTML`. Do not. It lets the browser act on what is inside the text, and the text may carry harmful code. `h`, `fill` and `richText` show text as text only.

> **Tip:** Want to type it yourself? Download the Warsha project from GitHub, install Node.js from its website, and run `npm run dev` in the project folder. Edit `templates/chat/app.js` and reload `http://127.0.0.1:5180/templates/chat/` to see the change. This step is optional.

**Try it yourself:** [Describe a small app and see it written](https://assad201.github.io/warsha/#/studio)

## Check your understanding

**1. What happens if you remove `await` before `ai.text`?**

- The code goes on before the answer has arrived
- The answer arrives faster
- The request is sent twice

<details><summary>Answer</summary>

The code goes on before the answer has arrived<br>
The answer takes time. Without waiting, the code tries to show something that is not there yet.

</details>

**2. Why use `richText` and not `innerHTML`?**

- It corrects the model’s mistakes
- It translates the reply
- It shows the reply without letting it run code

<details><summary>Answer</summary>

It shows the reply without letting it run code<br>
A model’s reply is text from outside. We show it, but we do not let it act on the page.

</details>

**3. The internet drops while asking. Which part tells the user?**

- The `import` line
- The part that starts with `catch`
- The button

<details><summary>Answer</summary>

The part that starts with `catch`<br>
`catch` receives the error, and `explain` turns it into a clear sentence on screen.

</details>

---

Previous: [How to write a good request](04-good-request.md) · Next: [A reply that appears as it is written, and a stop button](06-streaming.md) · [All lessons](README.md)
