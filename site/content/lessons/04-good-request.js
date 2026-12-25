export default {
  id: 'good-request',
  minutes: 6,
  title: { ar: 'كيف تكتب طلباً جيداً؟', en: 'How to write a good request' },
  goal: {
    ar: 'أن تكتب طلباً من خمسة أجزاء يعطيك النتيجة التي تريدها من أول محاولة أو ثانيها.',
    en: 'Write a request in five parts that gives you what you want on the first or second try.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: '**الطلب** هو النص الذي ترسله إلى النموذج، ويسميه الناس `prompt`. لو قلت لخياط «أريد ثوباً» فسيخيط لك ثوباً، لكنه غالباً ليس الذي في بالك. تعطيه المقاس والقماش وتريه صورة، فيقترب من المطلوب.\n\nالنموذج مثل الخياط: لا يقرأ ما في رأسك. كل ما لم تكتبه سيخمّنه.',
        en: 'A **request**, often called a prompt, is the text you send to the model. Tell a tailor “I want a shirt” and you will get a shirt, though probably not the one you had in mind. Give your size, choose the cloth and show a picture, and you get much closer.\n\nA model is like that tailor. It cannot read your mind, and it will guess whatever you did not write.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'الدور', en: 'Role' },
          text: {
            ar: 'من يتكلم، ولمن؟ «أنت تكتب رسائل قصيرة لزبائن محل حلويات».',
            en: 'Who is speaking, and to whom? “You write short messages to the customers of a sweet shop.”',
          },
        },
        {
          title: { ar: 'المادة', en: 'Material' },
          text: {
            ar: 'المعلومات التي يعمل عليها: الموعد والسعر والعنوان. ضعها بين علامتين واضحتين مثل `<facts>` و`</facts>` حتى لا تختلط بالتعليمات.',
            en: 'The facts it works with: the date, the price, the address. Put them between two clear marks such as `<facts>` and `</facts>` so they do not mix with the instructions.',
          },
        },
        {
          title: { ar: 'الحدود', en: 'Limits' },
          text: {
            ar: 'ما الذي لا يفعله؟ «استعمل هذه المعلومات فقط. إذا نقص شيء فقل إنه ناقص».',
            en: 'What must it not do? “Use only these facts. If something is missing, say so.”',
          },
        },
        {
          title: { ar: 'الشكل', en: 'Shape' },
          text: {
            ar: 'كم سطراً؟ قائمة أم فقرة؟ «ثلاث جمل على الأكثر، دون عنوان».',
            en: 'How long? A list or a paragraph? “Three sentences at most, no heading.”',
          },
        },
        {
          title: { ar: 'المثال', en: 'Example' },
          text: {
            ar: 'أره نتيجة واحدة تعجبك. مثال واحد يوضح النبرة أكثر من عشر صفات.',
            en: 'Show one result that you like. One example explains the tone better than ten adjectives.',
          },
        },
      ],
    },
    {
      type: 'compare',
      bad: {
        label: { ar: 'طلب يترك كل شيء للتخمين', en: 'Leaves everything to guessing' },
        text: { ar: 'اكتب إعلاناً جميلاً لمحل الحلويات.', en: 'Write a nice advert for the sweet shop.' },
      },
      good: {
        label: { ar: 'طلب فيه الأجزاء الخمسة', en: 'Has all five parts' },
        text: {
          ar: 'أنت تكتب رسائل قصيرة لزبائن محل حلويات.\nالمعلومات: كعك العيد جاهز من يوم الثلاثاء. الكيلو بأربعة ريالات. الطلب قبل يوم.\nاستعمل هذه المعلومات فقط، ولا تعد بخصم.\nثلاث جمل على الأكثر، دون عنوان.\nمثال على النبرة: «خبزنا اليوم ساخن، والباب مفتوح حتى التاسعة».',
          en: 'You write short messages to the customers of a sweet shop.\nFacts: Eid biscuits are ready from Tuesday. 4 rials a kilo. Order one day ahead.\nUse only these facts and do not promise a discount.\nThree sentences at most, no heading.\nExample of the tone: “Today’s bread is hot, and the door is open until nine.”',
        },
      },
    },
    {
      type: 'text',
      text: {
        ar: '**قواعد دائمة وطلب متغير**\n\nفي التطبيق تكتب الدور والحدود والشكل مرة واحدة، فتُرسل مع كل سؤال. اسمها في الكود `system`. أما سؤال المستخدم فيتغير كل مرة، واسمه `prompt`. هكذا لا يضطر المستخدم إلى أن يعرف شيئاً عن الدور والحدود، ويكتب ما يريده وحسب.',
        en: '**Fixed rules and a changing request**\n\nIn an app you write the role, limits and shape once, and they go along with every question. In code they are called `system`. The user’s question changes each time and is called `prompt`. That way nobody who uses your app has to know about roles and limits. They just type what they want.',
      },
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI, t } from './warsha.js';

const ai = createAI({
  onDemo: () => t({
    ar: 'كعك العيد جاهز من يوم الثلاثاء. الكيلو بأربعة ريالات.',
    en: 'Eid biscuits are ready from Tuesday. 4 rials a kilo.',
  }),
});

const message = await ai.text({
  system: \`You write short messages to the customers of a sweet shop.
Use only the facts below. If something is missing, say so.
Three sentences at most, no heading. Answer in Arabic.

<facts>
Eid biscuits are ready from Tuesday. 4 rials a kilo. Order one day ahead.
</facts>\`,
  prompt: 'Write a message for regular customers.',
});

console.log(message);`,
      note: {
        ar: 'كتبنا القواعد هنا بالإنجليزية وطلبنا الجواب بالعربية. تستطيع أن تكتبها بالعربية أيضاً. وإذا أردت لغة محددة فاذكرها دائماً.',
        en: 'The rules are in English and ask for an answer in Arabic. You can mix languages like this. If you want a particular language, always say so.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**إذا لم تعجبك النتيجة**\n\nلا تكتب «حسّنها». سمِّ المشكلة وغيّر شيئاً واحداً كل مرة، حتى تعرف ما الذي نفع:\n\n- طويلة؟ حدّد عدد الجمل.\n- رسمية أكثر من اللازم؟ أضف مثالاً بالنبرة التي تحبها.\n- اخترعت معلومة؟ أضف المعلومة الصحيحة، واسمح للنموذج أن يقول إنها غير موجودة.',
        en: '**If you do not like the result**\n\nDo not write “make it better”. Name the problem and change one thing at a time, so that you know what helped:\n\n- Too long? Say how many sentences.\n- Too formal? Add an example in the tone you like.\n- It made something up? Add the correct fact, and let the model say when a fact is missing.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'قل ما تريده قبل أن تقول ما لا تريده. «اكتب لشخص عمره ستون سنة لا يحب المصطلحات» أوضح من «لا تكتب بتعقيد».',
        en: 'Say what you want more than what you do not want. “Write for a sixty-year-old who dislikes jargon” is clearer than “do not be complicated”.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'طلبت وصفة، فاقترح النموذج مكونات ليست في مطبخك. أي جزء نسيته؟',
        en: 'You asked for a recipe and the model used things you do not have. Which part did you forget?',
      },
      options: [
        { ar: 'الدور: لم تقل إنه طباخ', en: 'Role: you did not call it a cook' },
        { ar: 'الشكل: لم تحدد عدد الخطوات', en: 'Shape: you did not set the number of steps' },
        { ar: 'المادة والحدود: ما عندك، وألا يزيد عليه', en: 'Material and limits: what you have, and nothing beyond it' },
      ],
      answer: 2,
      why: {
        ar: 'اكتب ما في الثلاجة، ثم قل: استعمل هذه المكونات فقط.',
        en: 'List what is in the fridge, then say: use only these ingredients.',
      },
    },
    {
      question: {
        ar: 'الرد جيد لكن نبرته باردة. ما أسرع إصلاح؟',
        en: 'The reply is right but the tone is cold. What is the quickest fix?',
      },
      options: [
        { ar: 'تكرار الطلب نفسه عدة مرات', en: 'Send the same request several times' },
        { ar: 'إضافة جملة مثال بالنبرة المطلوبة', en: 'Add one example sentence in the right tone' },
        { ar: 'كتابة «كن رائعاً ومبدعاً»', en: 'Write “be amazing and creative”' },
      ],
      answer: 1,
      why: {
        ar: 'المثال يري النموذج ما تقصده. الصفات يفهمها كل واحد على طريقته.',
        en: 'An example shows the model what you mean. Adjectives mean something different to everyone.',
      },
    },
  ],
  tryIt: { route: 'lab/weak-and-good', label: { ar: 'جرّب الطلب الضعيف ثم الجيد في المختبر', en: 'Try the weak request, then the good one, in the lab' } },
};
