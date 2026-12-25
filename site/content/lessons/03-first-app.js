export default {
  id: 'first-app',
  minutes: 5,
  title: { ar: 'تطبيقك الأول في خمس دقائق', en: 'Your first app in five minutes' },
  goal: {
    ar: 'أن تخرج من هذا الدرس بتطبيق محادثة يحمل اسمك ومعلوماتك، دون مفتاح ودون كتابة كود.',
    en: 'Leave this lesson with a chat app that has your name and your facts, with no key and no code.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'لن نبدأ من صفحة فارغة. عندنا تطبيق محادثة جاهز، وسنغيّر فيه ما يجعله لك. **القالب** تطبيق كامل تركنا فيه خانات تملؤها أنت، مثل استمارة.\n\nاختر الآن شيئاً تعرفه جيداً: محل لأحد أقاربك، أو فريق كرة في الحي، أو رحلة تنظمها لأصدقائك. سنستعمل هنا محل عطور صغيراً اسمه «مسك».',
        en: 'We will not start from an empty page. There is a chat app ready, and you will change what makes it yours. A **template** is a complete app with blanks for you to fill in, like a form.\n\nPick something you know well: a relative’s shop, the local football team, a trip you are planning for friends. Our example is a small perfume shop called Musk.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'افتح قالب المحادثة', en: 'Open the chat template' },
          text: {
            ar: 'اضغط الزر في آخر هذا الدرس. ستجد الخانات، ومعها معاينة حية تتغير وأنت تكتب.',
            en: 'Press the button at the end of this lesson. You will see the blanks, with a live preview that changes as you type.',
          },
        },
        {
          title: { ar: 'سمِّ التطبيق واختر لونه', en: 'Name it and pick a colour' },
          text: {
            ar: 'اسم قصير يكفي: «مساعد مسك».',
            en: 'A short name is enough: Musk assistant.',
          },
        },
        {
          title: { ar: 'اكتب من هو المساعد', en: 'Say who the assistant is' },
          text: {
            ar: 'سطر أو سطران: «أنت بائع لطيف في محل عطور صغير. تتكلم باختصار ولا تلحّ على الزبون».',
            en: 'One or two lines: “You are a friendly seller in a small perfume shop. Keep it short and never push the customer.”',
          },
        },
        {
          title: { ar: 'اكتب ما يعرفه', en: 'Write what it knows' },
          text: {
            ar: 'ضع كل معلومة في سطر: مواعيد العمل، والأسعار، وطريقة التوصيل. ما لا تكتبه هنا لن يعرفه المساعد.',
            en: 'Put each fact on its own line: opening hours, prices, delivery. What you leave out, the assistant will not know.',
          },
        },
        {
          title: { ar: 'جرّب المعاينة', en: 'Try the preview' },
          text: {
            ar: 'أرسل سؤالاً. سيأتيك رد مكتوب عليه أنه تجريبي، ومعه المعلومات التي كتبتها.',
            en: 'Send a question. You get a reply marked as an example, with the facts you wrote.',
          },
        },
        {
          title: { ar: 'حمّل التطبيق', en: 'Download it' },
          text: {
            ar: 'يصلك ملف واحد ينتهي اسمه بـ `.html`، وهو نوع الملفات الذي تفتحه المتصفحات. اضغط عليه مرتين فيعمل.',
            en: 'You get a single file whose name ends in `.html`, the kind of file that browsers open. Double-click it and it runs.',
          },
        },
      ],
    },
    {
      type: 'compare',
      bad: {
        label: { ar: 'معلومات تفتح باب التخمين', en: 'Facts that invite guessing' },
        text: {
          ar: 'محل عطور ممتاز بأسعار مناسبة، ونوصل إلى أغلب المناطق.',
          en: 'An excellent perfume shop with good prices. We deliver to most areas.',
        },
      },
      good: {
        label: { ar: 'معلومات تصلح للجواب', en: 'Facts that can answer a question' },
        text: {
          ar: 'نفتح من 4 عصراً إلى 10 مساءً، والجمعة إجازة.\nعطر العود 50 مل بـ 12 ريالاً.\nالتوصيل داخل المدينة فقط، بريالين.',
          en: 'Open 4 pm to 10 pm. Closed on Friday.\nOud perfume, 50 ml, is 12 rials.\nDelivery inside the city only, for 2 rials.',
        },
      },
    },
    {
      type: 'text',
      text: {
        ar: '**ماذا يحدث في وضع التجربة؟**\n\nلا يُرسل أي شيء إلى النموذج. الرد الذي تراه مكتوب مسبقاً داخل القالب، والغرض منه أن ترى شكل التطبيق وتجرب أزراره. المعاينة تبقى دائماً في هذا الوضع. لتسمع النموذج الحقيقي افتح الملف الذي حمّلته، وأضف مفتاحك في أسفل الصفحة. لن تحتاج إلى تغيير أي شيء آخر.',
        en: '**What happens in demo mode?**\n\nNothing is sent to a model. The reply you see was written in advance inside the template, so that you can see the app and try its buttons. The preview always stays in this mode. To hear from the real model, open the file you downloaded and add your key at the bottom of the page. Nothing else has to change.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'بعد إضافة المفتاح جرّب سؤالاً ليس له جواب في معلوماتك: «هل عندكم بخور؟». الجواب الجيد هنا أن يقول المساعد إنه لا يعرف.',
        en: 'Once you add a key, ask something your facts do not cover: “Do you sell incense?” The good answer here is that it does not know.',
      },
    },
    {
      type: 'warning',
      text: {
        ar: 'لتعديل التطبيق ارجع إلى صفحة «عدّل تطبيقاً» وحمّله من جديد. لا تعدّل الكود داخل الملف الذي حمّلته، فالمتصفح يشغّل فيه الكود الأصلي وحده ويرفض أي تغيير. هذا قفل يحمي من يستعمل تطبيقك.',
        en: 'To change the app, go back to the “Change an app” page and download it again. Do not edit the code inside the downloaded file: the browser runs only the original code there and refuses anything changed. That lock protects the people who use your app.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'أي سطر أنفع في خانة «ماذا يعرف؟»',
        en: 'Which line is most useful under “What does it know?”',
      },
      options: [
        { ar: 'خدمتنا سريعة ومميزة', en: 'Our service is fast and special' },
        { ar: 'نسلّم الطلبات خلال يومين، عدا الجمعة', en: 'Orders arrive within two days, except on Friday' },
        { ar: 'زبائننا يحبوننا', en: 'Our customers love us' },
      ],
      answer: 1,
      why: {
        ar: 'المعلومة النافعة تجيب عن سؤال حقيقي. الوصف العام يترك النموذج يخمن التفاصيل.',
        en: 'A useful fact answers a real question. General praise leaves the model to guess the details.',
      },
    },
    {
      question: {
        ar: 'سألت المعاينة ووصلك رد دون أن تضيف مفتاحاً. من كتب الرد؟',
        en: 'You asked the preview something and got a reply without adding a key. Who wrote it?',
      },
      options: [
        { ar: 'نحن، قبل أن تسأل', en: 'We did, before you asked' },
        { ar: 'نموذج مجاني لا يحتاج إلى مفتاح', en: 'A free model that needs no key' },
        { ar: 'متصفحك', en: 'Your browser' },
      ],
      answer: 0,
      why: {
        ar: 'وضع التجربة يعرض أمثلة مكتوبة مسبقاً، ولذلك عليها عبارة تقول إنها تجريبية.',
        en: 'Demo mode shows examples written in advance, which is why they say so.',
      },
    },
  ],
  tryIt: { route: 'build/chat', label: { ar: 'ابنِ مساعدك الآن', en: 'Build your assistant now' } },
};
