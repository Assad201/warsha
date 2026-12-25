export default {
  id: 'free-limits',
  minutes: 6,
  title: { ar: 'الحصة المجانية: كيف تكفيك؟', en: 'Making the free quota last' },
  goal: {
    ar: 'أن تفهم حدود الخطة المجانية، وتبني تطبيقاً لا يهدر الطلبات ولا يتوقف عند أول رفض.',
    en: 'Understand the free limits, and build an app that wastes no requests and does not stop at the first refusal.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'فكّر في مخبز يعطي كل زبون خبزاً مجانياً بشرطين: لا تأخذ أكثر من عدد معين في الدقيقة، ولا أكثر من عدد معين في اليوم. لو جئت بعربة كبيرة لأوقفك أحد الشرطين.\n\nالخطة المجانية تشبه ذلك، وفيها ثلاثة عدادات:\n\n- **الطلبات في الدقيقة:** كم مرة تسأل خلال دقيقة واحدة.\n- **الطلبات في اليوم:** كم مرة تسأل حتى يتجدد العداد.\n- **الرموز في الدقيقة:** كم من النص ترسل. الرمز، أو `token`، قطعة صغيرة من النص، قد تكون كلمة أو جزءاً منها.',
        en: 'Imagine a bakery that gives away bread on two conditions: only so many loaves a minute, and only so many a day. Turn up with a large cart and you will run into one of them.\n\nThe free plan works like that, with three counters:\n\n- **Requests per minute:** how often you ask within one minute.\n- **Requests per day:** how often you ask until the counter starts again.\n- **Tokens per minute:** how much text you send. A token is a small piece of text, sometimes a word and sometimes part of one.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**ثلاث حقائق توفر عليك الحيرة**\n\n- لكل نموذج عداده. إذا انتهت حصة واحد فقد يجيبك آخر.\n- الحصة للمشروع لا للمفتاح. إنشاء مفتاح ثانٍ في المشروع نفسه لا يزيدها.\n- يتجدد عداد اليوم عند منتصف الليل بتوقيت المحيط الهادئ. يوافق ذلك في الرياض العاشرة أو الحادية عشرة صباحاً، حسب الفصل.\n\nلا نكتب الأرقام هنا لأنها تتغير وتختلف من حساب إلى آخر. تجد أرقامك في [صفحة الحدود](https://aistudio.google.com/rate-limit).',
        en: '**Three facts that save confusion**\n\n- Each model has its own counter. When one is used up, another may still answer.\n- The quota belongs to the project, not to the key. A second key in the same project adds nothing.\n- The daily counter starts again at midnight Pacific time. In Riyadh that is ten or eleven in the morning, depending on the season.\n\nWe do not print numbers here, because they change and differ between accounts. Yours are on the [limits page](https://aistudio.google.com/rate-limit).',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'نموذج قوي ونموذج خفيف', en: 'A strong model and a light one' },
          text: {
            ar: 'النموذج الخفيف أسرع ويكفي للأعمال البسيطة، مثل اقتراح عنوان أو تصنيف رسالة. اترك القوي لما يحتاج إلى تفكير. أضف `light: true` لتبدأ المكتبة بالخفيف.',
            en: 'A light model is quicker and good enough for small jobs, such as suggesting a title or sorting a message. Leave the strong one for work that needs thought. Add `light: true` and the library starts with the light one.',
          },
        },
        {
          title: { ar: 'الانتقال إلى التالي', en: 'Moving to the next one' },
          text: {
            ar: 'إذا رفض نموذج لأنه مشغول أو انتهت حصته، سألت المكتبة الذي بعده. أنت لا تكتب شيئاً لذلك.',
            en: 'When a model refuses because it is busy or used up, the library asks the next one. You write nothing for that.',
          },
        },
        {
          title: { ar: 'الاستراحة', en: 'The rest' },
          text: {
            ar: 'النموذج الذي رفض يُترك وقتاً يناسب السبب: نحو دقيقة إذا كثرت الطلبات في الدقيقة، وخمس دقائق إذا كان مشغولاً، وساعة إذا انتهت حصة اليوم.',
            en: 'A model that refused is left alone for a while, depending on why: about a minute for too many requests, five minutes when it is busy, an hour when the day is used up.',
          },
        },
      ],
    },
    {
      type: 'text',
      text: {
        ar: '**أرخص طلب هو الذي لا ترسله**\n\nيشرح التطبيق التالي معنى كلمة. إذا سُئل عن كلمة شرحها من قبل، أخذ الجواب من ذاكرة المتصفح ولم يستهلك شيئاً.',
        en: '**The cheapest request is the one you never send**\n\nThe next app explains a word. If it has explained that word before, it takes the answer from the browser’s memory and uses no quota.',
      },
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI, explain, fill, h, keyPanel, richText, store, t } from './warsha.js';

const ai = createAI({
  onDemo: () => t({ ar: 'شرح تجريبي للكلمة.', en: 'An example explanation of the word.' }),
});

const word = h('input', { class: 'w-input', 'aria-label': t({ ar: 'الكلمة', en: 'Word' }) });
const answer = h('div', { role: 'status' });

async function meaning(text) {
  const saved = store.get(\`meaning.\${text}\`);
  if (saved) return saved;
  const reply = await ai.text({
    light: true,
    system: 'Explain the word in one short sentence, in the language of the word.',
    prompt: text,
  });
  if (!ai.isDemo) store.set(\`meaning.\${text}\`, reply);
  return reply;
}

async function show() {
  const text = word.value.trim();
  if (!text) return;
  button.disabled = true;
  try {
    fill(answer, richText(await meaning(text)));
  } catch (error) {
    fill(answer, explain(error));
  } finally {
    button.disabled = false;
  }
}

const button = h('button', { class: 'w-btn', onclick: show }, t({ ar: 'ما معناها؟', en: 'What does it mean?' }));

fill(document.querySelector('#app'), word, button, answer, keyPanel(ai));`,
      note: {
        ar: 'نعطّل الزر أثناء العمل حتى لا تتحول ثلاث ضغطات سريعة إلى ثلاثة طلبات. ولا نحفظ ردود وضع التجربة لأنها ليست أجوبة حقيقية.',
        en: 'The button is disabled while working, so that three quick presses do not become three requests. Demo replies are not saved, because they are not real answers.',
      },
    },
    {
      type: 'compare',
      bad: {
        label: { ar: 'تطبيق يبذّر', en: 'An app that wastes' },
        text: {
          ar: 'يسأل النموذج مع كل حرف يُكتب، ويرسل المحادثة كلها منذ يومها الأول، ويعيد المحاولة بلا توقف.',
          en: 'It asks the model at every letter typed, sends the whole conversation since day one, and retries without end.',
        },
      },
      good: {
        label: { ar: 'تطبيق يقتصد', en: 'An app that saves' },
        text: {
          ar: 'يسأل حين يضغط المستخدم الزر، ويرسل آخر الرسائل فقط، ويحفظ ما يتكرر، ويتوقف بعد محاولات قليلة ويشرح السبب.',
          en: 'It asks when someone presses the button, sends only the latest messages, keeps what is asked often, and stops after a few tries with an explanation.',
        },
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'أكثر الهدر يحدث وأنت تطوّر التطبيق. اعمل في وضع التجربة حتى يستقيم الشكل والأزرار، ثم أضف المفتاح.',
        en: 'Most waste happens while you are building. Stay in demo mode until the layout and buttons are right, then add the key.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'ظهرت رسالة «انتهت حصتك المجانية لهذا اليوم» بعد أن رفضت كل النماذج. ماذا يفيد؟',
        en: 'Every model refused and the message says today’s free quota is used up. What helps?',
      },
      options: [
        { ar: 'الضغط على إعادة المحاولة كل ثانية', en: 'Pressing retry every second' },
        { ar: 'مفتاح جديد في المشروع نفسه', en: 'A new key in the same project' },
        { ar: 'انتظار تجدد العداد، والعمل في وضع التجربة إلى ذلك الحين', en: 'Waiting for the counter to renew and using demo mode until then' },
      ],
      answer: 2,
      why: {
        ar: 'الحصة للمشروع كله، والانتظار القصير لا يغير عداد اليوم.',
        en: 'The quota covers the whole project, and a short wait does not change the daily counter.',
      },
    },
    {
      question: {
        ar: 'تطبيقك يقترح عنواناً لكل ملاحظة. أي نموذج تبدأ به؟',
        en: 'Your app suggests a title for each note. Which model do you start with?',
      },
      options: [
        { ar: 'الخفيف، فالعمل صغير ومتكرر', en: 'The light one, since the job is small and frequent' },
        { ar: 'الأقوى دائماً', en: 'Always the strongest' },
        { ar: 'كلها معاً ثم أختار الأفضل', en: 'All of them at once, then pick the best' },
      ],
      answer: 0,
      why: {
        ar: 'توفر حصة النموذج القوي للأسئلة الصعبة. وسؤال كل النماذج يستهلك كل الحصص.',
        en: 'It keeps the strong model’s quota for hard questions. Asking all of them uses up every quota.',
      },
    },
  ],
  tryIt: { route: 'doctor', label: { ar: 'اعرف أي النماذج يراها مفتاحك', en: 'See which models your key can use' } },
};
