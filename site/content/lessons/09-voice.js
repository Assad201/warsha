export default {
  id: 'voice',
  minutes: 6,
  title: { ar: 'تطبيق يسمع ويتكلم', en: 'An app that listens and speaks' },
  goal: {
    ar: 'أن تسجل صوت المستخدم وترسله، ثم تقرأ له الجواب بصوت مسموع.',
    en: 'Record someone’s voice, send it, and read the answer aloud.',
  },
  blocks: [
    {
      type: 'text',
      text: {
        ar: 'الصوت يفيد حين تكون اليدان مشغولتين: في المطبخ، أو أثناء المشي. ويفيد من لا يحب الكتابة، ومن يتدرب على النطق.\n\nفيه اتجاهان مختلفان:\n\n- **الاستماع:** نسجل كلام المستخدم ونرسله إلى النموذج كما نرسل صورة.\n- **الكلام:** نعطي نصاً ونحصل على صوت يقرؤه.',
        en: 'Voice helps when your hands are busy, in the kitchen or on a walk. It helps people who dislike typing, and people practising how to speak.\n\nIt goes in two directions:\n\n- **Listening:** we record what someone says and send it to the model, much like a photo.\n- **Speaking:** we hand over a text and get back a voice reading it.',
      },
    },
    {
      type: 'text',
      text: {
        ar: '**لماذا نحوّل التسجيل؟**\n\nكل متصفح يسجل بصيغة مختلفة، مثل بلدان تختلف فيها أشكال مقابس الكهرباء. لذلك تحوّل `recordVoice` كل تسجيل إلى صيغة واحدة اسمها `WAV` قبل إرساله، فيعمل تطبيقك على الأجهزة المختلفة بالطريقة نفسها.',
        en: '**Why convert the recording?**\n\nEvery browser records in a different format, the way countries have different wall sockets. So `recordVoice` turns each recording into one format, called WAV, before it is sent. Your app then behaves the same on different devices.',
      },
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI, explain, fill, h, keyPanel, recordVoice, richText, speakWithDevice, t } from './warsha.js';

const ai = createAI({
  onDemo: () => t({ ar: 'هذا رد تجريبي. قلتَ شيئاً عن الطقس.', en: 'This is an example reply. You said something about the weather.' }),
});

let recording = null;
const answer = h('div', { role: 'status' });
const button = h('button', { class: 'w-btn', onclick: press }, t({ ar: 'سجّل', en: 'Record' }));

async function press() {
  button.disabled = true;
  try {
    if (recording) await finish();
    else await begin();
  } catch (error) {
    recording = null;
    fill(answer, explain(error));
  } finally {
    button.textContent = recording ? t({ ar: 'انتهيت', en: 'Done' }) : t({ ar: 'سجّل', en: 'Record' });
    button.disabled = false;
  }
}

async function begin() {
  recording = await recordVoice({ maxSeconds: 60, onLimit: press });
  fill(answer, t({ ar: 'أسمعك الآن…', en: 'I am listening…' }));
}

async function finish() {
  const active = recording;
  recording = null;
  fill(answer, t({ ar: 'أفكر في ما قلته…', en: 'Thinking about what you said…' }));
  const voice = await active.stop();
  const reply = await ai.text({
    system: 'The user speaks in the recording. Answer briefly in the same language. If you cannot hear them clearly, say so.',
    prompt: 'Answer what is said in this recording.',
    files: [voice],
  });
  fill(answer, richText(reply));
  speakWithDevice(reply);
}

fill(document.querySelector('#app'), button, answer, keyPanel(ai));`,
      note: {
        ar: 'التسجيل محدود بستين ثانية. إذا انتهت شغّلت `onLimit` ما كتبناه في `press`، فيتوقف التسجيل ويُرسل.',
        en: 'A recording lasts sixty seconds at most. When time is up, `onLimit` calls `press`, which stops it and sends it.',
      },
    },
    {
      type: 'steps',
      items: [
        {
          title: { ar: 'صوت الجهاز', en: 'The device voice' },
          text: {
            ar: '`speakWithDevice` تستعمل الصوت الموجود في هاتفك أو حاسوبك. لا يحتاج هذا الصوت إلى مفتاح ولا يأخذ من الحصة. جودته تختلف بين الأجهزة، وقد لا يوجد على بعضها صوت عربي.',
            en: '`speakWithDevice` uses the voice already on your phone or computer. It needs no key and uses no quota. Quality varies between devices, and some have no Arabic voice.',
          },
        },
        {
          title: { ar: 'صوت النموذج', en: 'The model’s voice' },
          text: {
            ar: '`ai.speak` تطلب من نموذج مخصص للصوت أن يقرأ النص. هذا الصوت أقرب إلى صوت الإنسان، لكنه يحتاج إلى مفتاح وإنترنت، وله حصته.',
            en: '`ai.speak` asks a special voice model to read the text. It sounds more human, but it needs a key and the internet, and has its own quota.',
          },
        },
      ],
    },
    {
      type: 'code',
      lang: 'js',
      code: `import { createAI, explain, fill, h, keyPanel, speakWithDevice, t } from './warsha.js';

const ai = createAI({ onDemo: () => '' });
const text = t({ ar: 'أهلاً بك في ورشة. لنبدأ.', en: 'Welcome to Warsha. Let us begin.' });
const player = h('div', { role: 'status' });

async function read() {
  fill(player, t({ ar: 'أجهّز الصوت…', en: 'Preparing the voice…' }));
  try {
    const sound = await ai.speak({ text, style: 'calm and friendly' });
    if (sound) {
      fill(player, h('audio', { controls: true, src: URL.createObjectURL(sound) }));
      return;
    }
    fill(player, t({ ar: 'هذا صوت جهازك.', en: 'This is the voice of your device.' }));
  } catch (error) {
    fill(player, explain(error), ' ', t({ ar: 'سأقرأ بصوت جهازك.', en: 'Your device will read instead.' }));
  }
  speakWithDevice(text);
}

const button = h('button', { class: 'w-btn', onclick: read }, t({ ar: 'اقرأ لي', en: 'Read to me' }));

fill(document.querySelector('#app'), button, player, keyPanel(ai));`,
      note: {
        ar: 'في وضع التجربة تعيد `ai.speak` القيمة `null`، أي لا شيء، فنستعمل صوت الجهاز ونقول ذلك للمستخدم.',
        en: 'In demo mode `ai.speak` returns `null`, meaning nothing, so we use the device voice and say so.',
      },
    },
    {
      type: 'warning',
      text: {
        ar: 'اطلب الميكروفون حين يضغط المستخدم زر التسجيل، لا حين تفتح الصفحة. وأخبره أنك تسجل، ولا تسجل أحداً دون علمه. الصوت بيانات شخصية، وما يُرسل في الخطة المجانية قد يسمعه بشر.',
        en: 'Ask for the microphone when someone presses record, not when the page opens. Make it clear that you are recording, and never record anyone without their knowledge. A voice is personal data, and people may listen to what is sent on the free plan.',
      },
    },
    {
      type: 'tip',
      text: {
        ar: 'لا يفتح المتصفح الميكروفون إلا في صفحة عنوانها آمن يبدأ بـ `https`، أو على جهازك أثناء التطوير. إذا فتحت التطبيق من ملف ورُفض الميكروفون فانشره أولاً كما في الدرس الأخير.',
        en: 'Browsers open the microphone only on a secure page, whose address starts with `https`, or on your own computer while you develop. If you open the app from a file and the microphone is refused, publish it first, as in the last lesson.',
      },
    },
  ],
  quiz: [
    {
      question: {
        ar: 'تعذّر صوت النموذج فاستعمل التطبيق صوت الجهاز. ماذا يفعل أيضاً؟',
        en: 'The model’s voice failed and the app used the device voice. What else should it do?',
      },
      options: [
        { ar: 'لا شيء، فالمهم أن يُقرأ النص', en: 'Nothing, the text was read and that is enough' },
        { ar: 'يخبر المستخدم أن هذا صوت الجهاز', en: 'Tell the user this is the device voice' },
        { ar: 'يعيد طلب الصوت من النموذج حتى ينجح', en: 'Keep asking the model until it works' },
      ],
      answer: 1,
      why: {
        ar: 'إذا أخفيت البديل ظن المستخدم أن هذه جودة تطبيقك. والإعادة بلا حد تستهلك الحصة.',
        en: 'Hide the backup and people will think this is how good your app is. Retrying without a limit eats the quota.',
      },
    },
    {
      question: {
        ar: 'يعمل التسجيل على حاسوبك ولا يعمل على هاتف صديقك. ما السبب الأرجح إذا كنت لا تستعمل `recordVoice`؟',
        en: 'Recording works on your computer but not on a friend’s phone. If you are not using `recordVoice`, what is the likely cause?',
      },
      options: [
        { ar: 'صوت صديقك منخفض', en: 'Your friend speaks too quietly' },
        { ar: 'المفتاح لا يدعم الصوت', en: 'The key does not support voice' },
        { ar: 'متصفح الهاتف يسجل بصيغة أخرى', en: 'The phone’s browser records in another format' },
      ],
      answer: 2,
      why: {
        ar: 'الصيغ تختلف بين المتصفحات، والتحويل إلى صيغة واحدة يحل المشكلة.',
        en: 'Formats differ between browsers. Converting to one format solves it.',
      },
    },
  ],
  tryIt: { route: 'build/fasaha', label: { ar: 'جرّب قالب فصاحة للتدرب على الكلام', en: 'Try the Fasaha speaking template' } },
};
