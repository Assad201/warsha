<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->

<div dir="rtl">

# 5. سطورك الأولى من الكود

**الهدف:** أن تقرأ تطبيقاً كاملاً من نحو ثلاثين سطراً وتفهم ما يفعله كل جزء منه.

**الكود** تعليمات ينفذها الجهاز واحدة بعد أخرى، مثل خطوات وصفة. اللغة التي سنقرؤها اسمها `JavaScript`، ويفهمها كل متصفح.

لا تحتاج إلى حفظ شيء اليوم. اقرأ كما تقرأ وصفة لم تطبخها من قبل: ما المكونات؟ وماذا يحدث أولاً؟

<div dir="ltr">

```js
import { createAI } from './warsha.js';

const ai = createAI({ onDemo: () => 'مرسى، ركن، فنجان' });

const answer = await ai.text({ prompt: 'اقترح ثلاثة أسماء لمقهى صغير' });

console.log(answer);
```

</div>

أربع خطوات: أحضر الأداة، وجهّز المساعد، واسأل، ثم اعرض الجواب.

1. **أحضر الأداة**<br>سطر `import` يأخذ `createAI` من ملف `warsha.js`. هذا الملف **مكتبة**: كود جاهز كتبناه مرة لتستعمله أنت في كل تطبيق.
2. **جهّز المساعد**<br>`const` يعطي الشيء اسماً لنستعمله لاحقاً. و`onDemo` هو الجواب الذي يظهر في وضع التجربة، قبل أن يوجد مفتاح.
3. **اسأل وانتظر**<br>`ai.text` يرسل الطلب. وكلمة `await` معناها: انتظر حتى يصل الجواب ثم أكمل، لأنه يحتاج إلى ثوانٍ.
4. **اعرض الجواب**<br>`console.log` يكتب في لوحة المطورين داخل المتصفح. المستخدم لا يراها، ولهذا سنضع الجواب على الصفحة في المثال التالي.

<div dir="ltr">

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

</div>

هذا تطبيق كامل: خانة للسؤال، وزر، ومكان للجواب، وصندوق للمفتاح.

**الكلمات الجديدة هنا**

- `h` تصنع قطعة في الصفحة: خانة أو زراً أو فقرة.
- `fill` تفرّغ القطعة ثم تضع فيها محتوى جديداً.
- `t` تختار النص العربي أو الإنجليزي حسب لغة التطبيق.
- `richText` تحوّل علامات التنسيق التي يكتبها النموذج، مثل النجمتين حول الكلمة، إلى خط عريض وقوائم.
- `try` و`catch` معناهما: جرّب هذا، وإن حدث خطأ فافعل ذاك.
- `explain` تترجم الخطأ إلى جملة يفهمها المستخدم.

> **انتبه:** ستجد في الإنترنت أمثلة تضع رد النموذج في `innerHTML`. لا تفعل. هذه الطريقة تجعل المتصفح ينفذ ما في النص، وقد يحمل النص كوداً ضاراً. أما `h` و`fill` و`richText` فتعرض النص نصاً فقط.

> **فكرة:** تريد أن تكتب بيدك؟ حمّل مشروع ورشة من `GitHub`، وثبّت `Node.js` من موقعه، ثم اكتب `npm run dev` في مجلد المشروع. عدّل الملف `templates/chat/app.js` وأعد تحميل الصفحة `http://127.0.0.1:5180/templates/chat/` لترى التغيير. هذه الخطوة اختيارية.

**جرّب بيدك:** [صف تطبيقاً صغيراً وشاهد كيف يُكتب](https://assad201.github.io/warsha/#/studio)

## تأكد من فهمك

**1. ماذا يحدث لو حذفت كلمة `await` قبل `ai.text`؟**

- يكمل الكود قبل أن يصل الجواب
- يصل الجواب أسرع
- يُرسل الطلب مرتين

<details><summary>الجواب</summary>

يكمل الكود قبل أن يصل الجواب<br>
الجواب يحتاج إلى وقت. دون انتظار سيحاول الكود أن يعرض شيئاً لم يصل بعد.

</details>

**2. لماذا نستعمل `richText` بدلاً من `innerHTML`؟**

- لأنها تصحح أخطاء النموذج
- لأنها تترجم الرد
- لأنها تعرض الرد دون أن تسمح له بتشغيل كود

<details><summary>الجواب</summary>

لأنها تعرض الرد دون أن تسمح له بتشغيل كود<br>
رد النموذج نص من الخارج. نعرضه، ولا نسمح له أن يتصرف في الصفحة.

</details>

**3. انقطع الإنترنت أثناء السؤال. أي جزء يخبر المستخدم؟**

- السطر الذي فيه `import`
- الجزء الذي يبدأ بكلمة `catch`
- الزر

<details><summary>الجواب</summary>

الجزء الذي يبدأ بكلمة `catch`<br>
يمسك `catch` الخطأ، ثم تحوّله `explain` إلى جملة مفهومة على الشاشة.

</details>

---

السابق: [كيف تكتب طلباً جيداً؟](04-good-request.md) · التالي: [رد يظهر وهو يُكتب، وزر يوقفه](06-streaming.md) · [كل الدروس](README.md)

</div>
