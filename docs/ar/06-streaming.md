<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

<div dir="rtl">

# 6. رد يظهر وهو يُكتب، وزر يوقفه

**الهدف:** أن تعرض الرد كلمة بعد كلمة، وتسمح للمستخدم بإيقافه متى شاء.

تطلب شاياً في مقهى مزدحم. إذا اختفى النادل عشر دقائق دون كلمة ظننت أنه نسيك. وإذا وضع أمامك الماء والسكر أولاً عرفت أن طلبك في الطريق، وهان الانتظار.

التطبيق كذلك. قد يحتاج الرد الطويل إلى ثوانٍ كثيرة، والشاشة الساكنة تبدو معطلة. الحل أن نعرض الكلام أثناء كتابته، وهذا اسمه **البث**، أو `streaming`.

في مكتبة ورشة يكفي أن تضيف `onText`. كلما وصل جزء جديد نادتها المكتبة، وأعطتها **النص كله حتى الآن** لا الجزء الجديد وحده. لذلك نستبدل ما على الشاشة ولا نضيف إليه.

<div dir="ltr">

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

</div>

الزر نفسه يبدأ العمل ويوقفه. ونص الزر يخبرك دائماً ماذا سيحدث لو ضغطته.

1. **زر الإيقاف**<br>`AbortController` أداة في المتصفح تشبه زر الإيقاف في جهاز التحكم. نصنع واحداً جديداً لكل طلب.
2. **السلك**<br>`signal` يصل الزر بالطلب. من دونه تضغط ولا يحدث شيء.
3. **الضغط**<br>`working.abort()` يقطع الاتصال، فيصل إلى `catch` خطأ رمزه `cancelled`. هذا ليس عطلاً، فلا نعرض رسالة خطأ لمن ضغط «أوقف» بنفسه.
4. **إعادة كل شيء إلى مكانه**<br>ما في `finally` يعمل دائماً، سواء نجح الطلب أو فشل أو أُلغي. هنا يعود الزر إلى حالته الأولى.

> **انتبه:** النص الذي يصل أثناء البث غير مكتمل. اعرضه، لكن لا تحفظه ولا تحسب عليه شيئاً قبل أن ينتهي `ai.text`. فقد يتوقف في منتصف جملة، أو ينتقل العمل إلى نموذج آخر فيبدأ النص من أوله.

> **فكرة:** إذا فشل الطلب فأعد إلى المستخدم ما كتبه. لا شيء يزعج أكثر من رسالة طويلة اختفت. قالب المحادثة يفعل ذلك: يعيد السؤال إلى خانة الكتابة.

**جرّب بيدك:** [شاهد الرد وهو يُكتب في تطبيق المحادثة](https://assad201.github.io/warsha/#/build/chat)

## تأكد من فهمك

**1. أضاف مبرمج كل نص يصل من `onText` إلى نهاية الصفحة، فظهر الكلام مكرراً. لماذا؟**

- لأن النموذج علق في التكرار
- لأن `onText` تعطي النص كله حتى الآن، لا الجزء الجديد
- لأن الإنترنت بطيء

<details><summary>الجواب</summary>

لأن `onText` تعطي النص كله حتى الآن، لا الجزء الجديد<br>
استبدل ما على الشاشة في كل مرة، ولا تضف إليه.

</details>

**2. ضغط المستخدم زر «أوقف». ماذا يعرض التطبيق؟**

- رسالة خطأ حمراء
- لا شيء مزعجاً، ويعود الزر جاهزاً
- سؤالاً: هل أنت متأكد؟

<details><summary>الجواب</summary>

لا شيء مزعجاً، ويعود الزر جاهزاً<br>
الإلغاء اختيار المستخدم وليس عطلاً. لذلك نفحص رمز الخطأ قبل أن نعرض رسالة.

</details>

---

السابق: [سطورك الأولى من الكود](05-first-code.md) · التالي: [اطلب بيانات لا كلاماً](07-data-with-a-schema.md) · [كل الدروس](README.md)

</div>
