export default {
  id: 'first-code',
  minutes: 7,
  title: { ar: 'سطورك الأولى من الكود', en: 'Your first lines of code' },
  goal: {
    ar: 'أن تقرأ تطبيقاً كاملاً من نحو ثلاثين سطراً وتفهم ما يفعله كل جزء منه.',
    en: 'Read a complete app of about thirty lines and understand what each part does.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: '**الكود** تعليمات ينفذها الجهاز واحدة بعد أخرى، مثل خطوات وصفة. اللغة التي سنقرؤها اسمها `JavaScript`، ويفهمها كل متصفح.\n\nلا تحتاج إلى حفظ شيء اليوم. اقرأ كما تقرأ وصفة لم تطبخها من قبل: ما المكونات؟ وماذا يحدث أولاً؟',
        en: '**Code** is a set of instructions that a computer follows one after another, like the steps of a recipe. The language here is JavaScript, which every browser understands.\n\nYou do not have to memorise anything today. Read it like a recipe you have never cooked: what goes in, and what happens first?',
      },
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI } from './warsha.js';

const ai = createAI({ onDemo: () => 'مرسى، ركن، فنجان' });

const answer = await ai.text({ prompt: 'اقترح ثلاثة أسماء لمقهى صغير' });

console.log(answer);`,
      note: {
        ar: 'أربع خطوات: أحضر الأداة، وجهّز المساعد، واسأل، ثم اعرض الجواب.',
        en: 'Four steps: fetch the tool, set up the assistant, ask, show the answer. The Arabic request means “suggest three names for a small café”.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'أحضر الأداة', en: 'Fetch the tool' },
          text: {
            ar: 'سطر `import` يأخذ `createAI` من ملف `warsha.js`. هذا الملف **مكتبة**: كود جاهز كتبناه مرة لتستعمله أنت في كل تطبيق.',
            en: '`import` takes `createAI` from the file `warsha.js`. That file is a **library**: code written once so that you can use it in every app.',
          },
        },
        {
          title: { ar: 'جهّز المساعد', en: 'Set up the assistant' },
          text: {
            ar: '`const` يعطي الشيء اسماً لنستعمله لاحقاً. و`onDemo` هو الجواب الذي يظهر في وضع التجربة، قبل أن يوجد مفتاح.',
            en: '`const` gives something a name so you can use it later. `onDemo` is the answer shown in demo mode, before there is a key.',
          },
        },
        {
          title: { ar: 'اسأل وانتظر', en: 'Ask and wait' },
          text: {
            ar: '`ai.text` يرسل الطلب. وكلمة `await` معناها: انتظر حتى يصل الجواب ثم أكمل، لأنه يحتاج إلى ثوانٍ.',
            en: '`ai.text` sends the request. `await` means: wait for the answer before going on, because it takes a few seconds.',
          },
        },
        {
          title: { ar: 'اعرض الجواب', en: 'Show the answer' },
          text: {
            ar: '`console.log` يكتب في لوحة المطورين داخل المتصفح. المستخدم لا يراها، ولهذا سنضع الجواب على الصفحة في المثال التالي.',
            en: '`console.log` writes to the browser’s developer panel. People who use your app never see it, so the next example puts the answer on the page.',
          },
        },
      ],
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI, explain, fill, h, keyPanel, richText, t } from './warsha.js';

const ai = createAI({
  onDemo: ({ prompt }) => t({
    ar: \`هذا رد تجريبي على: \${prompt}\`,
    en: \`This is an example reply to: \${prompt}\`,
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

fill(document.querySelector('#app'), question, button, answer, keyPanel(ai));`,
      note: {
        ar: 'هذا تطبيق كامل: خانة للسؤال، وزر، ومكان للجواب، وصندوق للمفتاح.',
        en: 'This is a whole app: a box for the question, a button, a place for the answer, and a panel for the key.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**الكلمات الجديدة هنا**\n\n- `h` تصنع قطعة في الصفحة: خانة أو زراً أو فقرة.\n- `fill` تفرّغ القطعة ثم تضع فيها محتوى جديداً.\n- `t` تختار النص العربي أو الإنجليزي حسب لغة التطبيق.\n- `richText` تحوّل علامات التنسيق التي يكتبها النموذج، مثل النجمتين حول الكلمة، إلى خط عريض وقوائم.\n- `try` و`catch` معناهما: جرّب هذا، وإن حدث خطأ فافعل ذاك.\n- `explain` تترجم الخطأ إلى جملة يفهمها المستخدم.',
        en: '**The new words**\n\n- `h` makes a piece of the page: a box, a button, a paragraph.\n- `fill` empties a piece and puts something new inside.\n- `t` picks the Arabic or the English text, depending on the app’s language.\n- `richText` turns the marks a model writes, such as two stars around a word, into bold text and lists.\n- `try` and `catch` mean: try this, and if it goes wrong, do that.\n- `explain` turns an error into a sentence people understand.',
      },
    },
    {
      type: 'warning',
      text: {
        ar: 'ستجد في الإنترنت أمثلة تضع رد النموذج في `innerHTML`. لا تفعل. هذه الطريقة تجعل المتصفح ينفذ ما في النص، وقد يحمل النص كوداً ضاراً. أما `h` و`fill` و`richText` فتعرض النص نصاً فقط.',
        en: 'Examples online often put the model’s reply into `innerHTML`. Do not. It lets the browser act on what is inside the text, and the text may carry harmful code. `h`, `fill` and `richText` show text as text only.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'تريد أن تكتب بيدك؟ حمّل مشروع ورشة من `GitHub`، وثبّت `Node.js` من موقعه، ثم اكتب `npm run dev` في مجلد المشروع. عدّل الملف `templates/chat/app.js` وأعد تحميل الصفحة `http://127.0.0.1:5180/templates/chat/` لترى التغيير. هذه الخطوة اختيارية.',
        en: 'Want to type it yourself? Download the Warsha project from GitHub, install Node.js from its website, and run `npm run dev` in the project folder. Edit `templates/chat/app.js` and reload `http://127.0.0.1:5180/templates/chat/` to see the change. This step is optional.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'ماذا يحدث لو حذفت كلمة `await` قبل `ai.text`؟',
        en: 'What happens if you remove `await` before `ai.text`?',
      },
      options: [
        { ar: 'يكمل الكود قبل أن يصل الجواب', en: 'The code goes on before the answer has arrived' },
        { ar: 'يصل الجواب أسرع', en: 'The answer arrives faster' },
        { ar: 'يُرسل الطلب مرتين', en: 'The request is sent twice' },
      ],
      answer: 0,
      why: {
        ar: 'الجواب يحتاج إلى وقت. دون انتظار سيحاول الكود أن يعرض شيئاً لم يصل بعد.',
        en: 'The answer takes time. Without waiting, the code tries to show something that is not there yet.',
      },
    },
    {
      question: {
        ar: 'لماذا نستعمل `richText` بدلاً من `innerHTML`؟',
        en: 'Why use `richText` and not `innerHTML`?',
      },
      options: [
        { ar: 'لأنها تصحح أخطاء النموذج', en: 'It corrects the model’s mistakes' },
        { ar: 'لأنها تترجم الرد', en: 'It translates the reply' },
        { ar: 'لأنها تعرض الرد دون أن تسمح له بتشغيل كود', en: 'It shows the reply without letting it run code' },
      ],
      answer: 2,
      why: {
        ar: 'رد النموذج نص من الخارج. نعرضه، ولا نسمح له أن يتصرف في الصفحة.',
        en: 'A model’s reply is text from outside. We show it, but we do not let it act on the page.',
      },
    },
    {
      question: {
        ar: 'انقطع الإنترنت أثناء السؤال. أي جزء يخبر المستخدم؟',
        en: 'The internet drops while asking. Which part tells the user?',
      },
      options: [
        { ar: 'السطر الذي فيه `import`', en: 'The `import` line' },
        { ar: 'الجزء الذي يبدأ بكلمة `catch`', en: 'The part that starts with `catch`' },
        { ar: 'الزر', en: 'The button' },
      ],
      answer: 1,
      why: {
        ar: 'يمسك `catch` الخطأ، ثم تحوّله `explain` إلى جملة مفهومة على الشاشة.',
        en: '`catch` receives the error, and `explain` turns it into a clear sentence on screen.',
      },
    },
  ],
  tryIt: { route: 'studio', label: { ar: 'صف تطبيقاً صغيراً وشاهد كيف يُكتب', en: 'Describe a small app and see it written' } },
};
