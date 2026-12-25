<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 10. Making the free quota last

**Goal:** Understand the free limits, and build an app that wastes no requests and does not stop at the first refusal.

Imagine a bakery that gives away bread on two conditions: only so many loaves a minute, and only so many a day. Turn up with a large cart and you will run into one of them.

The free plan works like that, with three counters:

- **Requests per minute:** how often you ask within one minute.
- **Requests per day:** how often you ask until the counter starts again.
- **Tokens per minute:** how much text you send. A token is a small piece of text, sometimes a word and sometimes part of one.

**Three facts that save confusion**

- Each model has its own counter. When one is used up, another may still answer.
- The quota belongs to the project, not to the key. A second key in the same project adds nothing.
- The daily counter starts again at midnight Pacific time. In Riyadh that is ten or eleven in the morning, depending on the season.

We do not print numbers here, because they change and differ between accounts. Yours are on the [limits page](https://aistudio.google.com/rate-limit).

1. **A strong model and a light one**<br>A light model is quicker and good enough for small jobs, such as suggesting a title or sorting a message. Leave the strong one for work that needs thought. Add `light: true` and the library starts with the light one.
2. **Moving to the next one**<br>When a model refuses because it is busy or used up, the library asks the next one. You write nothing for that.
3. **The rest**<br>A model that refused is left alone for a while, depending on why: about a minute for too many requests, five minutes when it is busy, an hour when the day is used up.

**The cheapest request is the one you never send**

The next app explains a word. If it has explained that word before, it takes the answer from the browser’s memory and uses no quota.

```js
import { createAI, explain, fill, h, keyPanel, richText, store, t } from './warsha.js';

const ai = createAI({
  onDemo: () => t({ ar: 'شرح تجريبي للكلمة.', en: 'An example explanation of the word.' }),
});

const word = h('input', { class: 'w-input', 'aria-label': t({ ar: 'الكلمة', en: 'Word' }) });
const answer = h('div', { role: 'status' });

async function meaning(text) {
  const saved = store.get(`meaning.${text}`);
  if (saved) return saved;
  const reply = await ai.text({
    light: true,
    system: 'Explain the word in one short sentence, in the language of the word.',
    prompt: text,
  });
  if (!ai.isDemo) store.set(`meaning.${text}`, reply);
  return reply;
}

async function show() {
  const text = word.value.trim();
  if (!text) return;
  button.disabled = true;
  try {
    fill(answer, richText(await meaning(text)));
  } catch (error) {
    fill(answer, explain(error));
  } finally {
    button.disabled = false;
  }
}

const button = h('button', { class: 'w-btn', onclick: show }, t({ ar: 'ما معناها؟', en: 'What does it mean?' }));

fill(document.querySelector('#app'), word, button, answer, keyPanel(ai));
```

The button is disabled while working, so that three quick presses do not become three requests. Demo replies are not saved, because they are not real answers.

**An app that wastes**

> It asks the model at every letter typed, sends the whole conversation since day one, and retries without end.

**An app that saves**

> It asks when someone presses the button, sends only the latest messages, keeps what is asked often, and stops after a few tries with an explanation.

> **Tip:** Most waste happens while you are building. Stay in demo mode until the layout and buttons are right, then add the key.

**Try it yourself:** [See which models your key can use](https://assad201.github.io/warsha/#/doctor)

## Check your understanding

**1. Every model refused and the message says today’s free quota is used up. What helps?**

- Pressing retry every second
- A new key in the same project
- Waiting for the counter to renew and using demo mode until then

<details><summary>Answer</summary>

Waiting for the counter to renew and using demo mode until then<br>
The quota covers the whole project, and a short wait does not change the daily counter.

</details>

**2. Your app suggests a title for each note. Which model do you start with?**

- The light one, since the job is small and frequent
- Always the strongest
- All of them at once, then pick the best

<details><summary>Answer</summary>

The light one, since the job is small and frequent<br>
It keeps the strong model’s quota for hard questions. Asking all of them uses up every quota.

</details>

---

Previous: [An app that listens and speaks](09-voice.md) · Next: [When things break](11-when-things-break.md) · [All lessons](README.md)
