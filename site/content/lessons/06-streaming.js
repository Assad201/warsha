export default {
  id: 'streaming',
  minutes: 5,
  title: { ar: 'رد يظهر وهو يُكتب، وزر يوقفه', en: 'A reply that appears as it is written, and a stop button' },
  goal: {
    ar: 'أن تعرض الرد كلمة بعد كلمة، وتسمح للمستخدم بإيقافه متى شاء.',
    en: 'Show the reply bit by bit, and let people stop it whenever they like.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'تطلب شاياً في مقهى مزدحم. إذا اختفى النادل عشر دقائق دون كلمة ظننت أنه نسيك. وإذا وضع أمامك الماء والسكر أولاً عرفت أن طلبك في الطريق، وهان الانتظار.\n\nالتطبيق كذلك. قد يحتاج الرد الطويل إلى ثوانٍ كثيرة، والشاشة الساكنة تبدو معطلة. الحل أن نعرض الكلام أثناء كتابته، وهذا اسمه **البث**، أو `streaming`.',
        en: 'You order tea in a busy café. If the waiter disappears for ten minutes without a word, you think you were forgotten. If water and sugar arrive first, you know the tea is on its way, and waiting is easier.\n\nApps are the same. A long reply can take many seconds, and a still screen looks broken. The answer is to show the words while they are being written. This is called **streaming**.',
      },
    },
    {
      type: 'text',
      text: {
        ar: 'في مكتبة ورشة يكفي أن تضيف `onText`. كلما وصل جزء جديد نادتها المكتبة، وأعطتها **النص كله حتى الآن** لا الجزء الجديد وحده. لذلك نستبدل ما على الشاشة ولا نضيف إليه.',
        en: 'With the Warsha library you only add `onText`. Each time a new piece arrives, the library calls it with **the whole text so far**, not just the new piece. So you replace what is on screen. You do not add to it.',
      },
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI, explain, fill, h, keyPanel, richText, t } from './warsha.js';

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

fill(document.querySelector('#app'), button, answer, keyPanel(ai));`,
      note: {
        ar: 'الزر نفسه يبدأ العمل ويوقفه. ونص الزر يخبرك دائماً ماذا سيحدث لو ضغطته.',
        en: 'The same button starts the work and stops it. Its label always says what will happen if you press it.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'زر الإيقاف', en: 'The off switch' },
          text: {
            ar: '`AbortController` أداة في المتصفح تشبه زر الإيقاف في جهاز التحكم. نصنع واحداً جديداً لكل طلب.',
            en: '`AbortController` is a tool in the browser, like the off button on a remote control. We make a new one for each request.',
          },
        },
        {
          title: { ar: 'السلك', en: 'The wire' },
          text: {
            ar: '`signal` يصل الزر بالطلب. من دونه تضغط ولا يحدث شيء.',
            en: '`signal` connects the switch to the request. Without it, pressing does nothing.',
          },
        },
        {
          title: { ar: 'الضغط', en: 'The press' },
          text: {
            ar: '`working.abort()` يقطع الاتصال، فيصل إلى `catch` خطأ رمزه `cancelled`. هذا ليس عطلاً، فلا نعرض رسالة خطأ لمن ضغط «أوقف» بنفسه.',
            en: '`working.abort()` ends the connection, and `catch` receives an error with the code `cancelled`. Nothing is broken, so we show no error to someone who pressed Stop.',
          },
        },
        {
          title: { ar: 'إعادة كل شيء إلى مكانه', en: 'Tidying up' },
          text: {
            ar: 'ما في `finally` يعمل دائماً، سواء نجح الطلب أو فشل أو أُلغي. هنا يعود الزر إلى حالته الأولى.',
            en: 'What is in `finally` always runs, whether the request worked, failed or was cancelled. Here it puts the button back.',
          },
        },
      ],
    },
    {
      type: 'warning',
      text: {
        ar: 'النص الذي يصل أثناء البث غير مكتمل. اعرضه، لكن لا تحفظه ولا تحسب عليه شيئاً قبل أن ينتهي `ai.text`. فقد يتوقف في منتصف جملة، أو ينتقل العمل إلى نموذج آخر فيبدأ النص من أوله.',
        en: 'Text that arrives during streaming is not finished. Show it, but do not save it or calculate with it until `ai.text` is done. It may stop in the middle of a sentence, or another model may take over and start the text again.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'إذا فشل الطلب فأعد إلى المستخدم ما كتبه. لا شيء يزعج أكثر من رسالة طويلة اختفت. قالب المحادثة يفعل ذلك: يعيد السؤال إلى خانة الكتابة.',
        en: 'If a request fails, give people back what they typed. Losing a long message is maddening. The chat template does this: it puts the question back in the box.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'أضاف مبرمج كل نص يصل من `onText` إلى نهاية الصفحة، فظهر الكلام مكرراً. لماذا؟',
        en: 'A programmer adds each text from `onText` to the end of the page, and the words appear many times. Why?',
      },
      options: [
        { ar: 'لأن النموذج علق في التكرار', en: 'The model is stuck repeating itself' },
        { ar: 'لأن `onText` تعطي النص كله حتى الآن، لا الجزء الجديد', en: '`onText` gives the whole text so far, not only the new piece' },
        { ar: 'لأن الإنترنت بطيء', en: 'The internet is slow' },
      ],
      answer: 1,
      why: {
        ar: 'استبدل ما على الشاشة في كل مرة، ولا تضف إليه.',
        en: 'Replace what is on screen each time. Do not add to it.',
      },
    },
    {
      question: {
        ar: 'ضغط المستخدم زر «أوقف». ماذا يعرض التطبيق؟',
        en: 'Someone presses Stop. What should the app show?',
      },
      options: [
        { ar: 'رسالة خطأ حمراء', en: 'A red error message' },
        { ar: 'لا شيء مزعجاً، ويعود الزر جاهزاً', en: 'Nothing alarming, and the button is ready again' },
        { ar: 'سؤالاً: هل أنت متأكد؟', en: 'A question: are you sure?' },
      ],
      answer: 1,
      why: {
        ar: 'الإلغاء اختيار المستخدم وليس عطلاً. لذلك نفحص رمز الخطأ قبل أن نعرض رسالة.',
        en: 'Cancelling is a choice, not a fault. That is why we look at the error code before showing a message.',
      },
    },
  ],
  tryIt: { route: 'build/chat', label: { ar: 'شاهد الرد وهو يُكتب في تطبيق المحادثة', en: 'Watch a reply being written in the chat app' } },
};
