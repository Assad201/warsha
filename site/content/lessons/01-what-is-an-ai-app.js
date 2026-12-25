export default {
  id: 'what-is-an-ai-app',
  minutes: 4,
  title: { ar: 'ما هو تطبيق الذكاء الاصطناعي؟', en: 'What is an AI app?' },
  goal: {
    ar: 'أن تعرف الأجزاء الخمسة لأي تطبيق ذكاء اصطناعي، وأيها ستصنعه بيدك.',
    en: 'Know the five parts of any AI app, and which of them you will make yourself.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'تخيل موظفاً جديداً في مقهى. قرأ كتباً كثيرة، ويتكلم بطلاقة، لكنه لا يعرف مقهاك: لا أسعارك ولا مواعيدك. وإذا سأله زبون عن شيء لا يعرفه فقد يخترع جواباً مهذباً ومقنعاً.\n\nهذا الموظف هو **النموذج**: برنامج تدرّب على كميات ضخمة من النصوص، فصار يكتب كلاماً يناسب ما تسأله عنه. في ورشة نستعمل نماذج `Gemini` من `Google`.\n\nأما **التطبيق** فهو كل ما تضعه أنت حول هذا الموظف: التعليمات، والمعلومات، والمراجعة، والواجهة التي يراها الناس.',
        en: 'Picture a new employee in a café. They have read a great deal and speak well, but they do not know your café: not your prices, not your opening hours. Ask them something they do not know and they may invent a polite, convincing answer.\n\nThat employee is the **model**: a program trained on huge amounts of text until it could write words that suit what you ask. In Warsha we use the Gemini models from Google.\n\nThe **app** is everything you put around that employee: the instructions, the facts, the checking, and the page people see.',
      },
    },
    {
      type: 'text',
      text: {
        ar: 'يمر كل سؤال بخمس محطات:\n\n**السؤال** ← **القواعد** ← **النموذج** ← **الفحص** ← **الشاشة**',
        en: 'Every question makes the same trip through five stops:\n\n**Question** → **Rules** → **Model** → **Check** → **Screen**',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'السؤال', en: 'Question' },
          text: {
            ar: 'يكتب الزبون: «هل تفتحون يوم الجمعة؟». قد يكون السؤال كلاماً أو صورة أو تسجيلاً صوتياً.',
            en: 'A customer writes: “Are you open on Friday?” It could also be a photo or a voice recording.',
          },
        },
        {
          title: { ar: 'القواعد', en: 'Rules' },
          text: {
            ar: 'يضيف تطبيقك تعليماتك قبل السؤال: من هو المساعد، وما المعلومات المسموح بها، وماذا يقول إذا لم يعرف. الزبون لا يرى هذه القواعد.',
            en: 'Your app adds your instructions before the question: who the assistant is, which facts it may use, and what to say when it does not know. The customer does not see them.',
          },
        },
        {
          title: { ar: 'النموذج', en: 'Model' },
          text: {
            ar: 'يسافر الاثنان معاً عبر الإنترنت إلى `Google`، فيكتب النموذج رداً.',
            en: 'Both travel over the internet to Google, and the model writes a reply.',
          },
        },
        {
          title: { ar: 'الفحص', en: 'Check' },
          text: {
            ar: 'يعود الرد إلى تطبيقك فيفحصه: هل وصل كاملاً؟ هل الأرقام معقولة؟ هل ذكر شيئاً غير موجود؟',
            en: 'The reply comes back and your app checks it. Is it complete? Are the numbers sensible? Does it mention something that does not exist?',
          },
        },
        {
          title: { ar: 'الشاشة', en: 'Screen' },
          text: {
            ar: 'يظهر الرد للزبون بطريقة آمنة وواضحة، ومعه تنبيه بأن الذكاء الاصطناعي كتبه وقد يخطئ.',
            en: 'The customer sees the reply, shown safely and clearly, with a note that AI wrote it and can be wrong.',
          },
        },
      ],
    },
    {
      type: 'text',
      text: {
        ar: 'لاحظ أن النموذج محطة واحدة من خمس. الأربع الباقية من عملك أنت، وفيها يظهر الفرق بين تطبيق يعتمد عليه الناس وتطبيق يجربونه مرة ثم يتركونه.',
        en: 'Notice that the model is one stop out of five. The other four are your work, and they decide whether people rely on your app or try it once and leave.',
      },
    },
    {
      type: 'compare',
      bad: {
        label: { ar: 'نموذج وحده', en: 'A model on its own' },
        text: {
          ar: 'سؤال: بكم القهوة عندكم؟\nجواب: سعر القهوة عندنا ثلاثة ريالات.\nمن أين جاء بهذا الرقم؟ لا أحد يعرف.',
          en: 'Question: How much is your coffee?\nAnswer: Our coffee is 3 rials.\nWhere did that number come from? Nobody knows.',
        },
      },
      good: {
        label: { ar: 'نموذج داخل تطبيقك', en: 'A model inside your app' },
        text: {
          ar: 'سؤال: بكم القهوة عندكم؟\nجواب: القهوة السوداء بريال واحد.\nالرقم من القائمة التي كتبتها أنت.',
          en: 'Question: How much is your coffee?\nAnswer: Black coffee is 1 rial.\nThe number comes from the list you wrote.',
        },
      },
    },
    {
      type: 'warning',
      text: {
        ar: 'النموذج لا يعرف أنه مخطئ. يكتب الجواب الخاطئ بالثقة نفسها التي يكتب بها الصحيح. لذلك توجد محطة الفحص، ولذلك نترك له دائماً أن يقول «لا أعرف».',
        en: 'A model does not know when it is wrong. It writes a false answer with the same confidence as a true one. That is why there is a check, and why we always let it say “I do not know”.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'الفكرة الأولى الناجحة صغيرة في الغالب. «مساعد يجيب عن أسئلة محل خالتي» أفضل بداية من «مساعد يعرف كل شيء».',
        en: 'A good first idea is usually small. “An assistant that answers questions about my aunt’s shop” is a better start than “an assistant that knows everything”.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'أجاب المساعد بسعر غير موجود في قائمتك. أي محطة تصلحها أولاً؟',
        en: 'The assistant gave a price that is not on your list. Which stop do you fix first?',
      },
      options: [
        { ar: 'الشاشة: أكبّر الخط', en: 'Screen: make the text larger' },
        { ar: 'القواعد: أعطيه القائمة وأطلب ألا يخمن', en: 'Rules: give it the list and tell it not to guess' },
        { ar: 'السؤال: أطلب من الزبون أن يسأل بطريقة أخرى', en: 'Question: ask the customer to reword it' },
      ],
      answer: 1,
      why: {
        ar: 'النموذج لا يعرف أسعارك إلا إذا أعطيته إياها. وبعد إصلاح القواعد تضيف محطة الفحص ليتأكد الكود من السعر.',
        en: 'The model only knows your prices if you give them to it. After fixing the rules, the check can confirm the price in code.',
      },
    },
    {
      question: { ar: 'لماذا نحتاج إلى الفحص إذا كان النموذج ذكياً؟', en: 'Why do we need a check if the model is so capable?' },
      options: [
        { ar: 'لأن الفحص يجعل الرد أسرع', en: 'Because checking makes the reply faster' },
        { ar: 'لأن `Google` تشترط ذلك على كل طلب', en: 'Because Google requires it for each request' },
        { ar: 'لأنه قد يخطئ بثقة ولا ينتبه', en: 'Because it can be wrong, confidently, without noticing' },
      ],
      answer: 2,
      why: {
        ar: 'نبرة الرد لا تدل على صحته. التأكد عمل التطبيق.',
        en: 'The tone of a reply says nothing about whether it is true. Making sure is the job of the app.',
      },
    },
  ],
  tryIt: { route: 'apps', label: { ar: 'تصفّح التطبيقات الجاهزة وابحث عن المحطات الخمس', en: 'Browse the ready apps and look for the five stops' } },
};
