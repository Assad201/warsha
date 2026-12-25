export default {
  id: 'saving-and-offline',
  minutes: 5,
  title: { ar: 'الحفظ على الجهاز والعمل دون إنترنت', en: 'Saving on the device and working offline' },
  goal: {
    ar: 'أن يجد المستخدم عمله حين يعود، وأن يبقى التطبيق نافعاً حين ينقطع الإنترنت.',
    en: 'People find their work when they come back, and the app stays useful when the internet is gone.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'يكتب طالب ملاحظاته في القطار، ثم يدخل نفقاً فينقطع الاتصال، ثم يغلق الهاتف. ماذا بقي؟ في تطبيق جيد: كل شيء.\n\nفي المتصفح درج صغير لكل موقع اسمه `localStorage`. ما تضعه فيه يبقى بعد إغلاق الصفحة، ولا يُرسل إلى أحد. تستعمله مكتبة ورشة عن طريق `store`.',
        en: 'A student writes notes on the train, enters a tunnel and loses the connection, then closes the phone. What is left? In a good app, everything.\n\nThe browser keeps a small drawer for each website, called `localStorage`. What you put there is still there after the page closes, and it is sent to nobody. The Warsha library uses it through `store`.',
      },
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { fill, h, store, t } from './warsha.js';

const status = h('p', { role: 'status' });
const notes = h('textarea', {
  class: 'w-input',
  rows: 8,
  value: store.get('notes', ''),
  oninput: save,
  'aria-label': t({ ar: 'ملاحظاتي', en: 'My notes' }),
});

function save() {
  const done = store.set('notes', notes.value);
  status.textContent = done
    ? t({ ar: 'محفوظ على هذا الجهاز', en: 'Saved on this device' })
    : t({ ar: 'تعذّر الحفظ. انسخ النص قبل أن تغلق الصفحة.', en: 'Could not save. Copy the text before you close the page.' });
}

function exportCopy() {
  const file = new Blob([notes.value], { type: 'text/plain' });
  h('a', { href: URL.createObjectURL(file), download: 'notes.txt' }).click();
}

const button = h('button', { class: 'w-btn w-quiet', onclick: exportCopy }, t({ ar: 'حمّل نسخة', en: 'Download a copy' }));

fill(document.querySelector('#app'), notes, status, button);`,
      note: {
        ar: 'تطبيق ملاحظات كامل، دون مفتاح ودون إنترنت. تعيد `store.set` القيمة `false` إذا رفض المتصفح الحفظ، فنخبر المستخدم.',
        en: 'A whole notes app with no key and no internet. `store.set` returns `false` when the browser refuses to save, so we can say so.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'احفظ مع كل تغيير', en: 'Save at every change' },
          text: {
            ar: 'لا تنتظر زر «حفظ». الهاتف قد يغلق الصفحة دون استئذان.',
            en: 'Do not wait for a Save button. A phone can close the page without asking.',
          },
        },
        {
          title: { ar: 'احفظ القليل المهم', en: 'Save the little that matters' },
          text: {
            ar: 'الدرج صغير ومناسب للنصوص. الصور والتسجيلات تملؤه بسرعة.',
            en: 'The drawer is small and suits text. Photos and recordings fill it quickly.',
          },
        },
        {
          title: { ar: 'أعط المستخدم نسخة', en: 'Let people take a copy' },
          text: {
            ar: 'الدرج في هذا المتصفح وعلى هذا الجهاز فقط. من يمسح بيانات المتصفح يفقده. زر «حمّل نسخة» يحفظ له عمله.',
            en: 'The drawer exists only in this browser on this device. Clearing browser data empties it. A “Download a copy” button keeps the work safe.',
          },
        },
        {
          title: { ar: 'ثبّت العنوان', en: 'Keep the address' },
          text: {
            ar: 'لكل عنوان درجه. إذا نقلت تطبيقك إلى عنوان جديد فلن يجد المستخدم ما حفظه في القديم.',
            en: 'Each address has its own drawer. Move your app to a new address and people will not find what they saved at the old one.',
          },
        },
      ],
    },
    {
      type: 'text',
      text: {
        ar: '**ماذا يعمل دون إنترنت؟**\n\nالملف الذي تحمّله من ورشة فيه كل ما يحتاج إليه، فيفتح دون إنترنت. أما النموذج فبعيد في خوادم `Google`، ولا يجيب إلا باتصال.\n\nلذلك قسّم تطبيقك قسمين: قسم يعمل دائماً، مثل القراءة والكتابة والبحث في الملاحظات والألعاب، وقسم يحتاج إلى النموذج. إذا انقطع الاتصال تعطل الثاني وحده، وظهرت رسالة تشرح السبب.\n\nوانتبه: الصفحة المنشورة على الإنترنت تحتاج إلى اتصال حتى تفتح. من أراد أن يستعمل تطبيقك في السفر فليحمّل الملف.',
        en: '**What works without the internet?**\n\nA file downloaded from Warsha contains everything it needs, so it opens offline. The model lives far away on Google’s servers and answers only over a connection.\n\nSo divide your app in two. One part always works: reading, writing, searching notes, games. The other part needs the model. When the connection drops, only the second stops, with a message that says why.\n\nOne caution: a page published on the internet needs a connection to open. Anyone who wants your app on a journey should download the file.',
      },
    },
    {
      type: 'compare',
      bad: {
        label: { ar: 'يتوقف كله', en: 'All of it stops' },
        text: { ar: 'لا يوجد اتصال. حاول لاحقاً.', en: 'No connection. Try later.' },
      },
      good: {
        label: { ar: 'يتوقف ما يحتاج إلى الاتصال فقط', en: 'Only what needs a connection stops' },
        text: {
          ar: 'ملاحظاتك محفوظة وتستطيع أن تكمل الكتابة. التلخيص يحتاج إلى الإنترنت.',
          en: 'Your notes are saved and you can keep writing. Summaries need the internet.',
        },
      },
    },
    {
      type: 'warning',
      text: {
        ar: 'الدرج ليس خزنة. كل من يفتح المتصفح نفسه يستطيع أن يرى ما فيه. لا تحفظ كلمات سر ولا وثائق، وأضف زراً يمسح كل شيء لمن يستعمل جهازاً مشتركاً.',
        en: 'The drawer is not a safe. Anyone who opens the same browser can see what is in it. Do not store passwords or documents, and add a button that clears everything for people on a shared device.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'جرّب بنفسك: افتح الملف الذي حمّلته، ثم شغّل وضع الطيران واستعمل كل زر. الرسائل التي تراها هي ما سيراه المستخدم.',
        en: 'See for yourself: open the file you downloaded, switch on airplane mode, and use every button. The messages you see are the ones your users will see.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'حفظ مستخدم ملاحظاته على الحاسوب، ثم فتح التطبيق على هاتفه فلم يجدها. لماذا؟',
        en: 'Someone saved notes on a computer, opened the app on a phone and found nothing. Why?',
      },
      options: [
        { ar: 'لأن الحفظ يكون داخل متصفح واحد على جهاز واحد', en: 'Saving happens inside one browser on one device' },
        { ar: 'لأن الهاتف لا يدعم الحفظ', en: 'Phones cannot save' },
        { ar: 'لأن الحصة انتهت', en: 'The quota is used up' },
      ],
      answer: 0,
      why: {
        ar: 'لا تنتقل البيانات بين الأجهزة إلا إذا حمّل المستخدم نسخة ونقلها، أو بنيت أنت خادماً لذلك.',
        en: 'Data moves between devices only if the person downloads a copy and carries it over, or you build a server for it.',
      },
    },
    {
      question: {
        ar: 'أي ميزة ستتوقف حتماً في وضع الطيران؟',
        en: 'Which feature is certain to stop in airplane mode?',
      },
      options: [
        { ar: 'قراءة الملاحظات المحفوظة', en: 'Reading saved notes' },
        { ar: 'لعبة المتاهة', en: 'The maze game' },
        { ar: 'تلخيص الملاحظات بالنموذج', en: 'Summarising notes with the model' },
      ],
      answer: 2,
      why: {
        ar: 'النموذج يعمل في خوادم بعيدة. ما يعمل داخل المتصفح يستمر.',
        en: 'The model runs on distant servers. Whatever runs inside the browser carries on.',
      },
    },
  ],
  tryIt: { route: 'build/library', label: { ar: 'جرّب قالب المكتبة، فقراءته لا تحتاج إلى مفتاح', en: 'Try the library template, where reading needs no key' } },
};
