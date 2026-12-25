/** Describe an app in your own words. Gemini writes it, and it runs here in a closed box. */
import { createAI, explain, fill, getLang, h, richText, store, t } from '../../warsha.js';
import { fileName, hasKey, hideKeys, KEY_WARNING, makeApp, saveFile } from '../download.js';
import { previewCss, previewPane } from '../preview-frame.js';
import { closestExample, exampleReply } from '../studio-examples.js';
import { buildChangePrompt, buildPrompt, buildRepairPrompt, checkCode, MAX_IDEA, parseReply, progressOf, styleCss, STYLES } from '../studio-prompt.js';
import { appPreview, copyButton, count, icon, link, onKeyChange, pageHead } from '../ui.js';
import { publishHelp, runHelp } from './build.js';

const SAVED = 'warsha.studio';
const KEEP_VERSIONS = 8;
const AUTO_REPAIRS = 2;

const IDEAS = [
  { ar: 'أصوّر شيئاً من غرفتي، فيكتب له بطاقة مثل بطاقات المتاحف', en: 'I photograph an object in my room and it writes a museum label for it' },
  { ar: 'يقسم فاتورة المطعم بين الأصدقاء ويكتب لهم رسالة لطيفة', en: 'Split a restaurant bill between friends and write them a kind message' },
  { ar: 'يعلّق على أعمالي المنزلية كأنها مباراة كرة قدم', en: 'Comment on my housework as if it were a football match' },
  { ar: 'لعبة كلمات لسهرة مع الأصدقاء: ثلاثة تلميحات ثم نخمّن', en: 'A word game for an evening with friends: three hints, then we guess' },
  { ar: 'يسألني خمسة أسئلة قبل أن أشتري شيئاً لأعرف هل أحتاجه', en: 'Ask me five questions before I buy something, to see if I need it' },
  { ar: 'دفتر أكتب فيه سطراً عن كل يوم وأرى كيف كان أسبوعي', en: 'A notebook with one line for each day that shows how my week went' },
  { ar: 'أتدرب فيه على مقابلة عمل: يسألني ثم يعلّق على جوابي', en: 'Practise a job interview: it asks, then comments on my answer' },
  { ar: 'يحوّل قائمة مهامي الطويلة إلى ثلاثة أشياء أبدأ بها اليوم', en: 'Turn my long to-do list into three things to start today' },
  { ar: 'يشرح مثلاً شعبياً ويعطيني موقفاً أستعمله فيه', en: 'Explain a proverb and give me a situation to use it in' },
  { ar: 'يقترح أسماء لمشروعي الصغير ويشرح سبب كل اسم', en: 'Suggest names for my small business and explain each one' },
  { ar: 'يكتب رسالة مهذبة إلى الجيران عن موضوع محرج', en: 'Write a polite note to my neighbours about something awkward' },
  { ar: 'أختار مزاجي فيكتب لي قصيدة قصيرة من أربعة أسطر', en: 'I pick a mood and it writes me a four-line poem' },
];

const openKeyBox = () => document.querySelector('#key-status')?.click();

/** The idea typed on the home page. It is read once, so that it does not come back later. */
function ideaFromHome() {
  try {
    const idea = sessionStorage.getItem('warsha.idea');
    sessionStorage.removeItem('warsha.idea');
    return idea ? idea.slice(0, MAX_IDEA) : '';
  } catch {
    return '';
  }
}

/** What was saved in this browser, with anything odd left out. */
function readSaved() {
  const saved = store.get(SAVED, null) ?? {};
  const versions = (Array.isArray(saved.versions) ? saved.versions : []).filter((v) => v && typeof v.js === 'string' && typeof v.css === 'string' && STYLES[v.style]);
  return {
    idea: typeof saved.idea === 'string' ? saved.idea.slice(0, MAX_IDEA) : '',
    style: STYLES[saved.style] ? saved.style : 'calm',
    lang: getLang(),
    versions,
    at: Math.min(Math.max(0, Number(saved.at) || 0), Math.max(0, versions.length - 1)),
  };
}

/** Survives a change of language, which draws the page again. */
let typedChange = '';

export default {
  id: 'studio',
  title: { ar: 'اطلب تطبيقاً', en: 'Describe an app' },
  render(root) {
    const state = readSaved();
    const fromHome = ideaFromHome();
    if (fromHome) state.idea = fromHome;
    let left = false;
    let working = null;
    let repairs = 0;
    /** What the browser reported about the version on show. */
    let reports = [];
    let shownAt = 0;
    let repairTimer = 0;

    const current = () => state.versions[state.at];
    const save = () => {
      if (hasKey(state.idea)) return;
      store.set(SAVED, { idea: state.idea, style: state.style, versions: state.versions.slice(-KEEP_VERSIONS), at: Math.max(0, state.at - Math.max(0, state.versions.length - KEEP_VERSIONS)) });
    };

    const ai = createAI({
      // A whole app takes longer to write than an answer, and strong models think in silence first.
      silenceMs: 120_000,
      totalMs: 420_000,
      onDemo: () => exampleReply(closestExample(state.idea), state.lang),
      onEvent: (event) => {
        if (event.type === 'refused' && working) {
          busyNote.textContent = t({ ar: `النموذج ${event.model} لم يكمل. أجرّب نموذجاً آخر.`, en: `${event.model} did not finish. Trying another model.` });
        }
      },
    });

    /* ---- the box that runs the app */

    const placeholder = h(
      'div',
      { class: 'st-empty' },
      appPreview({ id: 'studio', color: STYLES.calm.accent, uses: ['text'] }),
      h('h2', {}, t({ ar: 'سيظهر تطبيقك هنا', en: 'Your app will appear here' })),
      h(
        'ul',
        {},
        h('li', {}, t({ ar: 'يعمل هنا داخل صندوق معزول، فلا يصل إلى مفتاحك.', en: 'Here it runs in a closed box, with no way to reach your key.' })),
        h('li', {}, t({ ar: 'الكود يكتبه الذكاء الاصطناعي وقد يخطئ. جرّبه جيداً قبل أن تعتمد عليه.', en: 'AI writes the code and can get it wrong. Try it well before you rely on it.' })),
        h('li', {}, t({ ar: 'إذا لم يعجبك شيء، اطلب تغييره بكلامك.', en: 'If you do not like something, ask for a change in your own words.' })),
      ),
    );
    const pane = previewPane({
      title: { ar: 'تطبيقك', en: 'Your app' },
      note: { ar: 'الردود داخل هذا الصندوق أمثلة. افتح الملف الذي تحمّله وأضف مفتاحك لترى ردود Gemini.', en: 'Replies inside this box are examples. Open the file you download and add your key to see replies from Gemini.' },
      onShown: () => {
        shownAt = performance.now();
      },
      onError: ({ message, near, starting }) => {
        const line = near ? `${message} (near: ${near})` : message;
        if (/ResizeObserver loop/.test(line) || reports.includes(line)) return;
        reports.push(line);
        drawTrouble();
        // Errors while the app opens are repaired at once. Later ones wait for a click, so that
        // the app is not replaced while somebody is using it.
        const early = starting || performance.now() - shownAt < 2500;
        if (!early || working || !mayRepairAlone()) return;
        clearTimeout(repairTimer);
        repairTimer = setTimeout(() => !left && !working && repair({ alone: true }), 700); // more errors may follow
      },
    });

    const mayRepairAlone = () => repairs < AUTO_REPAIRS && !ai.isDemo && !current()?.example;

    async function showCurrent() {
      clearTimeout(repairTimer);
      reports = [];
      const version = current();
      if (!version) return;
      shownAt = Infinity;
      try {
        const html = await build(version, { forPreview: true });
        if (left || version !== current()) return;
        shownAt = performance.now();
        pane.show(html);
      } catch (error) {
        // The bundler refuses a file that could not work at all.
        reports.push(error.message === 'key_inside' ? 'There is a key in the code. Remove it.' : error.message);
        pane.clear();
      }
      if (!left) drawTrouble();
    }

    const build = (version, { forPreview }) =>
      makeApp({
        js: version.js,
        css: forPreview ? [styleCss(version.style), version.css, previewCss(version.lang)] : [styleCss(version.style), version.css],
        config: version.color ? { color: version.color } : {},
        title: version.title,
        lang: version.lang,
      });

    /* ---- asking Gemini */

    const STEPS = [
      ['wait', { ar: 'يقرأ النموذج فكرتك ويخطط', en: 'The model reads your idea and plans' }],
      ['css', { ar: 'يكتب الشكل', en: 'It writes the look' }],
      ['js', { ar: 'يكتب الكود', en: 'It writes the code' }],
      ['check', { ar: 'أفحص الكود', en: 'The code is checked' }],
    ];
    const busyTitle = h('h2', {});
    const busySteps = h('ol', { class: 'st-steps' });
    const busyNote = h('p', { class: 'w-note', role: 'status' });
    const busyTime = h('span', { class: 'st-time', 'aria-hidden': 'true' });
    const busy = h(
      'section',
      { class: 'st-busy', hidden: true, 'aria-label': t({ ar: 'ما يحدث الآن', en: 'What is happening now' }) },
      h('div', { class: 'st-busy-head' }, busyTitle, busyTime),
      busySteps,
      busyNote,
      h('button', { class: 'w-btn w-quiet', type: 'button', onclick: () => working?.abort() }, icon('stop', 18), t({ ar: 'أوقف', en: 'Stop' })),
    );
    const failure = h('div', { class: 'st-failure', role: 'alert', hidden: true });

    let stepKey = '';
    function drawSteps(stage, lines = 0) {
      const now = Math.max(0, STEPS.findIndex(([id]) => id === ({ plan: 'wait', notes: 'check' }[stage] ?? stage)));
      const key = `${now}/${lines}`;
      if (key === stepKey) return;
      stepKey = key;
      fill(
        busySteps,
        STEPS.map(([id, name], i) =>
          h(
            'li',
            { 'data-state': i < now ? 'done' : i === now ? 'now' : 'later', 'aria-current': i === now ? 'step' : null },
            h('span', { class: 'st-tick', 'aria-hidden': 'true' }, i < now ? icon('check', 16) : null),
            h('span', { class: i === now ? 'w-busy' : null }, t(name)),
            id === 'js' && lines ? h('span', { class: 'w-note' }, count(lines, { one: 'سطر واحد', two: 'سطران', few: 'أسطر', many: 'سطراً' }, { one: '1 line', many: 'lines' })) : null,
          ),
        ),
      );
    }

    /**
     * One request and what follows from it. `kind` is new, change or repair.
     * Whatever goes wrong, the app on show and the words of the user stay.
     */
    async function ask(kind, request, { title, label, simpler }) {
      if (working) return;
      clearTimeout(repairTimer);
      working = new AbortController();
      const mine = working;
      const demo = ai.isDemo;
      const from = current();
      const started = performance.now();
      const clock = setInterval(() => (busyTime.textContent = `${Math.round((performance.now() - started) / 1000)}s`), 1000);
      failure.hidden = true;
      busy.hidden = false;
      busyTitle.textContent = title;
      busyTime.textContent = '';
      busyNote.textContent = demo ? '' : t({ ar: 'قد يستغرق هذا دقيقة أو أكثر.', en: 'This can take a minute or more.' });
      stepKey = '';
      drawSteps('wait');
      drawForms();
      busy.scrollIntoView({ block: 'nearest' });
      try {
        const text = await ai.text({
          ...request,
          signal: mine.signal,
          onText: (soFar) => {
            const { stage, lines } = progressOf(soFar);
            drawSteps(stage, lines);
          },
        });
        if (left) return;
        drawSteps('check');
        const reply = parseReply(text);
        if (reply.cut) throw Object.assign(new Error('cut'), { code: 'cut_short' });
        if (!reply.js) throw Object.assign(new Error('no code'), { code: 'no_app', words: reply.notes });
        const example = demo ? closestExample(state.idea) : null;
        state.versions.push({
          kind,
          label,
          title: reply.title || t({ ar: 'تطبيقي', en: 'My app' }),
          css: reply.css || (kind === 'new' ? '' : from?.css ?? ''),
          js: reply.js,
          notes: reply.notes,
          style: kind === 'new' ? state.style : from.style,
          color: example ? STYLES[state.style].accent : (from && kind !== 'new' && from.color) || '',
          lang: kind === 'new' ? state.lang : from.lang,
          example: Boolean(example),
          model: demo ? '' : ai.lastModel,
        });
        state.versions = state.versions.slice(-KEEP_VERSIONS);
        state.at = state.versions.length - 1;
        save();
        change.value = '';
        typedChange = '';
        working = null;
        drawAll();
        await showCurrent();
        if (kind === 'new' && !left) {
          results.querySelector('h2')?.focus({ preventScroll: true });
          // On a phone the app stands below the form, and the app is what everyone waits for.
          if (matchMedia('(max-width: 900px)').matches) paneBox.scrollIntoView({ block: 'start' });
          else results.scrollIntoView({ block: 'nearest' });
        }
        const found = checkCode(reply.js);
        if (!left && found.length && mayRepairAlone() && !working) repair({ alone: true });
      } catch (error) {
        if (!left && error.code !== 'cancelled') drawFailure(error, { kind, simpler });
      } finally {
        clearInterval(clock);
        if (working === mine || !working) {
          working = null;
          busy.hidden = true;
          if (!left) drawForms();
        }
      }
    }

    function drawFailure(error, { kind, simpler }) {
      const cut = error.code === 'cut_short';
      const again = () => (kind === 'change' ? askChange() : kind === 'repair' ? repair() : askNew());
      failure.hidden = false;
      fill(
        failure,
        h(
          'p',
          {},
          cut
            ? t({ ar: 'كان التطبيق كبيراً، فتوقف الرد قبل أن يكتمل.', en: 'The app was large, and the answer stopped before the end.' })
            : error.code === 'no_app'
              ? t({ ar: 'لم يكتب النموذج تطبيقاً. جرّب وصفاً أوضح.', en: 'The model did not write an app. Try a clearer description.' })
              : explain(error),
        ),
        error.words ? h('blockquote', { dir: 'auto' }, hideKeys(error.words).slice(0, 400)) : null,
        h(
          'div',
          { class: 'w-row' },
          (cut || error.code === 'timeout') && !simpler && kind !== 'repair'
            ? h('button', { class: 'w-btn', type: 'button', onclick: () => (kind === 'change' ? askChange({ simpler: true }) : askNew({ simpler: true })) }, t({ ar: 'اكتب نسخة أبسط', en: 'Write a simpler version' }))
            : null,
          h('button', { class: 'w-btn w-quiet', type: 'button', onclick: again }, icon('refresh', 18), t({ ar: 'أعد المحاولة', en: 'Try again' })),
          ['no_key', 'bad_key', 'forbidden', 'region'].includes(error.code) ? link('doctor', {}, t({ ar: 'افحص المفتاح', en: 'Check the key' })) : null,
        ),
      );
      failure.scrollIntoView({ block: 'nearest' });
    }

    function askNew({ simpler = false } = {}) {
      const text = state.idea.trim();
      ideaProblem.textContent = '';
      if (!text) {
        ideaProblem.textContent = t({ ar: 'اكتب فكرتك أولاً، ولو بجملة واحدة.', en: 'Write your idea first. One sentence is enough.' });
        return idea.focus();
      }
      if (hasKey(text)) {
        ideaProblem.textContent = t(KEY_WARNING);
        return undefined;
      }
      repairs = 0;
      return ask('new', buildPrompt({ idea: text, lang: state.lang, style: state.style, simpler }), {
        title: ai.isDemo ? t({ ar: 'أجهز أقرب مثال', en: 'Getting the closest example' }) : t({ ar: 'يكتب Gemini تطبيقك', en: 'Gemini is writing your app' }),
        label: text.slice(0, 80),
        simpler,
      });
    }

    function askChange({ simpler = false } = {}) {
      const text = change.value.trim();
      const version = current();
      changeProblem.textContent = '';
      if (!text) {
        changeProblem.textContent = t({ ar: 'اكتب ما تريد تغييره.', en: 'Write what you want to change.' });
        return change.focus();
      }
      if (hasKey(text)) {
        changeProblem.textContent = t(KEY_WARNING);
        return undefined;
      }
      if (ai.isDemo) {
        fill(changeProblem, t({ ar: 'التعديل يكتبه Gemini، فهو يحتاج إلى مفتاحك المجاني.', en: 'Gemini writes the change, so it needs your free key.' }), ' ', h('button', { class: 'b-link', type: 'button', onclick: openKeyBox }, t({ ar: 'أضف مفتاحك', en: 'Add your key' })));
        return undefined;
      }
      repairs = 0;
      return ask('change', buildChangePrompt({ js: hideKeys(version.js), css: version.css, change: text, lang: version.lang, style: version.style, simpler }), {
        title: t({ ar: 'يعدّل Gemini تطبيقك', en: 'Gemini is changing your app' }),
        label: text.slice(0, 80),
        simpler,
      });
    }

    function repair({ alone = false } = {}) {
      const version = current();
      const problem = [...checkCode(version.js).map((item) => item.fix), ...reports].map((line) => hideKeys(line));
      if (!problem.length || ai.isDemo) return undefined;
      if (alone) repairs += 1;
      return ask('repair', buildRepairPrompt({ js: hideKeys(version.js), css: version.css, problem, lang: version.lang, style: version.style }), {
        title: alone
          ? t({ ar: `وجدت خطأ، ويصلحه Gemini الآن (${repairs} من ${AUTO_REPAIRS})`, en: `Something was wrong. Gemini is repairing it (${repairs} of ${AUTO_REPAIRS})` })
          : t({ ar: 'يصلح Gemini التطبيق', en: 'Gemini is repairing the app' }),
        label: t({ ar: 'إصلاح', en: 'Repair' }),
      });
    }

    /* ---- describing the app */

    const idea = h('textarea', {
      class: 'w-input st-idea',
      id: 'st-idea',
      dir: 'auto',
      rows: 4,
      maxlength: MAX_IDEA,
      value: state.idea,
      placeholder: t({ ar: 'ماذا يفعل التطبيق؟ لمن؟ ماذا يكتب المستخدم وماذا يرى؟', en: 'What does the app do? For whom? What does the user type, and what do they see?' }),
      oninput: () => {
        state.idea = idea.value;
        save();
      },
    });
    const ideaProblem = h('p', { class: 'w-error', role: 'alert' });
    const writeButton = h('button', { class: 'w-btn st-write', type: 'submit' });
    const keyLine = h('p', { class: 'w-note' });
    const chips = h('div', { class: 'st-chips' });
    let firstIdea = 0;
    function drawChips() {
      const some = Array.from({ length: 4 }, (_, i) => IDEAS[(firstIdea + i) % IDEAS.length]);
      fill(
        chips,
        some.map((text) =>
          h(
            'button',
            {
              type: 'button',
              onclick: () => {
                idea.value = t(text);
                state.idea = idea.value;
                save();
                idea.focus();
              },
            },
            t(text),
          ),
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'st-more-ideas',
            onclick: () => {
              firstIdea = (firstIdea + 4) % IDEAS.length;
              drawChips();
              chips.querySelector('.st-more-ideas').focus();
            },
          },
          icon('refresh', 16),
          t({ ar: 'أفكار أخرى', en: 'Other ideas' }),
        ),
      );
    }
    drawChips();

    const styleChoice = (name, chosen, onPick) =>
      h(
        'div',
        { class: 'st-styles' },
        Object.entries(STYLES).map(([id, style]) =>
          h(
            'label',
            { class: 'st-style', style: { '--st-bg': style.light[0], '--st-ink': style.light[3], '--st-accent': style.accent, '--st-mark': style.light[7], '--st-radius': style.vars['--w-radius'] } },
            h('input', { type: 'radio', name, checked: id === chosen, onchange: () => onPick(id) }),
            h('span', { class: 'st-sample', 'aria-hidden': 'true' }, h('i', {}), h('i', {}), h('i', {})),
            h('span', {}, t(style.name)),
          ),
        ),
      );

    const composer = h(
      'form',
      {
        class: 'st-composer',
        onsubmit: (event) => {
          event.preventDefault();
          askNew();
        },
      },
      h('label', { class: 'w-label', for: 'st-idea' }, t({ ar: 'ما فكرتك؟', en: 'What is your idea?' })),
      idea,
      chips,
      h(
        'fieldset',
        { class: 'b-group' },
        h('legend', { class: 'w-label' }, t({ ar: 'الشكل', en: 'Style' })),
        styleChoice('st-style', state.style, (id) => {
          state.style = id;
          save();
        }),
      ),
      h(
        'fieldset',
        { class: 'b-group' },
        h('legend', { class: 'w-label' }, t({ ar: 'لغة التطبيق', en: 'Language of the app' })),
        h(
          'div',
          { class: 'b-choice' },
          [
            ['ar', 'العربية'],
            ['en', 'English'],
          ].map(([lang, name]) => h('label', { lang }, h('input', { type: 'radio', name: 'st-lang', checked: state.lang === lang, onchange: () => (state.lang = lang) }), h('span', {}, name))),
        ),
      ),
      writeButton,
      ideaProblem,
      keyLine,
    );
    const composerBox = h('div', {});

    /* ---- the result */

    const results = h('div', { class: 'st-results' });
    const trouble = h('div', { class: 'st-trouble', role: 'alert', hidden: true });
    const change = h('textarea', {
      class: 'w-input',
      id: 'st-change',
      value: typedChange,
      oninput: () => (typedChange = change.value),
      dir: 'auto',
      rows: 2,
      maxlength: 600,
      placeholder: t({ ar: 'مثال: كبّر الأزرار، وأضف زراً ينسخ النتيجة', en: 'Example: make the buttons bigger, and add one that copies the result' }),
    });
    const changeProblem = h('p', { class: 'w-error', role: 'alert' });
    const changeButton = h('button', { class: 'w-btn', type: 'submit' }, icon('studio', 18), t({ ar: 'غيّره', en: 'Change it' }));
    const fileResult = h('div', { class: 'b-result', role: 'status', hidden: true });

    function drawTrouble() {
      const version = current();
      const found = version ? checkCode(version.js) : [];
      trouble.hidden = !found.length && !reports.length;
      if (trouble.hidden) return;
      fill(
        trouble,
        h('h3', {}, icon('warning', 22), reports.length ? t({ ar: 'في التطبيق خطأ', en: 'The app has an error' }) : t({ ar: 'في الكود ما يحتاج إلى إصلاح', en: 'Something in the code needs a repair' })),
        found.length ? h('ul', {}, found.map((item) => h('li', {}, t(item)))) : null,
        reports.length ? h('details', {}, h('summary', {}, t({ ar: 'الرسالة التقنية', en: 'The technical message' })), h('pre', { dir: 'ltr' }, hideKeys(reports.slice(0, 5).join('\n')))) : null,
        h(
          'div',
          { class: 'w-row' },
          ai.isDemo
            ? t({ ar: 'الإصلاح يكتبه Gemini، فهو يحتاج إلى مفتاحك.', en: 'Gemini writes the repair, so it needs your key.' })
            : h('button', { class: 'w-btn', type: 'button', onclick: () => repair() }, t({ ar: 'أصلحه', en: 'Repair it' })),
          state.at > 0 ? h('button', { class: 'w-btn w-quiet', type: 'button', onclick: () => pick(state.at - 1) }, t({ ar: 'ارجع إلى النسخة السابقة', en: 'Go back to the version before' })) : null,
        ),
      );
    }

    function pick(index) {
      if (working || !state.versions[index]) return;
      state.at = index;
      repairs = AUTO_REPAIRS; // an old version is shown as it was, and is repaired only on request
      save();
      drawAll();
      showCurrent();
    }

    async function download(name) {
      const version = current();
      fileResult.hidden = false;
      if (checkCode(version.js).some((item) => item.serious)) {
        fill(fileResult, icon('warning', 26), h('p', {}, t({ ar: 'أوقفت التحميل لأن الكود يحاول ما لا يجوز له. اضغط «أصلحه» أولاً.', en: 'The download is stopped, because the code tries something it should not. Press "Repair it" first.' })));
        return;
      }
      try {
        const html = await build(version, { forPreview: false });
        const file = name ?? fileName(version.title);
        saveFile(file, html);
        fill(
          fileResult,
          icon('check', 26),
          h(
            'div',
            {},
            h('strong', {}, t({ ar: 'نزل ملفك:', en: 'Your file is downloading:' }), ' ', h('bdi', {}, file)),
            h('p', {}, t({ ar: 'افتحه من مجلد التنزيلات. يعمل بأمثلة حتى تضيف مفتاحك في آخر الصفحة.', en: 'Open it from your Downloads folder. It works with examples until you add your key at the end of the page.' })),
          ),
        );
      } catch (error) {
        fill(fileResult, icon('warning', 26), h('p', {}, error.message === 'key_inside' ? t(KEY_WARNING) : t({ ar: 'تعذر تجهيز الملف. اضغط «أصلحه» ثم أعد المحاولة.', en: 'The file could not be prepared. Press "Repair it", then try again.' })));
      }
    }

    function restyle(id) {
      const version = current();
      if (!version || working) return;
      state.versions.push({ ...version, kind: 'style', label: `${t({ ar: 'الشكل:', en: 'Style:' })} ${t(STYLES[id].name)}`, style: id, color: STYLES[id].accent });
      state.versions = state.versions.slice(-KEEP_VERSIONS);
      state.at = state.versions.length - 1;
      save();
      drawAll();
      showCurrent();
      results.querySelector('input[name="st-restyle"]:checked')?.focus();
    }

    function codeView(version) {
      const block = (name, text) => {
        const safe = hideKeys(text);
        return h(
          'div',
          { class: 'st-code' },
          h('div', { class: 'st-code-head' }, h('code', { dir: 'ltr' }, name), h('span', { class: 'w-note' }, count(safe.split('\n').length, { one: 'سطر واحد', two: 'سطران', few: 'أسطر', many: 'سطراً' }, { one: '1 line', many: 'lines' })), copyButton(() => safe)),
          h('pre', { dir: 'ltr', tabindex: 0, 'aria-label': name }, h('code', {}, safe)),
        );
      };
      return h(
        'details',
        { class: 'b-more' },
        h('summary', {}, t({ ar: 'اقرأ الكود', en: 'Read the code' })),
        h('p', {}, t({ ar: 'هذا كل ما كُتب لتطبيقك. الأول يحدد ما يفعله، والثاني يحدد شكله.', en: 'This is everything that was written for your app. The first file says what it does, the second how it looks.' })),
        block('app.js', version.js),
        version.css ? block('style.css', version.css) : null,
      );
    }

    function versionList() {
      if (state.versions.length < 2) return null;
      return h(
        'section',
        { class: 'st-versions' },
        h(
          'div',
          { class: 'st-versions-head' },
          h('h3', {}, t({ ar: 'النسخ', en: 'Versions' })),
          h('button', { class: 'w-btn w-quiet', type: 'button', disabled: state.at === 0, onclick: () => pick(state.at - 1) }, t({ ar: 'تراجع', en: 'Undo' })),
        ),
        h(
          'ol',
          {},
          state.versions.map((version, i) =>
            h(
              'li',
              {},
              h(
                'button',
                { type: 'button', 'aria-current': i === state.at ? 'true' : null, onclick: () => pick(i) },
                h('span', { class: 'st-version-number', 'aria-hidden': 'true' }, i + 1),
                h('span', { dir: 'auto' }, version.label || version.title),
              ),
            ),
          ),
        ),
      );
    }

    function drawResults() {
      const version = current();
      results.hidden = !version;
      paneBox.dataset.empty = String(!version);
      bar.hidden = !version;
      if (!version) return;
      fileResult.hidden = true;
      fill(
        results,
        h(
          'section',
          { class: 'st-about' },
          h('h2', { tabindex: -1, dir: 'auto' }, version.title),
          version.example
            ? h(
                'p',
                { class: 'st-example' },
                h('span', { class: 'w-badge', 'data-state': 'demo' }, t({ ar: 'مثال جاهز', en: 'Prepared example' })),
                ' ',
                t({ ar: 'هذا أقرب مثال إلى فكرتك، ولم يُكتب لها.', en: 'This is the closest example to your idea. It was not written for it.' }),
                ' ',
                h('button', { class: 'b-link', type: 'button', onclick: openKeyBox }, t({ ar: 'أضف مفتاحك ليكتب Gemini فكرتك', en: 'Add your key so that Gemini writes yours' })),
              )
            : h('p', { class: 'w-note' }, t({ ar: 'كتبه الذكاء الاصطناعي، وقد يخطئ. جرّبه قبل أن ترسله لأحد.', en: 'Written by AI, and it can be wrong. Try it before you send it to anyone.' }), version.model ? [' ', h('code', { dir: 'ltr' }, version.model)] : null),
          version.notes ? h('div', {}, richText(hideKeys(version.notes))) : null,
        ),
        trouble,
        h(
          'form',
          {
            class: 'b-suggest',
            onsubmit: (event) => {
              event.preventDefault();
              askChange();
            },
          },
          h('label', { class: 'w-label', for: 'st-change' }, t({ ar: 'ماذا تريد أن تغيّر؟', en: 'What would you like to change?' })),
          change,
          changeButton,
          changeProblem,
        ),
        h('fieldset', { class: 'b-group st-restyle' }, h('legend', { class: 'w-label' }, t({ ar: 'بدّل الشكل', en: 'Switch the style' })), styleChoice('st-restyle', version.style, restyle)),
        versionList(),
        h(
          'section',
          { class: 'b-part st-take' },
          h('button', { class: 'w-btn b-download', type: 'button', onclick: () => download() }, icon('download', 20), t({ ar: 'حمّل التطبيق', en: 'Download the app' })),
          fileResult,
          h('details', { class: 'b-more' }, h('summary', {}, t({ ar: 'شغّله الآن بمفتاحي', en: 'Run it now with my key' })), runHelp({ writtenByAI: true })),
          h('details', { class: 'b-more' }, h('summary', {}, t({ ar: 'انشره مجاناً برابط للجميع', en: 'Publish it free, with a link for everyone' })), publishHelp({ onIndex: () => download('index.html') })),
          codeView(version),
        ),
      );
    }

    /** With an app on the bench, a new idea steps back behind one line. */
    function drawComposer() {
      if (!current()) fill(composerBox, composer);
      else fill(composerBox, h('details', { class: 'b-more st-new', open: Boolean(fromHome) && !composerBox.dataset.used }, h('summary', {}, t({ ar: 'ابدأ بفكرة جديدة', en: 'Start with a new idea' })), composer));
      composerBox.dataset.used = 'yes';
    }

    function drawForms() {
      const busyNow = Boolean(working);
      writeButton.disabled = busyNow;
      changeButton.disabled = busyNow;
      fill(writeButton, icon('studio', 20), ai.isDemo ? t({ ar: 'أرني مثالاً', en: 'Show me an example' }) : t({ ar: 'اكتب التطبيق', en: 'Write the app' }));
      fill(
        keyLine,
        ai.isDemo
          ? [t({ ar: 'أنت في وضع التجربة: سترى أقرب مثال جاهز. ليكتب Gemini فكرتك أنت،', en: 'You are in demo mode and will see the closest prepared example. For your own idea,' }), ' ', h('button', { class: 'b-link', type: 'button', onclick: openKeyBox }, t({ ar: 'أضف مفتاحك المجاني', en: 'add your free key' }))]
          : t({ ar: 'تُرسل فكرتك إلى Gemini بمفتاحك. قد تراجعها Google في الخطة المجانية، فلا تكتب أسراراً. لا تسمح شروطها بتطبيقات لمن هم دون 18 سنة ولا بالنصائح الطبية.', en: 'Your idea is sent to Gemini with your key. On the free plan Google may review it, so leave out secrets. Its terms do not allow apps for people under 18 or medical advice.' }),
      );
    }

    function drawAll() {
      drawResults();
      drawComposer();
      drawForms();
      drawTrouble();
    }

    const paneBox = h('div', { class: 'b-preview st-pane' }, placeholder, pane.element);
    const bar = h(
      'div',
      { class: 'b-bar' },
      h('button', { class: 'w-btn w-quiet', type: 'button', onclick: () => paneBox.scrollIntoView({ block: 'start' }) }, t({ ar: 'شاهد التطبيق', en: 'See the app' })),
      h('button', { class: 'w-btn', type: 'button', onclick: () => results.querySelector('.b-download').scrollIntoView({ block: 'center' }) }, icon('download', 18), t({ ar: 'خذ الملف', en: 'Get the file' })),
    );
    fill(
      root,
      pageHead({
        title: { ar: 'صف تطبيقك، وسيكتبه Gemini', en: 'Describe your app, and Gemini writes it' },
        lead: { ar: 'اكتب كما تشرح لصديق. ثم جرّب ما كُتب وغيّره بكلامك، وخذه معك في ملف واحد.', en: 'Write as if you were explaining it to a friend. Then try the result, change it in your own words, and take it with you as one file.' },
      }),
      h('div', { class: 's-in b-editor st-editor' }, h('div', { class: 'b-side' }, busy, failure, results, composerBox), paneBox),
      bar,
    );
    drawAll();
    showCurrent();

    const stopListening = onKeyChange(() => {
      drawForms();
      drawTrouble();
    });
    return () => {
      left = true;
      clearTimeout(repairTimer);
      working?.abort();
      stopListening();
      pane.destroy();
    };
  },
};
