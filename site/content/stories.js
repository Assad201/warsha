/**
 * Four real projects and what they taught us. Each lesson is a problem, the fix, and what to copy.
 * These texts are shown as plain text, so they hold no Markdown.
 */

const fasaha = {
  id: 'fasaha',
  name: { ar: 'فصاحة', en: 'Fasaha' },
  kind: { ar: 'مدرّب إلقاء وصوت بالعربية', en: 'An Arabic public-speaking and voice coach' },
  summary: {
    ar: 'صفحة ويب وضعناها داخل تطبيق آيفون. تسجّل صوتك وأنت تتكلم، فتقيس الأداء ثم تقترح تمريناً. أصعب ما فيها كان الصوت نفسه.',
    en: 'A web page that we wrapped as an iPhone app. You record yourself speaking, it measures the delivery and suggests an exercise. The hardest part was the sound itself.',
  },
  screens: [
    { ar: 'مستويات التدريب', en: 'Training levels' },
    { ar: 'الاستوديو: تسجيل وقياسات', en: 'Studio: recording and measurements' },
    { ar: 'محادثة مع المدرّب', en: 'Chat with the coach' },
    { ar: 'مواقف تمثيلية', en: 'Role-play conversations' },
    { ar: 'مختبر الصوت', en: 'Voice lab' },
    { ar: 'القصائد', en: 'Poems' },
  ],
  lessons: [
    {
      title: { ar: 'كل متصفح يسجّل بصيغة مختلفة', en: 'Every browser records a different format' },
      problem: {
        ar: 'التسجيل الذي يخرج من متصفح لا يشبه الذي يخرج من غيره. ما ينجح على جهازك قد يفشل على جهاز صديقك.',
        en: 'A recording made in one browser is not the same kind of file as one made in another. What works on your device can fail on a friend’s.',
      },
      fix: {
        ar: 'صرنا نحوّل كل تسجيل قبل إرساله إلى صيغة واحدة: ملف WAV بقناة واحدة و16 ألف عينة في الثانية.\n\nانقل إلى تطبيقك: وحّد شكل الملف عند الباب، ولا تترك هذا العمل للخدمة التي سيصل إليها.',
        en: 'We now convert every recording to one format before sending it: a WAV file with one channel and 16,000 samples a second.\n\nCopy this: make files uniform at the door. Do not leave that job to the service that receives them.',
      },
    },
    {
      title: { ar: 'صوت وصل كاملاً ولم يفتحه أي مشغّل', en: 'A complete sound that no player would open' },
      problem: {
        ar: 'بعض الأصوات التي يولّدها النموذج تصل أرقاماً خاماً: الصوت موجود، لكن لا شيء في الملف يخبر المشغّل كيف يقرؤه.',
        en: 'Some generated voices arrive as raw numbers. The sound is all there, but nothing in the file tells a player how to read it.',
      },
      fix: {
        ar: 'أضفنا في أول الملف 44 بايتاً تصف الصوت: سرعته وعدد قنواته وطوله. بعدها فتحته كل المشغّلات.\n\nانقل إلى تطبيقك: افحص بداية الملف أولاً. إن كان يحمل وصفه فاتركه كما هو، وإن كان خاماً فأضف الوصف.',
        en: 'We added 44 bytes at the start that describe the sound: its rate, its channels and its length. After that every player opened it.\n\nCopy this: look at the start of the file first. If the description is there, leave it alone. If the data is raw, add it.',
      },
    },
    {
      title: { ar: 'مفتاح صحيح يرفضه الخادم', en: 'A correct key that the server refuses' },
      problem: {
        ar: 'ينسخ الناس المفتاح من رسالة أو ملاحظة عربية، فتأتي معه علامات خفية تحدد اتجاه الكتابة. المفتاح يبدو سليماً على الشاشة، والخدمة ترفضه.',
        en: 'People copy a key out of an Arabic message or note, and invisible marks that control writing direction come with it. The key looks fine on screen and the service refuses it.',
      },
      fix: {
        ar: 'ننظّف المفتاح من المسافات وعلامات التنصيص والعلامات الخفية قبل حفظه.\n\nانقل إلى تطبيقك: نظّف كل ما يُلصق، ولا تطلب من الناس أن يصلحوا ما لا يرونه.',
        en: 'We strip spaces, quotes and invisible marks from the key before saving it.\n\nCopy this: clean everything that gets pasted. Never ask people to fix something they cannot see.',
      },
    },
    {
      title: { ar: 'نموذج مشغول لا يعني تطبيقاً متوقفاً', en: 'A busy model should not stop the app' },
      problem: {
        ar: 'في ساعات الزحام يرفض النموذج الطلب. لو أعدنا السؤال عليه مرة بعد مرة لانتظر المستخدم دون فائدة.',
        en: 'At busy hours a model turns requests away. Asking the same one again and again only makes the person wait for nothing.',
      },
      fix: {
        ar: 'النموذج الذي يرفض يستريح عشر دقائق، ويجيب نموذج آخر مكانه.\n\nانقل إلى تطبيقك: جهّز قائمة قصيرة من النماذج، وتذكّر من رفض قبل قليل.',
        en: 'A model that refuses rests for ten minutes and another one answers in its place.\n\nCopy this: keep a short list of models, and remember which one refused a moment ago.',
      },
    },
    {
      title: { ar: 'أربع طبقات لبيانات سليمة', en: 'Four layers for sound data' },
      problem: {
        ar: 'تحتاج شاشة القياسات إلى أرقام في أماكن ثابتة. لا يكفي أن نطلبها من النموذج بلطف، فقد يضيف كلاماً حولها أو ينسى خانة.',
        en: 'The measurement screen needs numbers in fixed places. Asking the model nicely is not enough, because it may add chatter around them or forget one.',
      },
      fix: {
        ar: 'استعملنا أربع طبقات: مخطط يحدد الشكل، ثم وصف بالكلمات، ثم قراءة متسامحة تجد البيانات وسط الكلام، ثم فحص أخير للقيم.\n\nانقل إلى تطبيقك: كل طبقة تمسك خطأً لا تراه الأخرى، والفحص الأخير لا يُستغنى عنه.',
        en: 'We use four layers: a schema that fixes the shape, a description in words, a forgiving reader that finds the data inside other text, and a last check on the values.\n\nCopy this: each layer catches what another misses, and the last check is the one you cannot skip.',
      },
    },
    {
      title: { ar: 'إصلاح أفسد كل الأرقام', en: 'A repair that broke every number' },
      problem: {
        ar: 'وضعنا حارساً يعيد كل رقم إلى ما بين 0 و100 لأن الدرجات كذلك. لكنه طُبّق على الأرقام كلها، فتحوّل مرشّح صوت عند 8000 هرتز إلى 100 هرتز. لم يظهر أي خطأ. حتى الاختبار نجح، لأن أرقامه الوهمية كانت كلها صغيرة.',
        en: 'We added a guard that kept every number between 0 and 100, because scores are. It ran on all numbers, so a sound filter set to 8000 Hz quietly became 100 Hz. No error appeared. Even the test passed, because its fake answers were all small.',
      },
      fix: {
        ar: 'كتبنا لكل رقم حدّيه في المخطط نفسه، واختبرنا القيم التي تقع على الحافة.\n\nانقل إلى تطبيقك: لا تضع قاعدة واحدة لكل الأرقام، واختبر أصغر قيمة مسموحة وأكبرها.',
        en: 'We wrote the limits of each number in the schema itself and tested the values at the edges.\n\nCopy this: never use one rule for all numbers, and test the smallest and largest values that are allowed.',
      },
    },
    {
      title: { ar: 'لا تُخفِ الصوت البديل', en: 'Do not hide the backup voice' },
      problem: {
        ar: 'إذا تعذّر الصوت المولّد يمكن أن يقرأ صوت الجهاز بدلاً منه. لو حدث ذلك بصمت لظن المستخدم أن الصوت الرديء هو ما وعدناه به.',
        en: 'When the generated voice fails, the device voice can read instead. If that happens silently, the listener thinks the poorer voice is what we promised.',
      },
      fix: {
        ar: 'نكتب على الشاشة أي صوت يتكلم الآن.\n\nانقل إلى تطبيقك: البديل مفيد ما دام معلناً.',
        en: 'We say on screen which voice is speaking.\n\nCopy this: a backup is a good thing as long as you announce it.',
      },
    },
    {
      title: { ar: 'أبيات لم يقلها أحد', en: 'Verses that nobody wrote' },
      problem: {
        ar: 'إذا طلبت من النموذج بيتاً عن الصبر فقد يؤلف بيتاً وينسبه إلى شاعر معروف. الوزن مقنع والنسبة خاطئة.',
        en: 'Ask a model for a verse about patience and it may write one itself and credit a famous poet. It scans well and the credit is false.',
      },
      fix: {
        ar: 'سمحنا للنموذج أن يقول إنه لم يجد بيتاً، ولا يعرض التطبيق إلا ما هو موجود في مصدر حقيقي.\n\nانقل إلى تطبيقك: اجعل «لم أجد» جواباً مقبولاً، وقارن كل اقتباس بمصدره في الكود.',
        en: 'We let the model say that it found nothing, and the app shows only verses that exist in a real source.\n\nCopy this: make “not found” an acceptable answer, and compare every quotation with its source in code.',
      },
    },
    {
      title: { ar: 'اختبارات لا تستهلك الحصة', en: 'Tests that use no quota' },
      problem: {
        ar: 'لو سألنا النموذج الحقيقي في كل اختبار لانتهت الحصة المجانية قبل أن نفتح التطبيق.',
        en: 'If every test asked the real model, the free quota would be gone before we opened the app.',
      },
      fix: {
        ar: 'تأخذ اختباراتنا ردودها من نموذج وهمي نكتب ردوده بأنفسنا، فلا تستهلك شيئاً.\n\nانقل إلى تطبيقك: اختبر الكود بردود محفوظة، ومنها ردود سيئة: مقطوع وفارغ وناقص. واترك الحصة للناس.',
        en: 'Our tests get their answers from a fake model whose replies we write ourselves, so they cost nothing.\n\nCopy this: test your code with saved replies, and include bad ones: cut off, empty and incomplete. Leave the quota for people.',
      },
    },
    {
      title: { ar: 'عنوان جديد يعني بداية من الصفر', en: 'A new address means starting from zero' },
      problem: {
        ar: 'المتصفح يحفظ تقدّم المستخدم باسم عنوان الصفحة. إذا تغيّر العنوان الذي يفتحه التطبيق من الداخل بدا التقدم المحفوظ كأنه ضاع.',
        en: 'A browser saves progress under the address of the page. If the address inside the app wrapper changes, the saved progress seems to be gone.',
      },
      fix: {
        ar: 'أبقينا العنوان نفسه في كل إصدار.\n\nانقل إلى تطبيقك: اختر عنوان صفحتك قبل النشر ولا تغيّره بعد أن يستعملها الناس.',
        en: 'We keep the same address in every version.\n\nCopy this: choose the address before you publish and leave it alone once people are using it.',
      },
    },
  ],
  template: 'fasaha',
};

const library = {
  id: 'library',
  name: { ar: 'المكتبة', en: 'The library' },
  kind: { ar: 'مكتبة عربية وقارئ كتب', en: 'An Arabic e-library and reader' },
  summary: {
    ar: 'مكتبة تتجول فيها كأنها غرفة، وتقرأ وتكتب ملاحظاتك وتسمع النص وتسأل عنه. القراءة نفسها لا تحتاج إلى مفتاح.',
    en: 'A library you walk through like a room. You read, take notes, listen to the text and ask about it. Reading itself needs no key.',
  },
  screens: [
    { ar: 'غرفة ثلاثية الأبعاد', en: 'A 3D room' },
    { ar: 'القارئ', en: 'The reader' },
    { ar: 'الملاحظات', en: 'Notes' },
    { ar: 'القراءة الصوتية', en: 'Narration' },
    { ar: 'اسأل عن الكتاب', en: 'Ask about the book' },
  ],
  lessons: [
    {
      title: { ar: 'لا يكتب الذكاء الاصطناعي داخل نص له صاحب', en: 'AI never writes inside a text that has an author' },
      problem: {
        ar: 'من السهل أن يُطلب من النموذج إكمال صفحة ناقصة أو تبسيط جملة صعبة. عندها لا يعرف القارئ أي الكلمات للمؤلف وأيها أُضيف.',
        en: 'It is easy to ask a model to complete a missing page or simplify a hard sentence. Then the reader cannot tell which words are the author’s.',
      },
      fix: {
        ar: 'يبقى النص الأصلي كما هو. ما يكتبه النموذج يأتي بعده، منفصلاً وعليه علامة واضحة.\n\nانقل إلى تطبيقك: احفظ الأصل وإضافات النموذج في مكانين مختلفين، لا في نص واحد.',
        en: 'The original text stays as it is. What the model writes comes after it, separate and clearly labelled.\n\nCopy this: store the original and the model’s additions in two places, never in one text.',
      },
    },
    {
      title: { ar: 'متاح للقراءة لا يعني متاحاً للبيع', en: 'Free to read is not free to sell' },
      problem: {
        ar: 'وجود كتاب على الإنترنت مجاناً لا يعني أنك تملك نشره أو بيعه. وقد تكون القصة قديمة، لكن تحقيقها أو ترجمتها حديثة ولها حقوق.',
        en: 'A book that is free online is not yours to publish or sell. A story may be old while its edition or translation is new and protected.',
      },
      fix: {
        ar: 'نعرض مع كل كتاب مصدره وطبعته ورخصته.\n\nانقل إلى تطبيقك: دوّن الرخصة يوم تضيف المادة. البحث عنها بعد شهور أصعب بكثير.',
        en: 'Each book shows its source, its edition and its licence.\n\nCopy this: write the licence down on the day you add the material. Finding it months later is much harder.',
      },
    },
    {
      title: { ar: 'حدّ الدقيقة وحدّ اليوم مشكلتان', en: 'The minute limit and the day limit are two problems' },
      problem: {
        ar: 'كلاهما يصل برقم الخطأ نفسه. لكن الأول يزول بعد لحظات، والثاني لا ينفع معه الانتظار القصير.',
        en: 'Both arrive with the same error number. One goes away in moments. For the other, a short wait does nothing.',
      },
      fix: {
        ar: 'في حدّ الدقيقة ننتظر ثم نعيد المحاولة. في حدّ اليوم نتوقف عن ذلك النموذج ونقول للمستخدم متى تتجدد الحصة. والأعمال التي تجري في الخلفية تستعمل النماذج الخفيفة، لتبقى القوية لأسئلة القارئ.\n\nانقل إلى تطبيقك: اقرأ نص الخطأ ولا تكتف برقمه.',
        en: 'For the minute limit we wait and retry. For the day limit we stop using that model and tell the person when it renews. Background work uses light models, so the strong ones are left for the reader’s questions.\n\nCopy this: read the text of the error and not only its number.',
      },
    },
    {
      title: { ar: 'مهلة للصمت بدل مهلة للرد كله', en: 'A limit on silence, not on the whole reply' },
      problem: {
        ar: 'المهلة الإجمالية تقطع رداً طويلاً وهو يعمل جيداً، وتترك المستخدم ينتظر رداً مات منذ بدايته.',
        en: 'A limit on total time cuts off a long reply that is going well, and still makes you wait for one that died at the start.',
      },
      fix: {
        ar: 'صار العدّاد يبدأ من جديد كلما وصل جزء من الرد. إذا طال الصمت توقفنا.\n\nانقل إلى تطبيقك: اسأل «متى وصل آخر شيء؟» لا «متى بدأنا؟».',
        en: 'The timer now starts again whenever a piece of the reply arrives. If the silence is long, we stop.\n\nCopy this: ask “when did something last arrive?” and not “when did we start?”.',
      },
    },
    {
      title: { ar: 'الجملة نفسها إلى ما لا نهاية', en: 'The same sentence forever' },
      problem: {
        ar: 'يعلق النموذج أحياناً فيكرر جملة واحدة ولا يتوقف، والحصة تنقص مع كل سطر.',
        en: 'Sometimes a model gets stuck and repeats one sentence without end, using up quota with every line.',
      },
      fix: {
        ar: 'نفحص نهاية النص أثناء وصوله. إذا رأينا القطعة نفسها تتكرر أوقفنا الطلب. ونعدّ كل نهاية غير النهاية الطبيعية خطأً، فلا نحفظ نصاً مبتوراً على أنه كامل.\n\nانقل إلى تطبيقك: وصول نص لا يعني وصول النص كله.',
        en: 'We check the end of the text while it arrives and stop when the same piece keeps repeating. We also treat every ending except the normal one as an error, so a cut-off text is never saved as a complete one.\n\nCopy this: getting some text does not mean you got all of it.',
      },
    },
    {
      title: { ar: 'العمل الطويل قطعة بعد قطعة', en: 'Long work, piece by piece' },
      problem: {
        ar: 'إرسال فصل كامل في طلب واحد مغامرة: إذا انقطع الاتصال قرب النهاية ضاع كل شيء.',
        en: 'Sending a whole chapter in one request is a gamble. If the connection drops near the end, everything is lost.',
      },
      fix: {
        ar: 'نقسم النص إلى قطع من بضعة آلاف حرف، ونحفظ كل قطعة حين تنتهي. وإذا احتاج النموذج إلى أدوات يستعين بها سمحنا له بعدد قليل من الجولات ثم يجيب.\n\nانقل إلى تطبيقك: احفظ أولاً بأول، وضع حداً لكل ما يمكن أن يتكرر.',
        en: 'We split the text into pieces of a few thousand characters and save each one when it is done. When the model needs tools, it gets a few rounds at most and then has to answer.\n\nCopy this: save as you go, and put a limit on anything that can repeat.',
      },
    },
    {
      title: { ar: 'العربية أكثر من محاذاة إلى اليمين', en: 'Right-to-left is more than alignment' },
      problem: {
        ar: 'ضبطنا اتجاه الصفحة فانقلب النص، لكن السحب بالإصبع والأسهم والنقر على طرف الصفحة لا تنقلب معه تلقائياً. فالقارئ يسحب ليتقدم فيجد نفسه في الصفحة السابقة.',
        en: 'Setting the page direction flips the text. It does not flip swipes, arrow keys or taps on the page edge. A reader who swipes forward lands on the previous page.',
      },
      fix: {
        ar: 'عكسنا الحركات كلها: الصفحة التالية في العربية إلى اليسار، باللمس وبلوحة المفاتيح.\n\nانقل إلى تطبيقك: جرّب التطبيق بإصبعك باللغتين، ولا تكتف بالنظر إليه.',
        en: 'We mirrored every movement. In Arabic the next page is to the left, for touch and for the keyboard.\n\nCopy this: use the app with your finger in both languages. Looking at it is not enough.',
      },
    },
    {
      title: { ar: 'أين توقف القارئ؟', en: 'Where did the reader stop?' },
      problem: {
        ar: 'رقم الصفحة لا يصلح علامة. إذا كبّر القارئ الخط أو فتح الكتاب على جهاز آخر تغيّرت الصفحات كلها.',
        en: 'A page number is a poor bookmark. A larger font or another screen moves every page.',
      },
      fix: {
        ar: 'نحفظ موضع الحرف داخل النص، ثم نحسب الصفحة منه عند الفتح.\n\nانقل إلى تطبيقك: احفظ ما لا يتغير، واحسب ما يتغير.',
        en: 'We save the position of the character in the text and work out the page when the book opens.\n\nCopy this: save what stays the same and calculate what changes.',
      },
    },
  ],
  template: 'library',
};

const backrooms = {
  id: 'backrooms',
  name: { ar: 'الغرف الخلفية', en: 'Backrooms' },
  kind: { ar: 'لعبة رعب عربية في متاهة', en: 'An Arabic maze horror game' },
  summary: {
    ar: 'لعبة من منظور اللاعب نفسه. بدأت صفحة ويب واحدة، ثم أعدنا بناءها تطبيقاً للهاتف بثلاث مراحل. أكثر دروسها عن الإنصاف: أن تخيف اللاعب دون أن تظلمه.',
    en: 'A first-person game. It began as a single web page and was rebuilt as a phone app with three levels. Most of its lessons are about fairness: how to scare a player without cheating them.',
  },
  screens: [
    { ar: 'القائمة واختيار الصعوبة', en: 'Menu and difficulty' },
    { ar: 'المتاهة', en: 'The maze' },
    { ar: 'الألغاز', en: 'Puzzles' },
    { ar: 'المراحل الثلاث', en: 'Three levels' },
  ],
  lessons: [
    {
      title: { ar: 'المتاهة المثالية مملة', en: 'A perfect maze is a dull one' },
      problem: {
        ar: 'الطريقة المشهورة لتوليد المتاهات تعطي طريقاً واحداً بين كل نقطتين، والباقي طرق مسدودة. إذا لحق بك وحش في ممر مسدود فلا مهرب.',
        en: 'The well-known way to generate a maze leaves exactly one route between any two points. The rest is dead ends, and a monster behind you in a dead end means no escape.',
      },
      fix: {
        ar: 'فتحنا بعض الجدران بعد التوليد، فصارت في المتاهة حلقات تدور فيها وتفلت.\n\nانقل إلى تطبيقك: النتيجة الصحيحة رياضياً ليست دائماً ممتعة. جرّبها لاعباً قبل أن تعتمدها.',
        en: 'We opened some walls after generating it. Now there are loops you can run around to get away.\n\nCopy this: the mathematically neat result is not always fun. Play it before you keep it.',
      },
    },
    {
      title: { ar: 'مفتاح خلف جدار مغلق', en: 'A key behind a sealed wall' },
      problem: {
        ar: 'إذا وضعت الأهداف في أماكن عشوائية فقد يقع أحدها حيث لا يصل اللاعب. سيبحث طويلاً عن شيء لا سبيل إليه.',
        en: 'Put goals in random places and one of them may land where nobody can go. The player will search for a long time for something out of reach.',
      },
      fix: {
        ar: 'يبدأ الكود من مكان اللاعب ويمشي في كل الممرات المفتوحة، ثم لا يضع هدفاً إلا في مكان وصل إليه.\n\nانقل إلى تطبيقك: كل ما يولَّد عشوائياً يحتاج إلى فحص يثبت أنه قابل للحل.',
        en: 'The code starts from the player and walks every open corridor. Goals go only in places it reached.\n\nCopy this: anything generated at random needs a check that proves it can be solved.',
      },
    },
    {
      title: { ar: 'ثلاثة أخطاء لم تظهر على الشاشة', en: 'Three mistakes you could not see' },
      problem: {
        ar: 'في النسخة الأولى كان صوت اليمين يخرج من اليسار. وكانت خطوات الأقدام مربوطة بسرعة رسم الشاشة، فلا تكاد تُسمع. وكان المستوى السهل أصعب من الصعب، لأننا قسمنا على رقم كان يجب أن نضرب فيه.',
        en: 'In the first version, sounds on the right came from the left. Footsteps were tied to how fast the screen was drawn, so they were mostly silent. And easy was harder than hard, because we divided by a number that should have been multiplied.',
      },
      fix: {
        ar: 'جمعنا أرقام الصعوبة في جدول واحد يسهل النظر إليه، وكتبنا اختباراً يتأكد أن كل مستوى أصعب مما قبله. ولم تعد الخطوات مربوطة بسرعة الرسم.\n\nانقل إلى تطبيقك: اجمع الأرقام المهمة في مكان واحد، واختبر معناها لا وجودها فقط.',
        en: 'We put the difficulty numbers in one table that is easy to look at, with a test that each level is harder than the one before. Footsteps no longer depend on how fast the screen is drawn.\n\nCopy this: keep important numbers in one place, and test what they mean and not only that they exist.',
      },
    },
    {
      title: { ar: 'ابدأ من الحل ثم اصنع اللغز', en: 'Start from the answer, then make the puzzle' },
      problem: {
        ar: 'اللغز المولّد عشوائياً قد لا يكون له حل، أو تكون له حلول كثيرة لا تقبل اللعبة إلا واحداً منها.',
        en: 'A random puzzle may have no answer, or several while the game accepts only one.',
      },
      fix: {
        ar: 'نختار الجواب أولاً ثم نبني اللغز حوله، وبعدها يحاول برنامج صغير حلّه ليتأكد.\n\nانقل إلى تطبيقك: ينفع هذا في كل اختبار أو مسابقة. ليكن الجواب معروفاً في الكود قبل أن يظهر السؤال.',
        en: 'We pick the answer first and build the puzzle around it. Then a small program tries to solve it, to be sure.\n\nCopy this: it works for any quiz. Let the code know the answer before the question is shown.',
      },
    },
    {
      title: { ar: 'لاعب آلي ينهي المراحل', en: 'A robot that finishes the levels' },
      problem: {
        ar: 'لا أحد يستطيع أن يلعب ثلاث مراحل كاملة بعد كل تعديل صغير.',
        en: 'Nobody can play three full levels after every small change.',
      },
      fix: {
        ar: 'كتبنا لاعباً آلياً ينهي المراحل داخل الاختبار. إذا علق عرفنا أن شيئاً انكسر.\n\nانقل إلى تطبيقك: اختبر الرحلة كاملة من أول شاشة إلى آخرها، لا الأجزاء وحدها.',
        en: 'We wrote a robot player that finishes the levels inside the test. If it gets stuck, something broke.\n\nCopy this: test the whole trip from the first screen to the last, not just the parts.',
      },
    },
    {
      title: { ar: 'وحش واحد وقاعدة واحدة', en: 'One monster, one rule' },
      problem: {
        ar: 'إذا خسر اللاعب ولم يفهم السبب فلن يخاف في المرة القادمة، بل سيغضب ويغلق اللعبة.',
        en: 'A player who loses without knowing why is not scared the next time. They are annoyed, and they close the game.',
      },
      fix: {
        ar: 'لكل وحش قاعدة واحدة يستطيع اللاعب أن يفهمها، وطريقة واحدة للنجاة منه.\n\nانقل إلى تطبيقك: اجعل رد فعل التطبيق متوقعاً، وأخبر المستخدم ماذا يفعل حين يخطئ.',
        en: 'Each monster has one rule that a player can work out, and one way to deal with it.\n\nCopy this: make your app react in ways people can predict, and tell them what to do when something goes wrong.',
      },
    },
    {
      title: { ar: 'خطأ يمكن أن تعيده', en: 'A bug you can bring back' },
      problem: {
        ar: 'كل متاهة مختلفة. يقول أحدهم إنه علق في زاوية، فتلعب أنت متاهة أخرى ولا ترى شيئاً.',
        en: 'Every maze is different. Someone says they got stuck in a corner, you play another maze and see nothing.',
      },
      fix: {
        ar: 'تبدأ كل جولة برقم يسمى البذرة. الرقم نفسه يعطي المتاهة نفسها، فنعيد الخطأ أمامنا ثم نصلحه.\n\nانقل إلى تطبيقك: إذا كان في تطبيقك شيء عشوائي فاحفظ الرقم الذي بدأ منه.',
        en: 'Each round starts from a number called the seed. The same number gives the same maze, so we can see the bug happen and then fix it.\n\nCopy this: if anything in your app is random, save the number it started from.',
      },
    },
    {
      title: { ar: 'صور وأصوات تملك حق استعمالها', en: 'Pictures and sounds you may use' },
      problem: {
        ar: 'الصورة التي تظهر في نتائج البحث لها صاحب في الغالب، حتى لو لم يُكتب اسمه تحتها.',
        en: 'A picture you find in a search usually belongs to someone, even if no name is written under it.',
      },
      fix: {
        ar: 'استعملنا مواد برخصة CC0، وهي رخصة يتنازل بها صاحب العمل عن حقوقه للجميع. ومع أنها لا تشترط ذكر الأسماء، ذكرناها.\n\nانقل إلى تطبيقك: احتفظ بقائمة فيها اسم كل ملف ومصدره ورخصته.',
        en: 'We used material under CC0, a licence by which the maker gives up their rights to everyone. It does not require credit. We gave it anyway.\n\nCopy this: keep a list with the name, source and licence of every file.',
      },
    },
  ],
  template: 'maze',
};

const coach = {
  id: 'coach',
  name: { ar: 'المدرّب الشخصي', en: 'The fitness coach' },
  kind: { ar: 'مدرّب لياقة عربي للآيفون', en: 'An Arabic fitness coach for iPhone' },
  summary: {
    ar: 'تطبيق يضع لك خطة تمارين تناسب هدفك وإصاباتك. تعلمنا منه أن الجواب المرتب قد يكون مؤذياً، وأن السلامة مسؤولية الكود.',
    en: 'An app that writes an exercise plan for your goal and your injuries. It taught us that a tidy answer can still hurt someone, and that safety is the job of the code.',
  },
  screens: [
    { ar: 'الخطة', en: 'The plan' },
    { ar: 'المحادثة', en: 'Chat' },
    { ar: 'تقدير من صورة', en: 'Estimate from a photo' },
    { ar: 'الإعدادات والمفتاح', en: 'Settings and key' },
  ],
  lessons: [
    {
      title: { ar: 'خطة مرتبة قد تؤذي', en: 'A tidy plan can do harm' },
      problem: {
        ar: 'وصلت البيانات سليمة الشكل تماماً. لكن سلامة الشكل لا تمنع أن تحمل الخطة تمريناً يضغط على ركبة مصابة، أو تمريناً لا وجود له، أو عدداً مبالغاً فيه من الجولات.',
        en: 'The data arrived in perfect shape. That does not stop a plan from loading an injured knee, naming an exercise that does not exist, or asking for far too many sets.',
      },
      fix: {
        ar: 'يحذف الكود كل تمرين لا يعرفه، وكل تمرين لا يناسب الإصابة، ويعيد عدد الجولات ومدة الراحة إلى حدود معقولة.\n\nانقل إلى تطبيقك: النموذج يقترح والكود يقرر. واكتب القاعدة المهمة في الكود ولو كتبتها في الطلب أيضاً.',
        en: 'The code removes any exercise it does not know and any that is unsafe for the injury. It keeps sets and rest within sensible limits.\n\nCopy this: the model suggests and the code decides. If a rule matters, write it in code even when it is also in the prompt.',
      },
    },
    {
      title: { ar: 'قائمة أطول من أن يقبلها المخطط', en: 'A list too long for the schema' },
      problem: {
        ar: 'كنا نكتب أسماء التمارين كلها في المخطط حتى لا يختار النموذج غيرها. لما طالت القائمة صار الطلب نفسه يُرفض.',
        en: 'We listed every exercise name in the schema so that the model could pick no other. When the list grew, the request itself was refused.',
      },
      fix: {
        ar: 'جعلنا الخانة نصاً عادياً، ووضعنا القائمة في الطلب، ثم صار الكود يتأكد من كل اسم يصل.\n\nانقل إلى تطبيقك: أبق المخطط بسيطاً، وانقل القوائم الطويلة إلى فحص في الكود.',
        en: 'We made the field plain text, moved the list into the prompt, and let the code check each name that comes back.\n\nCopy this: keep the schema simple and move long lists into a check in code.',
      },
    },
    {
      title: { ar: 'مراجع ثانٍ لا يكفي وحده', en: 'A second reviewer is not enough' },
      problem: {
        ar: 'طلبنا من نموذج خفيف آخر أن يراجع الخطة. لكن إذا فشلت المراجعة نفسها رجعت فارغة، والفارغ يشبه تماماً عبارة «لا توجد مشكلات».',
        en: 'We asked a second, light model to review the plan. But when the review itself fails it comes back empty, and empty looks exactly like “no problems”.',
      },
      fix: {
        ar: 'أبقينا المراجعة لأنها تلاحظ أشياء مفيدة، وأبقينا فحوص الكود لأنها تعمل في كل مرة.\n\nانقل إلى تطبيقك: ميّز بين «فحصنا ولم نجد شيئاً» و«لم نستطع أن نفحص».',
        en: 'We kept the review because it notices useful things, and we kept the checks in code because they run every time.\n\nCopy this: tell “we looked and found nothing” apart from “we could not look”.',
      },
    },
    {
      title: { ar: 'المفتاح في خزنة الهاتف', en: 'The key in the phone’s safe' },
      problem: {
        ar: 'مفتاح المستخدم يشبه كلمة السر. حفظه في ملف إعدادات عادي يسهّل الوصول إليه.',
        en: 'A person’s key is like a password. Keeping it in an ordinary settings file makes it easy to reach.',
      },
      fix: {
        ar: 'نحفظه في سلسلة المفاتيح، وهي مكان في الآيفون مخصص للأسرار.\n\nانقل إلى تطبيقك: إذا بنيت تطبيقاً للهاتف فاستعمل مخزن الأسرار الذي يوفره النظام. وفي صفحة الويب دع المستخدم يختار: نتذكر المفتاح أم ننساه عند الإغلاق.',
        en: 'We keep it in the keychain, the place on an iPhone made for secrets.\n\nCopy this: in a phone app, use the store for secrets that the system gives you. On a web page, let people choose whether the key is remembered or forgotten on closing.',
      },
    },
    {
      title: { ar: 'عبارات لا تنتظر رد النموذج', en: 'Words that cannot wait for a model' },
      problem: {
        ar: 'قد يكتب أحدهم أثناء التمرين أن في صدره ألماً. النموذج قد يتأخر أو ينقطع أو يجيب بنصيحة رياضية.',
        en: 'Someone might write in the middle of a workout that their chest hurts. A model can be slow, cut off, or answer with a training tip.',
      },
      fix: {
        ar: 'يفتش الكود عن عبارات الطوارئ قبل أن يسأل النموذج، ويعرض فوراً ما يجب فعله. وقواعد السلامة ترافق كل محادثة، لا أول رسالة وحدها.\n\nانقل إلى تطبيقك: اكتب ردود الحالات الخطرة بيدك، ولا تتركها للنموذج.',
        en: 'The code looks for emergency phrases before asking the model and shows at once what to do. The safety rules go with every chat, not only the first message.\n\nCopy this: write the replies to dangerous situations by hand and do not leave them to a model.',
      },
    },
    {
      title: { ar: 'التقدير من الصورة تخمين', en: 'An estimate from a photo is a guess' },
      problem: {
        ar: 'صورة طبق الأرز لا تقول كم ملعقة زيت فيه. إذا عرضنا رقماً واحداً وحده ظنه الناس قياساً.',
        en: 'A photo of a plate of rice does not say how much oil is in it. Show one bare number and people will read it as a measurement.',
      },
      fix: {
        ar: 'نعرض التقدير مع درجة الثقة فيه، ويستطيع المستخدم تعديله قبل حفظه.\n\nانقل إلى تطبيقك: كل ما يخمنه النموذج يجب أن يظهر تخميناً، وأن يكون تصحيحه سهلاً.',
        en: 'We show the estimate with how confident it is, and people can change it before saving.\n\nCopy this: whatever a model guesses should look like a guess and be easy to correct.',
      },
    },
  ],
  template: 'planner',
};

export const stories = [fasaha, library, backrooms, coach];
