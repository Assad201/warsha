/** The first page: what this is, and something to do at once. */
import { fill, getLang, h, KEY_PAGE, LIMITS_PAGE, t } from '../../warsha.js';
import { appPreview, circle, count, drawing, icon, link, loadTemplates, outside, path, rect, shelf, svg } from '../ui.js';

const TERMS_PAGE = 'https://ai.google.dev/gemini-api/terms';

const IDEAS = [
  { ar: 'يقترح وجبة من المكونات الموجودة عندي', en: 'Suggest a meal from the ingredients I have' },
  { ar: 'اختبار قصير من ملخص كتاب', en: 'A short quiz from a book summary' },
  { ar: 'يصف الصورة لمن لا يراها', en: 'Describe a photo to someone who cannot see it' },
];

/* The window on the bench changes with the words in the box. This is a drawing, not AI. */
const GUESSES = [
  { uses: ['game'], color: '#7a3b8f', words: /لعب|متاهة|game|maze|play/i },
  { uses: ['image'], color: '#b4451f', words: /صور|كاميرا|رسم|photo|image|picture|camera/i },
  { uses: ['voice'], color: '#1f5fa8', words: /صوت|سجل|سجّل|نطق|تكلم|voice|record|speech|speak/i },
  { uses: ['speech'], color: '#1f5fa8', words: /اقرأ|يقرأ|قراءة|ترجم|read|translat/i },
  { uses: ['json'], color: '#0f766e', words: /اختبار|أسئلة|خطة|جدول|قائمة|وجبة|مصروف|quiz|plan|list|table|meal|budget|track/i },
];
const guessApp = (idea) => ({ id: 'idea', uses: ['text'], color: '#0f766e', ...GUESSES.find((guess) => guess.words.test(idea)) });

/** What is typed here survives a change of language. */
let typedIdea = '';

export default {
  id: 'home',
  title: { ar: 'الرئيسية', en: 'Home' },
  render(root, { go }) {
    fill(root, hero(go), paths(), gallery(), steps(), facts(), story());
  },
};

/* ---------------------------------------------------------------- the bench */

function hero(go) {
  const bench = drawBench();
  const input = h('input', {
    class: 'w-input home-input',
    id: 'home-idea',
    type: 'text',
    maxlength: 400,
    dir: 'auto',
    autocomplete: 'off',
    value: typedIdea,
    placeholder: t({ ar: 'مثال: وجبة من ثلاجتي', en: 'Example: a meal from my fridge' }),
    oninput: () => show(),
  });
  const show = () => {
    typedIdea = input.value;
    bench.show(input.value.trim());
  };
  const start = (event) => {
    event.preventDefault();
    const idea = input.value.trim();
    if (!idea) {
      input.focus();
      return;
    }
    try {
      sessionStorage.setItem('warsha.idea', idea);
    } catch {
      /* without storage the visitor types the idea again on the next page */
    }
    go('studio');
  };
  show();
  return h(
    'section',
    { class: 'home-hero s-in' },
    h(
      'div',
      { class: 'home-say' },
      h('h1', {}, t({ ar: 'ابنِ أول ', en: 'Build your first ' }), h('span', { class: 's-marked' }, t({ ar: 'تطبيق ذكاء اصطناعي', en: 'AI app' })), t({ ar: ' لك', en: '' })),
      h(
        'p',
        { class: 's-lead' },
        t({
          ar: 'ورشة مجانية في المتصفح: دروس قصيرة وتطبيقات جاهزة تعدّلها. لا تحتاج إلى خبرة في البرمجة ولا إلى تثبيت أي شيء.',
          en: 'A free workshop in your browser, with short lessons and ready apps you can change. No coding experience, nothing to install.',
        }),
      ),
      h(
        'form',
        { class: 'home-form', onsubmit: start },
        h('label', { for: 'home-idea' }, t({ ar: 'ماذا تريد أن تبني؟', en: 'What do you want to build?' })),
        h('div', { class: 'home-field' }, input, h('button', { class: 'w-btn s-btn-marker', type: 'submit' }, t({ ar: 'ابدأ', en: 'Start' }), icon('arrow', 18))),
        h(
          'div',
          { class: 'home-ideas', role: 'group', 'aria-label': t({ ar: 'أفكار جاهزة', en: 'Example ideas' }) },
          IDEAS.map((idea) =>
            h(
              'button',
              {
                type: 'button',
                onclick: () => {
                  input.value = t(idea);
                  show();
                  input.focus();
                },
              },
              t(idea),
            ),
          ),
        ),
      ),
    ),
    bench.picture,
  );
}

/** A workbench under a pegboard, with the visitor's app held in the vise. */
function drawBench() {
  const stand = svg('g');
  const words = svg('text', { x: 320, y: 88, class: 'home-tag-text', direction: getLang() === 'ar' ? 'rtl' : 'ltr' });
  const picture = drawing(640, 540, 'home-bench',
    svg('defs', {}, svg('pattern', { id: 'home-pegs', width: 32, height: 32, patternUnits: 'userSpaceOnUse' }, circle(16, 16, 3.2, 'home-hole'))),
    rect(16, 8, 608, 372, 'd-board', 12),
    svg('rect', { x: 32, y: 24, width: 576, height: 340, fill: 'url(#home-pegs)' }),
    // hammer
    path('M44 76h58l14 14v14H44z', 'home-chalk'),
    rect(68, 104, 16, 104, 'd-mark'),
    // screwdriver
    rect(134, 66, 20, 56, 'd-mark', 5),
    path('M141 122h6v56l3 14h-12l3-14z', 'home-chalk'),
    // carpenter's square
    path('M500 66h20v92h76v20h-96z', 'home-chalk'),
    path('M520 84h8v3h-8z M520 100h12v3h-12z M520 116h8v3h-8z M520 132h12v3h-12z M538 150h3v8h-3z M554 146h3v12h-3z M570 150h3v8h-3z', 'd-board'),
    // saw
    path('M512 214h64v-10h24v46h-24v-6l-64-10v-8l6-2-6-2v-2l6-2-6-2z', 'home-chalk'),
    rect(578, 212, 12, 28, 'd-board', 4),
    // the tag with the visitor's own words
    path('M200 18h4v36h-4z M436 18h4v36h-4z', 'home-chalk'),
    rect(176, 52, 288, 58, 'd-mark', 6),
    circle(202, 64, 4, 'd-board'),
    circle(438, 64, 4, 'd-board'),
    words,
    // the bench and what stands on it
    rect(40, 340, 46, 56, 'home-chalk', 4),
    path('M48 340l-8-52 9-2 9 54z M66 340l6-66 10 1-6 65z', 'd-mark'),
    path('M40 288l1-12 7 9z M72 274l6-11 4 12z', 'home-chalk'),
    stand,
    rect(134, 330, 26, 66, 'home-steel', 3),
    rect(480, 330, 26, 66, 'home-steel', 3),
    rect(506, 352, 44, 12, 'home-steel'),
    rect(548, 336, 10, 44, 'home-steel', 3),
    path('M576 396a14 14 0 1 1 14-14 9 9 0 1 1-9-9', 'home-curl'),
    rect(0, 394, 640, 36, 'd-ink', 4),
    rect(52, 430, 40, 110, 'd-ink'),
    rect(548, 430, 40, 110, 'd-ink'),
    rect(92, 500, 456, 14, 'd-ink'),
    // toolbox and lesson books below
    path('M196 452h20v-14h60v14h20v48H196z M226 452h40v-5h-40z', 'd-mark'),
    rect(238, 468, 16, 12, 'd-ink'),
    rect(380, 484, 104, 16, 'd-board', 2),
    rect(392, 468, 84, 16, 'd-mark', 2),
    rect(384, 452, 96, 16, 'd-line', 2),
  );
  let shown = '';
  return {
    picture,
    show(idea) {
      const app = guessApp(idea);
      const kind = app.uses[0];
      const label = idea || t({ ar: 'تطبيقي الأول', en: 'My first app' });
      words.textContent = label.length > 24 ? `${label.slice(0, 23).trimEnd()}…` : label;
      if (shown === kind) return;
      shown = kind;
      const screen = appPreview(app, 'home-screen');
      for (const [name, value] of Object.entries({ x: 156, y: 167, width: 328, height: 228 })) screen.setAttribute(name, value);
      stand.replaceChildren(screen);
    },
  };
}

/* --------------------------------------------------------------- three paths */

function paths() {
  const lessonList = h('ol', { class: 'home-lessons' });
  import('../../content/lessons.js')
    .then(({ lessons }) => {
      const minutes = (n) => count(n, { one: 'دقيقة', two: 'دقيقتان', few: 'دقائق', many: 'دقيقة' }, { one: '1 min', many: 'min' });
      fill(lessonList, lessons.slice(0, 4).map((lesson) => h('li', {}, link(`learn/${lesson.id}`, {}, h('span', {}, t(lesson.title)), h('small', {}, minutes(lesson.minutes))))));
    })
    .catch(() => lessonList.remove()); // the button below still leads to the lessons
  return h(
    'section',
    { class: 's-in home-paths', 'aria-labelledby': 'home-paths' },
    h('h2', { id: 'home-paths' }, t({ ar: 'ثلاث طرق للبداية', en: 'Three ways to start' })),
    h(
      'article',
      { class: 'home-path home-path-learn s-wall' },
      h('h3', {}, t({ ar: 'تعلّم خطوة بخطوة', en: 'Learn step by step' })),
      h('p', {}, t({ ar: 'من المفتاح الأول إلى تطبيق ترسله إلى أصدقائك.', en: 'From your first key to an app you can send to friends.' })),
      lessonList,
      link('learn', { class: 'w-btn' }, t({ ar: 'كل الدروس', en: 'All lessons' })),
    ),
    h(
      'article',
      { class: 'home-path home-path-change' },
      h('div', {}, h('h3', {}, t({ ar: 'عدّل تطبيقاً جاهزاً', en: 'Change a ready app' })), h('p', {}, t({ ar: 'غيّر الكلام واللون وشاهد النتيجة وأنت تكتب.', en: 'Change its words and colour, and see the result while you type.' })), link('build', { class: 'w-btn home-ink-btn' }, t({ ar: 'افتح المعدّل', en: 'Open the builder' }))),
      drawing(150, 110, 'home-swap',
        svg('g', { class: 'd-flip' },
          rect(2, 2, 92, 70, 'd-frame', 6), rect(2, 2, 92, 16, 'd-line', 6), rect(12, 28, 50, 9, 'd-soft', 2), rect(12, 44, 34, 9, 'd-soft', 2), rect(2, 2, 92, 70, 'd-edge', 6),
          rect(54, 36, 94, 72, 'd-frame', 6), rect(54, 36, 94, 18, 'd-board', 6), rect(66, 64, 66, 11, 'd-board', 2), rect(66, 84, 44, 11, 'd-mark', 2), rect(54, 36, 94, 72, 'd-edge', 6),
        ),
      ),
    ),
    h(
      'article',
      { class: 'home-path home-path-ask' },
      h('div', {}, h('h3', {}, t({ ar: 'صِف ما تريد', en: 'Describe what you want' })), h('p', {}, t({ ar: 'يكتب Gemini التطبيق، وتجرّبه أنت، ثم تطلب التعديل.', en: 'Gemini writes the app, you try it, then you ask for changes.' })), link('studio', { class: 'w-btn' }, t({ ar: 'صِف تطبيقك', en: 'Describe your app' }))),
      drawing(150, 110, 'home-swap',
        svg('g', { class: 'd-flip' },
          path('M4 6h98v50H40L24 70V56H4z', 'd-ink'), rect(16, 18, 72, 8, 'd-cut'), rect(16, 34, 46, 8, 'd-mark'),
          rect(62, 66, 86, 42, 'd-frame', 6), rect(74, 78, 40, 8, 'd-line', 2), rect(74, 92, 24, 8, 'd-soft', 2), rect(120, 78, 16, 22, 'd-mark', 2), rect(62, 66, 86, 42, 'd-edge', 6),
        ),
      ),
    ),
  );
}

/* ----------------------------------------------------------------- the shelf */

function gallery() {
  const place = h('div', {}, h('p', { class: 'w-busy' }, t({ ar: 'أفتح الرف', en: 'Opening the shelf' })));
  const more = h('p', { class: 'home-more' }, link('apps', { class: 'w-btn w-quiet' }, t({ ar: 'كل التطبيقات', en: 'All apps' }), icon('arrow', 18)));
  loadTemplates()
    .then((list) => fill(place, shelf(list.slice(0, 6))))
    .catch(() => fill(place, h('p', {}, t({ ar: 'تعذر تحميل التطبيقات. تأكد من الإنترنت ثم أعد فتح الصفحة.', en: 'The apps could not be loaded. Check your connection and open the page again.' }))));
  return h(
    'section',
    { class: 's-wall home-gallery', 'aria-labelledby': 'home-gallery' },
    h(
      'div',
      { class: 's-in' },
      h('div', { class: 'home-gallery-head' }, h('h2', { id: 'home-gallery' }, t({ ar: 'تطبيقات على الرف', en: 'Apps on the shelf' })), h('p', {}, t({ ar: 'كلها تعمل الآن بلا مفتاح وبإجابات تجريبية. خذ واحداً وغيّره.', en: 'All of them work now without a key, with example answers. Take one and change it.' }))),
      place,
      more,
    ),
  );
}

/* --------------------------------------------------------------- the ruler */

function steps() {
  const list = [
    [{ ar: 'اختر أو صِف', en: 'Pick or describe' }, { ar: 'خذ تطبيقاً من الرف، أو اكتب فكرتك بكلامك.', en: 'Take an app from the shelf, or write your idea in your own words.' }],
    [{ ar: 'غيّر وجرّب', en: 'Change and try' }, { ar: 'عدّل النصوص والتعليمات. المعاينة تتغير معك.', en: 'Edit the texts and the instructions. The preview follows you.' }],
    [{ ar: 'حمّل وأرسل', en: 'Download and send' }, { ar: 'تطبيقك ملف HTML واحد يفتح في أي متصفح.', en: 'Your app is one HTML file that opens in any browser.' }],
  ];
  return h(
    'section',
    { class: 'home-ruler', 'aria-labelledby': 'home-steps' },
    h(
      'div',
      { class: 's-in' },
      h('h2', { id: 'home-steps' }, t({ ar: 'من الفكرة إلى ملف في يدك', en: 'From an idea to a file you own' })),
      h('ol', {}, list.map(([title, text]) => h('li', {}, h('h3', {}, t(title)), h('p', {}, t(text))))),
    ),
  );
}

/* --------------------------------------------------------------- the notice */

function facts() {
  const rows = [
    [
      { ar: 'المفتاح مجاني وله حدود', en: 'The key is free, with limits' },
      { ar: 'تنشئه بحسابك في Google. عدد الطلبات محدود ويتغير، فاقرأ حدودك من المصدر.', en: 'You create it with your Google account. The number of requests is limited and changes, so read your limits at the source.' },
      [outside(KEY_PAGE, {}, t({ ar: 'أنشئ مفتاحاً', en: 'Create a key' })), outside(LIMITS_PAGE, {}, t({ ar: 'حدودك اليوم', en: 'Your limits today' }))],
    ],
    [
      { ar: 'ما ترسله قد يقرؤه بشر', en: 'People may read what you send' },
      { ar: 'في الخطة المجانية تستخدم Google الطلبات والردود لتحسين خدماتها. لا ترسل معلومات خاصة أو سرية.', en: 'On the free plan Google uses prompts and answers to improve its products. Do not send private or confidential information.' },
    ],
    [
      { ar: 'لمن هم في سن 18 أو أكثر', en: 'For people who are 18 or older' },
      { ar: 'هذا شرطك أنت وشرط من يستخدم تطبيقك: لا تبنِ تطبيقاً موجهاً إلى من هم أصغر، أو يُتوقع أن يستخدموه.', en: 'This applies to you and to the people who use your app. Do not build one that is aimed at people under 18, or that they are likely to use.' },
    ],
    [
      { ar: 'للبناء والعمل، لا للاستهلاك', en: 'For building, not for consumer use' },
      { ar: 'تقول الشروط إن الخدمة لمن يبني بالنماذج لغرض مهني أو تجاري. وتمنع استخدامها لتقديم نصيحة طبية.', en: 'The terms say the service is for building with the models for professional or business purposes. They also forbid using it to give medical advice.' },
      [outside(TERMS_PAGE, {}, t({ ar: 'اقرأ شروط الخدمة', en: 'Read the terms of service' }))],
    ],
    [
      { ar: 'للنشر في أوروبا شرط آخر', en: 'Europe has one more rule' },
      { ar: 'إذا قدمت تطبيقك لمستخدمين في المنطقة الاقتصادية الأوروبية أو سويسرا أو بريطانيا فتحتاج إلى الخطة المدفوعة.', en: 'To offer an app to users in the EEA, Switzerland or the UK you need the paid plan.' },
    ],
    [
      { ar: 'الذكاء الاصطناعي يخطئ', en: 'AI makes mistakes' },
      { ar: 'لذلك نكتب على ردوده أنها منه، ونعلّمك أن تتحقق من الأرقام في الكود.', en: 'So its answers are labelled as AI, and the lessons show how to check numbers in code.' },
    ],
  ];
  return h(
    'section',
    { class: 's-in home-facts', 'aria-labelledby': 'home-facts' },
    h(
      'div',
      { class: 'home-facts-head' },
      drawing(120, 104, 'home-sign', path('M60 4l56 96H4z', 'd-mark'), path('M54 36h12v32H54z M54 76h12v12H54z', 'home-sign-ink')),
      h('h2', { id: 'home-facts' }, t({ ar: 'اقرأ هذا قبل أن تبدأ', en: 'Read this before you start' })),
    ),
    h('dl', {}, rows.map(([title, text, links]) => h('div', {}, h('dt', {}, t(title)), h('dd', {}, t(text), links && h('span', { class: 'home-fact-links' }, links))))),
  );
}

/* ---------------------------------------------------------------- the story */

/** One failure from each project. The number says which of its lessons to show. */
const FAILURES = { fasaha: 1, library: 4, backrooms: 1, coach: 0 };

function story() {
  const list = h('ul', { class: 'home-broken' });
  import('../../content/stories.js')
    .then(({ stories }) =>
      fill(
        list,
        stories.map((item) => {
          const failure = item.lessons[FAILURES[item.id]] ?? item.lessons[0];
          return h('li', {}, link(`stories/${item.id}`, {}, h('strong', {}, t(item.name)), h('span', {}, t(failure.title)), icon('arrow', 20)));
        }),
      ),
    )
    .catch(() => list.remove());
  return h(
    'section',
    { class: 's-in home-story', 'aria-labelledby': 'home-story' },
    h(
      'div',
      { class: 'home-story-say' },
      h('h2', { id: 'home-story' }, t({ ar: 'بدأت الورشة من تطبيقات تعطلت', en: 'The workshop began with apps that broke' })),
      h(
        'p',
        {},
        t({
          ar: 'بنى صاحب المشروع تطبيقات حقيقية قبل أن يكتب هذه الدروس، وتعطل كل واحد منها بطريقته. ما تعلمه من إصلاحها موجود هنا: في الدروس، وفي ملف واحد يحمل عنك الأعطال المعتادة.',
          en: 'The owner built real apps before writing these lessons, and each one broke in its own way. What the repairs taught is here: in the lessons, and in one small file that handles the usual failures for you.',
        }),
      ),
    ),
    list,
  );
}
