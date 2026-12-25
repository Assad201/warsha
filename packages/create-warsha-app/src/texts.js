/** Every sentence the tool says or writes, in both languages. */

export const texts = {
  hello: { ar: 'ورشة: لنصنع تطبيقك. اضغط Enter لقبول الاختيار الأول.', en: 'Warsha: let us make your app. Press Enter to accept the first choice.' },
  which_template: { ar: 'أي تطبيق تريد؟', en: 'Which app do you want?' },
  which_title: { ar: 'ما اسم التطبيق الذي يراه الناس؟', en: 'What name should people see?' },
  which_name: { ar: 'ما اسم المجلد؟', en: 'What should the folder be called?' },
  which_file: { ar: 'ما اسم الملف؟ من دون `.html`', en: 'What should the file be called? Leave out `.html`' },
  which_shape: { ar: 'كيف تريده؟', en: 'How do you want it?' },
  shape_folder: { ar: 'مجلد فيه ملفات تستطيع تعديلها', en: 'A folder with files you can change' },
  shape_single: { ar: 'ملف واحد جاهز للفتح والمشاركة', en: 'One file, ready to open and share' },
  number_please: { ar: 'اكتب رقماً من القائمة.', en: 'Type a number from the list.' },
  stopped: { ar: 'توقفنا هنا. لم يُنشأ أي ملف.', en: 'Stopped. No files were made.' },
  templates: { ar: 'التطبيقات الجاهزة:', en: 'Ready apps:' },
  done: { ar: 'تطبيقك جاهز في:', en: 'Your app is ready in:' },
  next_folder: { ar: 'لتشغيله اكتب:', en: 'To run it, type:' },
  next_edit: { ar: 'لتغيير الاسم واللون والنصوص افتح الملف:', en: 'To change the name, colour and texts, open:' },
  next_single: { ar: 'افتح الملف في المتصفح بنقرتين. كل شيء بداخله.', en: 'Double-click the file to open it in a browser. Everything is inside it.' },
  bad_name: {
    ar: 'هذا الاسم لا يصلح لمجلد. استخدم حروفاً وأرقاماً وشرطات من دون مسافات أو `/`.',
    en: 'This cannot be a folder name. Use letters, digits and dashes, without spaces or `/`.',
  },
  not_empty: { ar: 'المجلد موجود وفيه ملفات، ولن أغيّرها. اختر اسماً آخر.', en: 'That folder exists and has files in it, which I will not touch. Choose another name.' },
  exists: { ar: 'يوجد ملف بهذا الاسم، ولن أستبدله. اختر اسماً آخر.', en: 'A file with that name exists, and I will not replace it. Choose another name.' },
  no_template: { ar: 'لا يوجد تطبيق جاهز بهذا الاسم. اعرض القائمة بالأمر:', en: 'There is no ready app with that name. See the list with:' },
  bad_lang: { ar: 'اللغة إما `ar` أو `en`.', en: 'The language is `ar` or `en`.' },
  bad_option: { ar: 'لم أفهم هذا الأمر. لعرض المساعدة اكتب:', en: 'I did not understand that. For help, type:' },
};

export const help = `create-warsha-app

  create-warsha-app
  create-warsha-app my-app --template chat --lang ar --title "مساعدي"

  --template, -t   التطبيق الجاهز (chat)        the ready app (chat)
  --lang, -l       اللغة: ar أو en (ar)         the language: ar or en (ar)
  --title          الاسم الظاهر                 the name people see
  --single         ملف HTML واحد                one HTML file
  --list           اعرض التطبيقات الجاهزة       list the ready apps
  --version, -v    الإصدار                      the version
  --help, -h       المساعدة                     this help
`;

export const configHeading = {
  ar: 'إعدادات تطبيقك. غيّر ما بين علامتي التنصيص، ثم احفظ الملف وأعد تحميل الصفحة.',
  en: 'The settings of your app. Change what is between the quotes, save, and reload the page.',
};

const readmes = {
  ar: ({ name, title }) => `# ${title}

تطبيق يستخدم النموذج المجاني من Gemini، صُنع بمشروع [ورشة](https://github.com/Assad201/warsha).

## التشغيل

تحتاج إلى Node 20 أو أحدث. افتح الطرفية في هذا المجلد واكتب:

\`\`\`sh
node server.mjs
\`\`\`

ثم افتح العنوان الذي يظهر لك. يعمل التطبيق في وضع التجربة بإجابات جاهزة إلى أن تضيف مفتاحك في أسفل الصفحة.
تحصل على المفتاح مجاناً من [Google AI Studio](https://aistudio.google.com/apikey).

## التعديل

| الملف | ما فيه |
| --- | --- |
| \`config.js\` | الاسم واللون واللغة والنصوص. ابدأ من هنا |
| \`app.js\` | عمل التطبيق |
| \`style.css\` | شكل هذا التطبيق |
| \`base.css\` | الشكل المشترك |
| \`warsha.js\` | المكتبة التي تكلم Gemini وتعالج الأخطاء |
| \`server.mjs\` | خادم صغير للتجربة على جهازك فقط |

## النشر

ارفع ملفات المجلد \`${name}\` إلى أي استضافة للملفات، مثل GitHub Pages. لا تحتاج الاستضافة إلى \`server.mjs\`.

## قبل أن تشاركه

- لا تكتب مفتاحك داخل أي ملف. كل مستخدم يضيف مفتاحه، أو تحفظ مفتاحك في
  [خادم صغير](https://github.com/Assad201/warsha/tree/main/deploy).
- في الخطة المجانية قد تستخدم Google ما يُرسل إليها لتحسين خدماتها، وقد يراجعه بشر. لا ترسل معلومات خاصة.
- العمر المطلوب 18 سنة أو أكثر. لا يجوز أن يكون التطبيق موجهاً إلى من هم أصغر أو يُحتمل أن يستخدموه، ولا أن يقدّم نصائح طبية.
- تقول [شروط Google](https://ai.google.dev/gemini-api/terms) إن الخدمة للبناء لأغراض مهنية أو تجارية، وليست للاستخدام الاستهلاكي.
- تشترط Google الخطة المدفوعة إذا قدّمت التطبيق لمستخدمين في المنطقة الاقتصادية الأوروبية أو بريطانيا أو سويسرا.
`,
  en: ({ name, title }) => `# ${title}

An app that uses the free Gemini API, made with [Warsha](https://github.com/Assad201/warsha).

## Run it

You need Node 20 or newer. Open a terminal in this folder and type:

\`\`\`sh
node server.mjs
\`\`\`

Then open the address it prints. The app runs in demo mode with example answers until you add your key at the
bottom of the page. The key is free, from [Google AI Studio](https://aistudio.google.com/apikey).

## Change it

| File | What is in it |
| --- | --- |
| \`config.js\` | The name, colour, language and texts. Start here |
| \`app.js\` | What the app does |
| \`style.css\` | How this app looks |
| \`base.css\` | The shared look |
| \`warsha.js\` | The library that talks to Gemini and handles errors |
| \`server.mjs\` | A small server for trying the app on your computer |

## Publish it

Upload the files in \`${name}\` to any static host, such as GitHub Pages. The host does not need \`server.mjs\`.

## Before you share it

- Never write your key in a file. Each user adds their own, or you keep yours in a
  [small server](https://github.com/Assad201/warsha/tree/main/deploy).
- On the free tier Google may use what is sent to improve its products, and people may review it. Do not send private information.
- Users must be 18 or older. The app may not be directed at people under 18 or likely to be used by them, and may not give medical advice.
- [Google's terms](https://ai.google.dev/gemini-api/terms) say the API is for building for professional or business purposes, not for consumer use.
- Google requires the paid tier if you offer the app to users in the EEA, the UK or Switzerland.
`,
};

/** The title comes from the user, so characters that mean something in Markdown are escaped. */
export function appReadme({ lang, name, title }) {
  return readmes[lang]({ name, title: title.replace(/[\\`*_[\]<>#|]/g, '\\$&') });
}
