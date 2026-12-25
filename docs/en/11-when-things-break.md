<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 11. When things break

**Goal:** Read an error and know its cause, rather than pressing retry and hoping.

When a car will not start you do not begin by replacing the engine. You look first: is there fuel, does the battery work? Errors are the same. Most have a simple cause, and it is written in the message.

Every error from the Warsha library has two things: a short **code** for your program, such as `quota_minute`, and a **sentence** for people, which `explain` gives you.

1. **Is it the key?**<br>`no_key`: there is none. `bad_key`: it is incomplete, wrong, or a few seconds old. `forbidden`: the key is real but its project needs attention in AI Studio. Retrying alone will not help.
2. **Is it the quota or a busy service?**<br>`quota_minute`: wait a little. `quota_day`: wait for the day to renew. `server`: the service is busy. The library has already tried the other models before you see this.
3. **Is it the connection?**<br>`network`: the request never got there, or the line dropped. `timeout`: it got there and then the silence lasted too long. Check the internet and try again.
4. **Is it the reply?**<br>`cut_short`: it stopped before the end. `looped`: it got stuck repeating. `empty`: nothing came. `bad_json`: it did not match the schema. `blocked`: the model declined for safety reasons.
5. **Is it the code?**<br>`bad_request`: the request has the wrong form. This one is yours to fix, and the user did nothing wrong.

```js
import { createAI, explain, fill, h, keyPanel, richText, t } from './warsha.js';

const ai = createAI({
  onDemo: () => t({ ar: 'رد تجريبي وصل كاملاً.', en: 'An example reply that arrived whole.' }),
});

const answer = h('div', { role: 'status' });

async function ask() {
  fill(answer, t({ ar: 'لحظة…', en: 'One moment…' }));
  try {
    fill(answer, richText(await ai.text({ prompt: 'Name three Arab seaports.' })));
  } catch (error) {
    console.warn(error.code, error.detail);
    const wait = Math.ceil(error.retryIn);
    fill(
      answer,
      explain(error),
      wait > 0 && t({ ar: ` جرّب بعد ${wait} ثانية.`, en: ` Try again in ${wait} seconds.` }),
    );
  }
}

const button = h('button', { class: 'w-btn', onclick: ask }, t({ ar: 'اسأل', en: 'Ask' }));

fill(document.querySelector('#app'), button, answer, keyPanel(ai));
```

People get a clear sentence. You get the code and the detail in the developer panel. `retryIn` is how many seconds Google asks you to wait, when it says so.

**Three faults that do not look like errors**

**Silence:** no reply and no message. The library counts the silence, and after 45 seconds with nothing arriving it gives up on that model. A long reply that is still coming in is only cut after three minutes.

**Cut-offs:** half the answer arrives and looks fine. The library treats every abnormal ending as an error, so that half a recipe is never saved as a recipe. Ask for something shorter, or split the work.

**Loops:** the model writes the same sentence again and again. The library notices while it is being written, stops it, and tries another model.

> **Careful:** Never write an empty `catch`. Hiding an error leaves people in front of a still screen, and leaves you with no clue.

> **Tip:** When you ask someone for help, send the error code and what you did just before it. Never send the key, or a screenshot that shows it.

**Try it yourself:** [Read what every error code means](https://assad201.github.io/warsha/#/doctor)

## Check your understanding

**1. The error code is `quota_minute`. What is the right move?**

- Create a new key
- Wait a little, then try again
- Rewrite the code

<details><summary>Answer</summary>

Wait a little, then try again<br>
The key and the code are fine. You sent many requests in a short time, and the counter clears soon.

</details>

**2. You ask for a whole chapter and get `cut_short` every time. What do you change?**

- Hide the error and show what arrived
- Send the same request ten times
- Ask for it section by section and save each one

<details><summary>Answer</summary>

Ask for it section by section and save each one<br>
The length is the problem. Small pieces finish, and if one fails you repeat only that one.

</details>

**3. The service refused with `bad_request`. Whose job is it to fix?**

- The user, who should reword the question
- The app’s author, because the form of the request is wrong
- Nobody, it will pass

<details><summary>Answer</summary>

The app’s author, because the form of the request is wrong<br>
Users never see the form of the request. Look at the detail in the developer panel.

</details>

---

Previous: [Making the free quota last](10-free-limits.md) · Next: [A safe and honest app](12-safety-and-honesty.md) · [All lessons](README.md)
