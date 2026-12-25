export default {
  id: 'when-things-break',
  minutes: 6,
  title: { ar: 'حين يتعطل شيء', en: 'When things break' },
  goal: {
    ar: 'أن تقرأ الخطأ وتعرف سببه، بدلاً من أن تضغط «أعد المحاولة» وتتمنى.',
    en: 'Read an error and know its cause, rather than pressing retry and hoping.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'حين لا تشتغل السيارة لا تبدأ بتغيير المحرك. تنظر أولاً: هل فيها وقود؟ هل البطارية تعمل؟ الأخطاء كذلك، ومعظمها له سبب بسيط مكتوب في الرسالة نفسها.\n\nكل خطأ من مكتبة ورشة فيه أمران: **رمز** قصير يفهمه الكود، مثل `quota_minute`، و**جملة** يفهمها الناس تعطيك إياها `explain`.',
        en: 'When a car will not start you do not begin by replacing the engine. You look first: is there fuel, does the battery work? Errors are the same. Most have a simple cause, and it is written in the message.\n\nEvery error from the Warsha library has two things: a short **code** for your program, such as `quota_minute`, and a **sentence** for people, which `explain` gives you.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'هل المشكلة في المفتاح؟', en: 'Is it the key?' },
          text: {
            ar: '`no_key`: لا يوجد مفتاح. `bad_key`: المفتاح ناقص أو خاطئ أو أُنشئ قبل لحظات. `forbidden`: المفتاح صحيح لكن مشروعه يحتاج إلى مراجعة في `AI Studio`. إعادة المحاولة وحدها لا تنفع هنا.',
            en: '`no_key`: there is none. `bad_key`: it is incomplete, wrong, or a few seconds old. `forbidden`: the key is real but its project needs attention in AI Studio. Retrying alone will not help.',
          },
        },
        {
          title: { ar: 'هل المشكلة في الحصة أو الزحام؟', en: 'Is it the quota or a busy service?' },
          text: {
            ar: '`quota_minute`: انتظر قليلاً. `quota_day`: انتظر تجدد اليوم. `server`: الخدمة مشغولة. جرّبت المكتبة بقية النماذج قبل أن تصل إليك هذه الرسالة.',
            en: '`quota_minute`: wait a little. `quota_day`: wait for the day to renew. `server`: the service is busy. The library has already tried the other models before you see this.',
          },
        },
        {
          title: { ar: 'هل المشكلة في الاتصال؟', en: 'Is it the connection?' },
          text: {
            ar: '`network`: لم يصل الطلب أصلاً أو انقطع الاتصال. `timeout`: وصل الطلب ثم طال الصمت. تأكد من الإنترنت وأعد المحاولة.',
            en: '`network`: the request never got there, or the line dropped. `timeout`: it got there and then the silence lasted too long. Check the internet and try again.',
          },
        },
        {
          title: { ar: 'هل المشكلة في الرد؟', en: 'Is it the reply?' },
          text: {
            ar: '`cut_short`: توقف قبل نهايته. `looped`: علق في التكرار. `empty`: وصل فارغاً. `bad_json`: لم يطابق المخطط. `blocked`: امتنع لأسباب تتعلق بالسلامة.',
            en: '`cut_short`: it stopped before the end. `looped`: it got stuck repeating. `empty`: nothing came. `bad_json`: it did not match the schema. `blocked`: the model declined for safety reasons.',
          },
        },
        {
          title: { ar: 'هل المشكلة في الكود؟', en: 'Is it the code?' },
          text: {
            ar: '`bad_request`: شكل الطلب خاطئ. هذا خطأ عليك أن تصلحه أنت، ولا ذنب للمستخدم فيه.',
            en: '`bad_request`: the request has the wrong form. This one is yours to fix, and the user did nothing wrong.',
          },
        },
      ],
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI, explain, fill, h, keyPanel, richText, t } from './warsha.js';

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
      wait > 0 && t({ ar: \` جرّب بعد \${wait} ثانية.\`, en: \` Try again in \${wait} seconds.\` }),
    );
  }
}

const button = h('button', { class: 'w-btn', onclick: ask }, t({ ar: 'اسأل', en: 'Ask' }));

fill(document.querySelector('#app'), button, answer, keyPanel(ai));`,
      note: {
        ar: 'للمستخدم جملة واضحة. ولك أنت الرمز والتفاصيل في لوحة المطورين. و`retryIn` عدد الثواني التي تطلب `Google` انتظارها، إن ذكرتها.',
        en: 'People get a clear sentence. You get the code and the detail in the developer panel. `retryIn` is how many seconds Google asks you to wait, when it says so.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**ثلاثة أعطال لا تشبه الأخطاء**\n\n**الصمت:** لا رد ولا رسالة. تعدّ المكتبة ثواني الصمت، فإذا مرت 45 ثانية دون أن يصل شيء تركت ذلك النموذج. أما الرد الطويل الذي ما زال يصل فلا تقطعه إلا بعد ثلاث دقائق.\n\n**الانقطاع:** يصل نصف الجواب ويبدو سليماً. تعدّ المكتبة كل نهاية غير طبيعية خطأً، حتى لا تحفظ نصف وصفة على أنها وصفة. الحل أن تطلب جواباً أقصر، أو تقسم العمل.\n\n**التكرار:** يكتب النموذج الجملة نفسها مرة بعد مرة. تلاحظ المكتبة ذلك أثناء الكتابة فتوقفه وتجرب نموذجاً آخر.',
        en: '**Three faults that do not look like errors**\n\n**Silence:** no reply and no message. The library counts the silence, and after 45 seconds with nothing arriving it gives up on that model. A long reply that is still coming in is only cut after three minutes.\n\n**Cut-offs:** half the answer arrives and looks fine. The library treats every abnormal ending as an error, so that half a recipe is never saved as a recipe. Ask for something shorter, or split the work.\n\n**Loops:** the model writes the same sentence again and again. The library notices while it is being written, stops it, and tries another model.',
      },
    },
    {
      type: 'warning',
      text: {
        ar: 'لا تكتب `catch` فارغة. من يخفي الخطأ يترك المستخدم أمام شاشة ساكنة، ويترك نفسه دون دليل.',
        en: 'Never write an empty `catch`. Hiding an error leaves people in front of a still screen, and leaves you with no clue.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'إذا طلبت المساعدة من أحد فأرسل له رمز الخطأ وما فعلته قبله مباشرة. ولا ترسل المفتاح أبداً، ولا لقطة شاشة يظهر فيها.',
        en: 'When you ask someone for help, send the error code and what you did just before it. Never send the key, or a screenshot that shows it.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'رمز الخطأ `quota_minute`. ما التصرف الصحيح؟',
        en: 'The error code is `quota_minute`. What is the right move?',
      },
      options: [
        { ar: 'إنشاء مفتاح جديد', en: 'Create a new key' },
        { ar: 'الانتظار قليلاً ثم المحاولة', en: 'Wait a little, then try again' },
        { ar: 'إعادة كتابة الكود', en: 'Rewrite the code' },
      ],
      answer: 1,
      why: {
        ar: 'المفتاح والكود سليمان. أرسلت طلبات كثيرة في وقت قصير، والعداد يعود إلى الصفر بعد لحظات.',
        en: 'The key and the code are fine. You sent many requests in a short time, and the counter clears soon.',
      },
    },
    {
      question: {
        ar: 'طلبت فصلاً كاملاً فجاء الخطأ `cut_short` كل مرة. ماذا تغيّر؟',
        en: 'You ask for a whole chapter and get `cut_short` every time. What do you change?',
      },
      options: [
        { ar: 'أخفي الخطأ وأعرض ما وصل', en: 'Hide the error and show what arrived' },
        { ar: 'أعيد الطلب نفسه عشر مرات', en: 'Send the same request ten times' },
        { ar: 'أطلب الفصل قسماً بعد قسم وأحفظ كل قسم', en: 'Ask for it section by section and save each one' },
      ],
      answer: 2,
      why: {
        ar: 'المشكلة في الطول. القطع الصغيرة تكتمل، وإن فشلت واحدة أعدتها وحدها.',
        en: 'The length is the problem. Small pieces finish, and if one fails you repeat only that one.',
      },
    },
    {
      question: {
        ar: 'رفضت الخدمة الطلب برمز `bad_request`. من المسؤول؟',
        en: 'The service refused with `bad_request`. Whose job is it to fix?',
      },
      options: [
        { ar: 'المستخدم، عليه أن يعيد صياغة سؤاله', en: 'The user, who should reword the question' },
        { ar: 'صاحب التطبيق، فشكل الطلب خاطئ', en: 'The app’s author, because the form of the request is wrong' },
        { ar: 'لا أحد، سيزول وحده', en: 'Nobody, it will pass' },
      ],
      answer: 1,
      why: {
        ar: 'المستخدم لا يرى شكل الطلب. راجع التفاصيل في لوحة المطورين.',
        en: 'Users never see the form of the request. Look at the detail in the developer panel.',
      },
    },
  ],
  tryIt: { route: 'doctor', label: { ar: 'اقرأ شرح كل رمز خطأ', en: 'Read what every error code means' } },
};
