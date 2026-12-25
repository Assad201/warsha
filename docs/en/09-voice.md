<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

# 9. An app that listens and speaks

**Goal:** Record someone’s voice, send it, and read the answer aloud.

Voice helps when your hands are busy, in the kitchen or on a walk. It helps people who dislike typing, and people practising how to speak.

It goes in two directions:

- **Listening:** we record what someone says and send it to the model, much like a photo.
- **Speaking:** we hand over a text and get back a voice reading it.

**Why convert the recording?**

Every browser records in a different format, the way countries have different wall sockets. So `recordVoice` turns each recording into one format, called WAV, before it is sent. Your app then behaves the same on different devices.

```js
import { createAI, explain, fill, h, keyPanel, recordVoice, richText, speakWithDevice, t } from './warsha.js';

const ai = createAI({
  onDemo: () => t({ ar: 'هذا رد تجريبي. قلتَ شيئاً عن الطقس.', en: 'This is an example reply. You said something about the weather.' }),
});

let recording = null;
const answer = h('div', { role: 'status' });
const button = h('button', { class: 'w-btn', onclick: press }, t({ ar: 'سجّل', en: 'Record' }));

async function press() {
  button.disabled = true;
  try {
    if (recording) await finish();
    else await begin();
  } catch (error) {
    recording = null;
    fill(answer, explain(error));
  } finally {
    button.textContent = recording ? t({ ar: 'انتهيت', en: 'Done' }) : t({ ar: 'سجّل', en: 'Record' });
    button.disabled = false;
  }
}

async function begin() {
  recording = await recordVoice({ maxSeconds: 60, onLimit: press });
  fill(answer, t({ ar: 'أسمعك الآن…', en: 'I am listening…' }));
}

async function finish() {
  const active = recording;
  recording = null;
  fill(answer, t({ ar: 'أفكر في ما قلته…', en: 'Thinking about what you said…' }));
  const voice = await active.stop();
  const reply = await ai.text({
    system: 'The user speaks in the recording. Answer briefly in the same language. If you cannot hear them clearly, say so.',
    prompt: 'Answer what is said in this recording.',
    files: [voice],
  });
  fill(answer, richText(reply));
  speakWithDevice(reply);
}

fill(document.querySelector('#app'), button, answer, keyPanel(ai));
```

A recording lasts sixty seconds at most. When time is up, `onLimit` calls `press`, which stops it and sends it.

1. **The device voice**<br>`speakWithDevice` uses the voice already on your phone or computer. It needs no key and uses no quota. Quality varies between devices, and some have no Arabic voice.
2. **The model’s voice**<br>`ai.speak` asks a special voice model to read the text. It sounds more human, but it needs a key and the internet, and has its own quota.

```js
import { createAI, explain, fill, h, keyPanel, speakWithDevice, t } from './warsha.js';

const ai = createAI({ onDemo: () => '' });
const text = t({ ar: 'أهلاً بك في ورشة. لنبدأ.', en: 'Welcome to Warsha. Let us begin.' });
const player = h('div', { role: 'status' });

async function read() {
  fill(player, t({ ar: 'أجهّز الصوت…', en: 'Preparing the voice…' }));
  try {
    const sound = await ai.speak({ text, style: 'calm and friendly' });
    if (sound) {
      fill(player, h('audio', { controls: true, src: URL.createObjectURL(sound) }));
      return;
    }
    fill(player, t({ ar: 'هذا صوت جهازك.', en: 'This is the voice of your device.' }));
  } catch (error) {
    fill(player, explain(error), ' ', t({ ar: 'سأقرأ بصوت جهازك.', en: 'Your device will read instead.' }));
  }
  speakWithDevice(text);
}

const button = h('button', { class: 'w-btn', onclick: read }, t({ ar: 'اقرأ لي', en: 'Read to me' }));

fill(document.querySelector('#app'), button, player, keyPanel(ai));
```

In demo mode `ai.speak` returns `null`, meaning nothing, so we use the device voice and say so.

> **Careful:** Ask for the microphone when someone presses record, not when the page opens. Make it clear that you are recording, and never record anyone without their knowledge. A voice is personal data, and people may listen to what is sent on the free plan.

> **Tip:** Browsers open the microphone only on a secure page, whose address starts with `https`, or on your own computer while you develop. If you open the app from a file and the microphone is refused, publish it first, as in the last lesson.

**Try it yourself:** [Try the Fasaha speaking template](https://assad201.github.io/warsha/#/build/fasaha)

## Check your understanding

**1. The model’s voice failed and the app used the device voice. What else should it do?**

- Nothing, the text was read and that is enough
- Tell the user this is the device voice
- Keep asking the model until it works

<details><summary>Answer</summary>

Tell the user this is the device voice<br>
Hide the backup and people will think this is how good your app is. Retrying without a limit eats the quota.

</details>

**2. Recording works on your computer but not on a friend’s phone. If you are not using `recordVoice`, what is the likely cause?**

- Your friend speaks too quietly
- The key does not support voice
- The phone’s browser records in another format

<details><summary>Answer</summary>

The phone’s browser records in another format<br>
Formats differ between browsers. Converting to one format solves it.

</details>

---

Previous: [An app that understands photos](08-images.md) · Next: [Making the free quota last](10-free-limits.md) · [All lessons](README.md)
