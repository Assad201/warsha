export default {
  id: 'your-key',
  minutes: 5,
  title: { ar: 'مفتاحك المجاني وشروطه', en: 'Your free key and its conditions' },
  goal: {
    ar: 'أن تنشئ مفتاحاً مجانياً، وتعرف قبل ذلك ماذا توافق عليه.',
    en: 'Create a free key, and know what you are agreeing to before you do.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'حتى يكلّم تطبيقك نموذج `Gemini` يحتاج إلى **مفتاح**. المفتاح سطر طويل من الحروف والأرقام، تعرف به `Google` أن الطلب جاء منك. هو أقرب إلى بطاقة عضوية في مكتبة: من يحملها يستعير باسمك ومن حصتك.\n\nالمفتاح المجاني لا يحتاج إلى بطاقة بنكية. وتستطيع أن تكمل دروساً كثيرة من دونه، لأن تطبيقات ورشة كلها تعمل في **وضع التجربة** بأجوبة مكتوبة مسبقاً.',
        en: 'For your app to talk to Gemini it needs a **key**. A key is a long line of letters and numbers that tells Google the request is yours. Think of a library card: whoever holds it borrows in your name and from your allowance.\n\nA free key needs no bank card. You can also get a long way without one, because every Warsha app has a **demo mode** with answers written in advance.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**اقرأ هذه الشروط أولاً**\n\n- **العمر:** يجب أن يكون عمرك 18 سنة أو أكثر. ولا يجوز أن تصنع بهذه الخدمة تطبيقاً موجهاً لمن هم دون 18، أو يُتوقع أن يستعملوه.\n- **ما ترسله:** في الخطة المجانية تستعمل `Google` أسئلتك والأجوبة لتحسين خدماتها، وقد يقرؤها بشر. لا ترسل أسراراً ولا بيانات شخصية، لا عنك ولا عن غيرك.\n- **البلد:** الخدمة متاحة في بلدان كثيرة، لا في كل البلدان. وإذا كان بين مستعملي تطبيقك أحد في المنطقة الاقتصادية الأوروبية أو سويسرا أو بريطانيا، فالشروط تطلب الخطة المدفوعة.\n- **الصحة:** تمنع الشروط استعمال الخدمة لتقديم نصيحة طبية.\n\nالنص الكامل في [شروط الخدمة](https://aistudio.google.com/docs/terms)، وهو المرجع إذا تغيّر شيء مما كتبناه هنا.',
        en: '**Read these conditions first**\n\n- **Age:** you must be 18 or older. You may not use this service in an app that is aimed at people under 18 or that they are likely to use.\n- **What you send:** on the free plan Google uses your questions and the answers to improve its products, and people may read them. Do not send secrets or personal details, yours or anyone else’s.\n- **Country:** the service works in many countries but not all. If your app is offered to people in the European Economic Area, Switzerland or the UK, the terms require the paid plan.\n- **Health:** the terms do not allow using the service to give medical advice.\n\nThe full text is in the [terms of service](https://aistudio.google.com/docs/terms). If anything changes, trust that page over ours.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'افتح صفحة المفاتيح', en: 'Open the keys page' },
          text: {
            ar: 'ادخل إلى [صفحة المفاتيح في Google AI Studio](https://aistudio.google.com/apikey) بحساب `Google` ووافق على الشروط إن كانت تناسبك.',
            en: 'Go to the [keys page in Google AI Studio](https://aistudio.google.com/apikey), sign in with a Google account, and accept the terms if they suit you.',
          },
        },
        {
          title: { ar: 'أنشئ المفتاح', en: 'Create the key' },
          text: {
            ar: 'قد تجد مفتاحاً جاهزاً في حسابك الجديد. إن لم تجده فاضغط `Create API key`.',
            en: 'A new account may already have one. If not, press **Create API key**.',
          },
        },
        {
          title: { ar: 'انسخه كاملاً', en: 'Copy all of it' },
          text: {
            ar: 'المفاتيح الجديدة تبدأ بـ `AQ.` والأقدم منها تبدأ بـ `AIza`. استعمل زر النسخ حتى لا يسقط منه حرف.',
            en: 'New keys start with `AQ.` and older ones with `AIza`. Use the copy button so that no character is lost.',
          },
        },
        {
          title: { ar: 'افحصه عندنا', en: 'Check it here' },
          text: {
            ar: 'الصقه في صفحة «طبيب المفتاح». الفحص الأول يقرأ قائمة النماذج فقط. وبعده فحص ثانٍ تختاره أنت، يطلب من النموذج جملة قصيرة ليتأكد أن حصتك تعمل.',
            en: 'Paste it into the Key doctor page. The first check only reads the list of models. A second one, if you choose it, asks for a short sentence to confirm that your quota works.',
          },
        },
      ],
    },
    {
      type: 'tip',
      text: {
        ar: 'رُفض المفتاح وقد أنشأته الآن؟ انتظر دقيقة ثم حاول مرة أخرى. المفتاح الجديد يحتاج أحياناً إلى وقت قصير حتى يعمل.',
        en: 'Was a brand new key refused? Wait a minute and try again. A new key sometimes needs a moment before it works.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**أين يذهب المفتاح بعد لصقه؟**\n\nيبقى في متصفحك، ويُرسل إلى `Google` وحدها مع كل طلب. ليس لورشة خادم يستقبله. وإذا كنت على جهاز ليس لك فأزل علامة «تذكّره على هذا الجهاز»، فيُنسى المفتاح عند إغلاق الصفحة.',
        en: '**Where does the key go after you paste it?**\n\nIt stays in your browser and is sent only to Google with each request. Warsha has no server that receives it. On a device that is not yours, clear “Remember it on this device” and the key is forgotten when the page closes.',
      },
    },
    {
      type: 'warning',
      text: {
        ar: 'لا ترسل مفتاحك لأحد، ولا تتركه في لقطة شاشة، ولا تكتبه داخل صفحة ستنشرها. من يحصل عليه يستهلك حصتك. وإن تسرّب فأنشئ مفتاحاً جديداً ثم احذف القديم من الصفحة نفسها.',
        en: 'Do not send your key to anyone, leave it in a screenshot, or write it into a page you will publish. Whoever has it can use up your quota. If it leaks, create a new key and then delete the old one on the same page.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'تريد أن تجرب تطبيق تلخيص بالخطة المجانية. أي نص ترسله؟',
        en: 'You want to try a summary app on the free plan. Which text do you send?',
      },
      options: [
        { ar: 'مقالاً منشوراً عن تاريخ القهوة', en: 'A published article about the history of coffee' },
        { ar: 'تقريراً طبياً لوالدك', en: 'Your father’s medical report' },
        { ar: 'عقد عمل فيه أسماء ورواتب', en: 'A work contract with names and salaries' },
      ],
      answer: 0,
      why: {
        ar: 'ما ترسله في الخطة المجانية قد يقرؤه بشر ويُستعمل لتحسين الخدمة. جرّب بنصوص عامة لا تخص أحداً.',
        en: 'What you send on the free plan may be read by people and used to improve the service. Test with public text that is not about anyone.',
      },
    },
    {
      question: {
        ar: 'صديقك يريد تجربة تطبيقك وليس عنده مفتاح. ما الأفضل؟',
        en: 'A friend wants to try your app and has no key. What is best?',
      },
      options: [
        { ar: 'أرسل له مفتاحي في رسالة خاصة', en: 'Send them my key in a private message' },
        { ar: 'أكتب مفتاحي داخل الصفحة', en: 'Write my key into the page' },
        { ar: 'يجرب وضع التجربة، ثم ينشئ مفتاحه', en: 'They use demo mode, then create their own key' },
      ],
      answer: 2,
      why: {
        ar: 'وضع التجربة لا يحتاج إلى شيء، وإنشاء مفتاح مجاني لا يكلفه مالاً. أما مفتاحك فيبقى لك.',
        en: 'Demo mode needs nothing, and a free key costs them no money. Your key stays yours.',
      },
    },
    {
      question: {
        ar: 'تريد أن تنشر بالخطة المجانية تطبيقاً لطلاب الابتدائية. هل يجوز؟',
        en: 'You want to publish an app for primary school pupils on the free plan. Is that allowed?',
      },
      options: [
        { ar: 'نعم، ما دام تعليمياً', en: 'Yes, because it is educational' },
        { ar: 'لا، الشروط تمنع التطبيقات الموجهة لمن هم دون 18', en: 'No, the terms forbid apps aimed at people under 18' },
        { ar: 'نعم، إذا كان بلا إعلانات', en: 'Yes, if it has no adverts' },
      ],
      answer: 1,
      why: {
        ar: 'المنع يخص الجمهور لا الغرض. تستطيع أن تصنع أداة يستعملها المعلم نفسه بدلاً من ذلك.',
        en: 'The rule is about who uses it, not why. You could build a tool for the teacher instead.',
      },
    },
  ],
  tryIt: { route: 'doctor', label: { ar: 'افحص مفتاحك', en: 'Check your key' } },
};
