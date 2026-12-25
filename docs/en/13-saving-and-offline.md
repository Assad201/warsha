<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 13. Saving on the device and working offline

**Goal:** People find their work when they come back, and the app stays useful when the internet is gone.

A student writes notes on the train, enters a tunnel and loses the connection, then closes the phone. What is left? In a good app, everything.

The browser keeps a small drawer for each website, called `localStorage`. What you put there is still there after the page closes, and it is sent to nobody. The Warsha library uses it through `store`.

```js
import { fill, h, store, t } from './warsha.js';

const status = h('p', { role: 'status' });
const notes = h('textarea', {
  class: 'w-input',
  rows: 8,
  value: store.get('notes', ''),
  oninput: save,
  'aria-label': t({ ar: 'ملاحظاتي', en: 'My notes' }),
});

function save() {
  const done = store.set('notes', notes.value);
  status.textContent = done
    ? t({ ar: 'محفوظ على هذا الجهاز', en: 'Saved on this device' })
    : t({ ar: 'تعذّر الحفظ. انسخ النص قبل أن تغلق الصفحة.', en: 'Could not save. Copy the text before you close the page.' });
}

function exportCopy() {
  const file = new Blob([notes.value], { type: 'text/plain' });
  h('a', { href: URL.createObjectURL(file), download: 'notes.txt' }).click();
}

const button = h('button', { class: 'w-btn w-quiet', onclick: exportCopy }, t({ ar: 'حمّل نسخة', en: 'Download a copy' }));

fill(document.querySelector('#app'), notes, status, button);
```

A whole notes app with no key and no internet. `store.set` returns `false` when the browser refuses to save, so we can say so.

1. **Save at every change**<br>Do not wait for a Save button. A phone can close the page without asking.
2. **Save the little that matters**<br>The drawer is small and suits text. Photos and recordings fill it quickly.
3. **Let people take a copy**<br>The drawer exists only in this browser on this device. Clearing browser data empties it. A “Download a copy” button keeps the work safe.
4. **Keep the address**<br>Each address has its own drawer. Move your app to a new address and people will not find what they saved at the old one.

**What works without the internet?**

A file downloaded from Warsha contains everything it needs, so it opens offline. The model lives far away on Google’s servers and answers only over a connection.

So divide your app in two. One part always works: reading, writing, searching notes, games. The other part needs the model. When the connection drops, only the second stops, with a message that says why.

One caution: a page published on the internet needs a connection to open. Anyone who wants your app on a journey should download the file.

**All of it stops**

> No connection. Try later.

**Only what needs a connection stops**

> Your notes are saved and you can keep writing. Summaries need the internet.

> **Careful:** The drawer is not a safe. Anyone who opens the same browser can see what is in it. Do not store passwords or documents, and add a button that clears everything for people on a shared device.

> **Tip:** See for yourself: open the file you downloaded, switch on airplane mode, and use every button. The messages you see are the ones your users will see.

**Try it yourself:** [Try the library template, where reading needs no key](https://assad201.github.io/warsha/#/build/library)

## Check your understanding

**1. Someone saved notes on a computer, opened the app on a phone and found nothing. Why?**

- Saving happens inside one browser on one device
- Phones cannot save
- The quota is used up

<details><summary>Answer</summary>

Saving happens inside one browser on one device<br>
Data moves between devices only if the person downloads a copy and carries it over, or you build a server for it.

</details>

**2. Which feature is certain to stop in airplane mode?**

- Reading saved notes
- The maze game
- Summarising notes with the model

<details><summary>Answer</summary>

Summarising notes with the model<br>
The model runs on distant servers. Whatever runs inside the browser carries on.

</details>

---

Previous: [A safe and honest app](12-safety-and-honesty.md) · Next: [Publish your app](14-publish.md) · [All lessons](README.md)
