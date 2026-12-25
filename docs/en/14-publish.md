<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 14. Publish your app

**Goal:** Give your app a link you can send to people, without exposing your key.

Your app is one file on your own device. Publishing means putting it on a computer that is always online, so that anyone can open it from a link.

We will use GitHub Pages, a free service that publishes pages from a public **repository**, which is a folder on GitHub that everyone can see.

1. **Prepare the file**<br>On the “Change an app” page open the part about publishing and download the app as `index.html`. That name tells the service it is the front page.
2. **Create a repository**<br>Open an account on [GitHub](https://github.com), choose **New repository**, give it a short name, make it **Public** and turn on **Add README**.
3. **Upload the file**<br>Choose **Add file**, then **Upload files**, drag `index.html` onto the page and press **Commit changes**.
4. **Turn on publishing**<br>Open **Settings**, then **Pages**. Under **Branch** choose `main` and press **Save**.
5. **Open the link**<br>Wait a few minutes and reload the same page. A link like `https://name.github.io/app/` appears. Open it on your phone.

> **Careful:** Any visitor can read everything in a published page, even what is not visible on screen. Never write your key in it. If you did so by mistake, delete the key itself in AI Studio. Removing it from the file is not enough, because GitHub keeps the old versions.

**Then where does the key come from?**

There are two ways:

- **Each person brings a key.** The app opens in demo mode, and anyone who wants the real model pastes their own. You need nothing else, and the quota is theirs. This suits a first app and sharing with friends.
- **A small server holds your key.** A server is a program on a distant computer. Your app talks to it, and it adds the key and asks Google. Visitors never see the key, but everyone uses up your quota.

The second way is for people who edit the code in the project folder, not in the single file they downloaded. The `deploy` folder of the Warsha project has servers already written, with instructions.

```js
import { createAI, explain, fill, h, richText, t } from './warsha.js';

const ai = createAI({ proxyUrl: 'https://my-server.example' });
const answer = h('div', { role: 'status' });

async function ask() {
  try {
    fill(answer, richText(await ai.text({ prompt: 'Say hello in Arabic.' })));
  } catch (error) {
    fill(answer, explain(error));
  }
}

const button = h('button', { class: 'w-btn', onclick: ask }, t({ ar: 'سلّم علي', en: 'Say hello' }));

fill(document.querySelector('#app'), button, answer);
```

Put your server’s address in `proxyUrl` in place of this one. There is no key in the code and no key panel. Add the same address to the `connect-src` line in `index.html`, or the browser will block the connection.

> **Tip:** Your server is a door to your quota. The Warsha servers count each visitor’s requests and accept only the sites you list in `ALLOWED_ORIGINS`. Look over those settings before you share the link.

**Before you send the link**

- I opened it on a phone that had never opened it, and in another browser.
- I tried it without a key and saw that the answers are marked as examples.
- I sent an empty question, a very long one, and one with no answer.
- I cut the internet in the middle of a reply, saw a clear message, and lost nothing I had typed.
- I pressed Stop and it stopped.
- I searched the file for the first ten letters of my key and did not find them.
- The app says that AI can be wrong and asks people not to send private details.
- I have the right to publish every picture and sound in it, and I named the source.
- I gave it to someone who had never seen it, and stayed quiet while they used it.

The last one is the hardest and the most useful. Wherever your friend hesitates, there is something to fix.

> **Careful:** Remember the conditions from lesson two: not for people under 18, and the paid plan is required if you offer the app to users in the European Economic Area, Switzerland or the UK.

**Try it yourself:** [Choose a template and build the app you will publish](https://assad201.github.io/warsha/#/build)

## Check your understanding

**1. You published a page with your key in it and removed it an hour later. Are you safe?**

- Yes, it is no longer in the page
- No, the key itself must be deleted and replaced
- Yes, if there were few visitors

<details><summary>Answer</summary>

No, the key itself must be deleted and replaced<br>
The old version is still in the repository’s history and may have been copied. Only a deleted key is of no use to anyone.

</details>

**2. You chose the small server and shared the link with thousands of people. What runs out first?**

- Your quota, because every request uses your key
- Each visitor’s own quota
- Nothing, because a server adds quota

<details><summary>Answer</summary>

Your quota, because every request uses your key<br>
A server hides the key. It does not add quota. That is why you need a limit for each visitor.

</details>

**3. Which of these is the best test before publishing?**

- Ask it the question I know works
- Ask the model whether the app is good
- Let a new person use it while I watch in silence

<details><summary>Answer</summary>

Let a new person use it while I watch in silence<br>
You know where to press, so you cannot see what confuses others.

</details>

---

Previous: [Saving on the device and working offline](13-saving-and-offline.md) · [All lessons](README.md)
