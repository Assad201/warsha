<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

<div dir="rtl">

# 9. تطبيق يسمع ويتكلم

**الهدف:** أن تسجل صوت المستخدم وترسله، ثم تقرأ له الجواب بصوت مسموع.

الصوت يفيد حين تكون اليدان مشغولتين: في المطبخ، أو أثناء المشي. ويفيد من لا يحب الكتابة، ومن يتدرب على النطق.

فيه اتجاهان مختلفان:

- **الاستماع:** نسجل كلام المستخدم ونرسله إلى النموذج كما نرسل صورة.
- **الكلام:** نعطي نصاً ونحصل على صوت يقرؤه.

**لماذا نحوّل التسجيل؟**

كل متصفح يسجل بصيغة مختلفة، مثل بلدان تختلف فيها أشكال مقابس الكهرباء. لذلك تحوّل `recordVoice` كل تسجيل إلى صيغة واحدة اسمها `WAV` قبل إرساله، فيعمل تطبيقك على الأجهزة المختلفة بالطريقة نفسها.

<div dir="ltr">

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

</div>

التسجيل محدود بستين ثانية. إذا انتهت شغّلت `onLimit` ما كتبناه في `press`، فيتوقف التسجيل ويُرسل.

1. **صوت الجهاز**<br>`speakWithDevice` تستعمل الصوت الموجود في هاتفك أو حاسوبك. لا يحتاج هذا الصوت إلى مفتاح ولا يأخذ من الحصة. جودته تختلف بين الأجهزة، وقد لا يوجد على بعضها صوت عربي.
2. **صوت النموذج**<br>`ai.speak` تطلب من نموذج مخصص للصوت أن يقرأ النص. هذا الصوت أقرب إلى صوت الإنسان، لكنه يحتاج إلى مفتاح وإنترنت، وله حصته.

<div dir="ltr">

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

</div>

في وضع التجربة تعيد `ai.speak` القيمة `null`، أي لا شيء، فنستعمل صوت الجهاز ونقول ذلك للمستخدم.

> **انتبه:** اطلب الميكروفون حين يضغط المستخدم زر التسجيل، لا حين تفتح الصفحة. وأخبره أنك تسجل، ولا تسجل أحداً دون علمه. الصوت بيانات شخصية، وما يُرسل في الخطة المجانية قد يسمعه بشر.

> **فكرة:** لا يفتح المتصفح الميكروفون إلا في صفحة عنوانها آمن يبدأ بـ `https`، أو على جهازك أثناء التطوير. إذا فتحت التطبيق من ملف ورُفض الميكروفون فانشره أولاً كما في الدرس الأخير.

**جرّب بيدك:** [جرّب قالب فصاحة للتدرب على الكلام](https://assad201.github.io/warsha/#/build/fasaha)

## تأكد من فهمك

**1. تعذّر صوت النموذج فاستعمل التطبيق صوت الجهاز. ماذا يفعل أيضاً؟**

- لا شيء، فالمهم أن يُقرأ النص
- يخبر المستخدم أن هذا صوت الجهاز
- يعيد طلب الصوت من النموذج حتى ينجح

<details><summary>الجواب</summary>

يخبر المستخدم أن هذا صوت الجهاز<br>
إذا أخفيت البديل ظن المستخدم أن هذه جودة تطبيقك. والإعادة بلا حد تستهلك الحصة.

</details>

**2. يعمل التسجيل على حاسوبك ولا يعمل على هاتف صديقك. ما السبب الأرجح إذا كنت لا تستعمل `recordVoice`؟**

- صوت صديقك منخفض
- المفتاح لا يدعم الصوت
- متصفح الهاتف يسجل بصيغة أخرى

<details><summary>الجواب</summary>

متصفح الهاتف يسجل بصيغة أخرى<br>
الصيغ تختلف بين المتصفحات، والتحويل إلى صيغة واحدة يحل المشكلة.

</details>

---

السابق: [تطبيق يفهم الصور](08-images.md) · التالي: [الحصة المجانية: كيف تكفيك؟](10-free-limits.md) · [كل الدروس](README.md)

</div>
