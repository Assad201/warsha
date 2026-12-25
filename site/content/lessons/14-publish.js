export default {
  id: 'publish',
  minutes: 8,
  title: { ar: 'انشر تطبيقك', en: 'Publish your app' },
  goal: {
    ar: 'أن يصبح لتطبيقك رابط ترسله إلى الناس، دون أن تكشف مفتاحك.',
    en: 'Give your app a link you can send to people, without exposing your key.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'تطبيقك الآن ملف واحد على جهازك. النشر معناه أن تضعه على حاسوب متصل بالإنترنت دائماً، فيفتحه أي شخص من رابط.\n\nسنستعمل `GitHub Pages`، وهي خدمة مجانية تنشر الصفحات من **مستودع** عام، أي مجلد على موقع `GitHub` يستطيع الجميع أن يروه.',
        en: 'Your app is one file on your own device. Publishing means putting it on a computer that is always online, so that anyone can open it from a link.\n\nWe will use GitHub Pages, a free service that publishes pages from a public **repository**, which is a folder on GitHub that everyone can see.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'جهّز الملف', en: 'Prepare the file' },
          text: {
            ar: 'في صفحة «عدّل تطبيقاً» افتح قسم النشر، وحمّل التطبيق باسم `index.html`. بهذا الاسم تعرف الخدمة أنه الصفحة الأولى.',
            en: 'On the “Change an app” page open the part about publishing and download the app as `index.html`. That name tells the service it is the front page.',
          },
        },
        {
          title: { ar: 'أنشئ مستودعاً', en: 'Create a repository' },
          text: {
            ar: 'افتح حساباً في [GitHub](https://github.com)، ثم اختر `New repository`، وأعطه اسماً قصيراً بحروف إنجليزية، واجعله `Public`، وفعّل `Add README`.',
            en: 'Open an account on [GitHub](https://github.com), choose **New repository**, give it a short name, make it **Public** and turn on **Add README**.',
          },
        },
        {
          title: { ar: 'ارفع الملف', en: 'Upload the file' },
          text: {
            ar: 'اختر `Add file` ثم `Upload files`، واسحب `index.html` إلى الصفحة، ثم اضغط `Commit changes`.',
            en: 'Choose **Add file**, then **Upload files**, drag `index.html` onto the page and press **Commit changes**.',
          },
        },
        {
          title: { ar: 'شغّل النشر', en: 'Turn on publishing' },
          text: {
            ar: 'افتح `Settings` ثم `Pages`. عند `Branch` اختر `main` واضغط `Save`.',
            en: 'Open **Settings**, then **Pages**. Under **Branch** choose `main` and press **Save**.',
          },
        },
        {
          title: { ar: 'افتح الرابط', en: 'Open the link' },
          text: {
            ar: 'انتظر بضع دقائق ثم أعد تحميل الصفحة نفسها، وسيظهر رابط يشبه `https://name.github.io/app/`. افتحه من هاتفك.',
            en: 'Wait a few minutes and reload the same page. A link like `https://name.github.io/app/` appears. Open it on your phone.',
          },
        },
      ],
    },
    {
      type: 'warning',
      text: {
        ar: 'كل ما في الصفحة المنشورة يستطيع أي زائر أن يقرأه، حتى لو لم يظهر على الشاشة. لا تكتب فيها مفتاحك أبداً. ومن وضعه بالخطأ فليحذف المفتاح نفسه من `AI Studio`، فحذفه من الملف لا يكفي لأن `GitHub` يحتفظ بالنسخ القديمة.',
        en: 'Any visitor can read everything in a published page, even what is not visible on screen. Never write your key in it. If you did so by mistake, delete the key itself in AI Studio. Removing it from the file is not enough, because GitHub keeps the old versions.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**من أين يأتي المفتاح إذن؟**\n\nأمامك طريقان:\n\n- **كل مستخدم بمفتاحه.** يفتح التطبيق في وضع التجربة، ومن أراد النموذج الحقيقي الصق مفتاحه. لا تحتاج إلى شيء، والحصة حصته. هذا يناسب البداية ومشاركة الأصدقاء.\n- **خادم صغير يحمل مفتاحك.** الخادم برنامج يعمل على حاسوب بعيد. يكلمه تطبيقك، فيضيف هو المفتاح ويسأل `Google`. لا يرى الزائر المفتاح، لكن الجميع يستهلكون حصتك أنت.\n\nالطريق الثاني لمن يعدّل الكود في مجلد المشروع، لا في الملف الجاهز الذي حمّلته. وتجد خوادم مكتوبة ومعها شرحها في مجلد `deploy` في مشروع ورشة.',
        en: '**Then where does the key come from?**\n\nThere are two ways:\n\n- **Each person brings a key.** The app opens in demo mode, and anyone who wants the real model pastes their own. You need nothing else, and the quota is theirs. This suits a first app and sharing with friends.\n- **A small server holds your key.** A server is a program on a distant computer. Your app talks to it, and it adds the key and asks Google. Visitors never see the key, but everyone uses up your quota.\n\nThe second way is for people who edit the code in the project folder, not in the single file they downloaded. The `deploy` folder of the Warsha project has servers already written, with instructions.',
      },
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI, explain, fill, h, richText, t } from './warsha.js';

const ai = createAI({ proxyUrl: 'https://my-server.example' });
const answer = h('div', { role: 'status' });

async function ask() {
  try {
    fill(answer, richText(await ai.text({ prompt: 'Say hello in Arabic.' })));
  } catch (error) {
    fill(answer, explain(error));
  }
}

const button = h('button', { class: 'w-btn', onclick: ask }, t({ ar: 'سلّم علي', en: 'Say hello' }));

fill(document.querySelector('#app'), button, answer);`,
      note: {
        ar: 'ضع عنوان خادمك في `proxyUrl` بدلاً من هذا العنوان. لا يوجد مفتاح في الكود، ولا صندوق للمفتاح. وأضف العنوان نفسه إلى سطر `connect-src` في `index.html`، وإلا منع المتصفح الاتصال به.',
        en: 'Put your server’s address in `proxyUrl` in place of this one. There is no key in the code and no key panel. Add the same address to the `connect-src` line in `index.html`, or the browser will block the connection.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'خادمك باب مفتوح على حصتك. خوادم ورشة تعدّ طلبات كل زائر، ولا تقبل إلا المواقع التي تكتبها أنت في `ALLOWED_ORIGINS`. راجع هذه الإعدادات قبل أن تعلن الرابط.',
        en: 'Your server is a door to your quota. The Warsha servers count each visitor’s requests and accept only the sites you list in `ALLOWED_ORIGINS`. Look over those settings before you share the link.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**قبل أن ترسل الرابط**\n\n- فتحته من هاتف لم يفتحه من قبل، ومن متصفح آخر.\n- جرّبته دون مفتاح، ووجدت عبارة تقول إن الأجوبة تجريبية.\n- كتبت سؤالاً فارغاً، وسؤالاً طويلاً جداً، وسؤالاً ليس له جواب.\n- قطعت الإنترنت أثناء الرد، فظهرت رسالة مفهومة ولم يضِع ما كتبته.\n- ضغطت زر الإيقاف فتوقف.\n- بحثت في الملف عن أول عشرة حروف من مفتاحي فلم أجدها.\n- يقول التطبيق إن الذكاء الاصطناعي قد يخطئ، ويطلب ألا تُرسل بيانات خاصة.\n- كل صورة وصوت فيه أملك حق نشره، وكتبت مصدره.\n- أعطيته لشخص لم يره من قبل، وسكتُّ وأنا أراقبه يستعمله.\n\nالبند الأخير أصعبها وأنفعها. حيث يتوقف صديقك محتاراً يوجد شيء تصلحه.',
        en: '**Before you send the link**\n\n- I opened it on a phone that had never opened it, and in another browser.\n- I tried it without a key and saw that the answers are marked as examples.\n- I sent an empty question, a very long one, and one with no answer.\n- I cut the internet in the middle of a reply, saw a clear message, and lost nothing I had typed.\n- I pressed Stop and it stopped.\n- I searched the file for the first ten letters of my key and did not find them.\n- The app says that AI can be wrong and asks people not to send private details.\n- I have the right to publish every picture and sound in it, and I named the source.\n- I gave it to someone who had never seen it, and stayed quiet while they used it.\n\nThe last one is the hardest and the most useful. Wherever your friend hesitates, there is something to fix.',
      },
    },
    {
      type: 'warning',
      text: {
        ar: 'تذكّر شروط الدرس الثاني: ليس لمن هم دون 18، والخطة المدفوعة لازمة إذا أتحت التطبيق لمستخدمين في المنطقة الاقتصادية الأوروبية أو سويسرا أو بريطانيا.',
        en: 'Remember the conditions from lesson two: not for people under 18, and the paid plan is required if you offer the app to users in the European Economic Area, Switzerland or the UK.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'نشرت صفحة فيها مفتاحك، ثم حذفته من الملف بعد ساعة. هل أنت في أمان؟',
        en: 'You published a page with your key in it and removed it an hour later. Are you safe?',
      },
      options: [
        { ar: 'نعم، لم يعد في الصفحة', en: 'Yes, it is no longer in the page' },
        { ar: 'لا، يجب حذف المفتاح نفسه وإنشاء غيره', en: 'No, the key itself must be deleted and replaced' },
        { ar: 'نعم، إذا كان عدد الزوار قليلاً', en: 'Yes, if there were few visitors' },
      ],
      answer: 1,
      why: {
        ar: 'النسخة القديمة محفوظة في تاريخ المستودع، وقد نسخها أحد. لا أمان إلا بحذف المفتاح نفسه، فلا ينفع من نسخه.',
        en: 'The old version is still in the repository’s history and may have been copied. Only a deleted key is of no use to anyone.',
      },
    },
    {
      question: {
        ar: 'اخترت الخادم الصغير وأعلنت الرابط لآلاف الناس. ما الذي ينتهي أولاً؟',
        en: 'You chose the small server and shared the link with thousands of people. What runs out first?',
      },
      options: [
        { ar: 'حصتك أنت، لأن كل الطلبات بمفتاحك', en: 'Your quota, because every request uses your key' },
        { ar: 'حصة كل زائر على حدة', en: 'Each visitor’s own quota' },
        { ar: 'لا شيء، فالخادم يزيد الحصة', en: 'Nothing, because a server adds quota' },
      ],
      answer: 0,
      why: {
        ar: 'الخادم يخفي المفتاح ولا يزيد الحصة. لذلك تحتاج إلى حد لكل زائر.',
        en: 'A server hides the key. It does not add quota. That is why you need a limit for each visitor.',
      },
    },
    {
      question: {
        ar: 'ما أفضل اختبار قبل النشر من هذه الثلاثة؟',
        en: 'Which of these is the best test before publishing?',
      },
      options: [
        { ar: 'أن أسأله السؤال الذي أعرف أنه ينجح', en: 'Ask it the question I know works' },
        { ar: 'أن أسأل النموذج هل التطبيق جيد', en: 'Ask the model whether the app is good' },
        { ar: 'أن يستعمله شخص جديد وأنا أراقب صامتاً', en: 'Let a new person use it while I watch in silence' },
      ],
      answer: 2,
      why: {
        ar: 'أنت تعرف أين تضغط، ولذلك لا ترى ما يربك غيرك.',
        en: 'You know where to press, so you cannot see what confuses others.',
      },
    },
  ],
  tryIt: { route: 'build', label: { ar: 'اختر قالباً وابنِ التطبيق الذي ستنشره', en: 'Choose a template and build the app you will publish' } },
};
