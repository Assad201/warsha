<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 6. A reply that appears as it is written, and a stop button

**Goal:** Show the reply bit by bit, and let people stop it whenever they like.

You order tea in a busy café. If the waiter disappears for ten minutes without a word, you think you were forgotten. If water and sugar arrive first, you know the tea is on its way, and waiting is easier.

Apps are the same. A long reply can take many seconds, and a still screen looks broken. The answer is to show the words while they are being written. This is called **streaming**.

With the Warsha library you only add `onText`. Each time a new piece arrives, the library calls it with **the whole text so far**, not just the new piece. So you replace what is on screen. You do not add to it.

```js
import { createAI, explain, fill, h, keyPanel, richText, t } from './warsha.js';

const ai = createAI({
  onDemo: () => t({
    ar: 'هذا رد تجريبي. تظهر كلماته واحدة بعد أخرى، كما يحدث مع النموذج الحقيقي.',
    en: 'This is an example reply. Its words appear one after another, as they do with a real model.',
  }),
});

let working = null;
const answer = h('div', {});
const button = h('button', { class: 'w-btn', onclick: press }, t({ ar: 'احكِ لي قصة', en: 'Tell me a story' }));

function press() {
  if (working) working.abort();
  else tell();
}

async function tell() {
  working = new AbortController();
  button.textContent = t({ ar: 'أوقف', en: 'Stop' });
  try {
    const story = await ai.text({
      prompt: 'Tell a five-sentence story in Arabic about a lost umbrella.',
      signal: working.signal,
      onText: (soFar) => fill(answer, richText(soFar)),
    });
    fill(answer, richText(story));
  } catch (error) {
    if (error.code !== 'cancelled') fill(answer, explain(error));
  } finally {
    working = null;
    button.textContent = t({ ar: 'احكِ لي قصة', en: 'Tell me a story' });
  }
}

fill(document.querySelector('#app'), button, answer, keyPanel(ai));
```

The same button starts the work and stops it. Its label always says what will happen if you press it.

1. **The off switch**<br>`AbortController` is a tool in the browser, like the off button on a remote control. We make a new one for each request.
2. **The wire**<br>`signal` connects the switch to the request. Without it, pressing does nothing.
3. **The press**<br>`working.abort()` ends the connection, and `catch` receives an error with the code `cancelled`. Nothing is broken, so we show no error to someone who pressed Stop.
4. **Tidying up**<br>What is in `finally` always runs, whether the request worked, failed or was cancelled. Here it puts the button back.

> **Careful:** Text that arrives during streaming is not finished. Show it, but do not save it or calculate with it until `ai.text` is done. It may stop in the middle of a sentence, or another model may take over and start the text again.

> **Tip:** If a request fails, give people back what they typed. Losing a long message is maddening. The chat template does this: it puts the question back in the box.

**Try it yourself:** [Watch a reply being written in the chat app](https://assad201.github.io/warsha/#/build/chat)

## Check your understanding

**1. A programmer adds each text from `onText` to the end of the page, and the words appear many times. Why?**

- The model is stuck repeating itself
- `onText` gives the whole text so far, not only the new piece
- The internet is slow

<details><summary>Answer</summary>

`onText` gives the whole text so far, not only the new piece<br>
Replace what is on screen each time. Do not add to it.

</details>

**2. Someone presses Stop. What should the app show?**

- A red error message
- Nothing alarming, and the button is ready again
- A question: are you sure?

<details><summary>Answer</summary>

Nothing alarming, and the button is ready again<br>
Cancelling is a choice, not a fault. That is why we look at the error code before showing a message.

</details>

---

Previous: [Your first lines of code](05-first-code.md) · Next: [Ask for data, not prose](07-data-with-a-schema.md) · [All lessons](README.md)
