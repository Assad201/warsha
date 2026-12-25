/** The lessons: a list with progress, and one page for each lesson. */
import { fill, h, richText, store, t } from '../../warsha.js';
import { lessons } from '../../content/lessons.js';
import { codeWords, copyButton, count, drawing, icon, link, pageHead, path, rect } from '../ui.js';

/* ---------------------------------------------------------------- progress */

const PROGRESS = 'warsha.progress';

function readDone() {
  const saved = store.get(PROGRESS, null);
  const ids = Array.isArray(saved?.done) ? saved.done : [];
  return new Set(ids.filter((id) => lessons.some((lesson) => lesson.id === id)));
}

function setDone(id, done) {
  const ids = readDone();
  if (done) ids.add(id);
  else ids.delete(id);
  store.set(PROGRESS, { done: [...ids] });
}

const minutes = (n) => count(n, { one: 'دقيقة واحدة', two: 'دقيقتان', few: 'دقائق', many: 'دقيقة' }, { one: '1 minute', many: 'minutes' });

export default {
  id: 'learn',
  title: { ar: 'الدروس', en: 'Lessons' },
  render(root, { rest, setTitle }) {
    if (!rest) return showList(root);
    const lesson = lessons.find((item) => item.id === rest);
    if (!lesson) return showUnknown(root);
    setTitle?.(lesson.title);
    return showLesson(root, lesson);
  },
};

/* ---------------------------------------------------------------- the list */

function showList(root) {
  const done = readDone();
  const next = lessons.find((lesson) => !done.has(lesson.id));
  const total = lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
  fill(
    root,
    pageHead({
      title: { ar: 'تعلّم خطوة بخطوة', en: 'Learn step by step' },
      lead: {
        ar: `${count(lessons.length, { one: 'درس واحد', two: 'درسان', few: 'دروس', many: 'درساً' }, { one: '1 lesson', many: 'lessons' })}، نحو ${minutes(total)} في المجموع. اقرأ، ثم جرّب، ثم اختبر فهمك.`,
        en: `${lessons.length} short lessons, about ${total} minutes in all. Read, try it, then check what you understood.`,
      },
      art: drawing(200, 130, null, rect(8, 86, 184, 34, 'd-ink', 4), rect(20, 54, 164, 32, 'd-mark', 4), rect(14, 24, 150, 30, 'd-board', 4), rect(130, 24, 14, 44, 'd-mark'), rect(30, 34, 60, 9, 'd-white'), rect(40, 65, 80, 9, 'd-ink'), rect(26, 98, 100, 9, 'd-cut')),
    }),
    h(
      'section',
      { class: 's-in learn-list' },
      h(
        'div',
        { class: 'learn-status' },
        progressRuler(done),
        h(
          'p',
          {},
          done.size === 0
            ? t({ ar: 'لم تبدأ بعد. يُحفظ تقدمك في هذا المتصفح فقط.', en: 'Not started yet. Your progress is saved in this browser only.' })
            : t({ ar: `أنهيت ${done.size} من ${lessons.length}.`, en: `${done.size} of ${lessons.length} finished.` }),
        ),
        next
          ? link(`learn/${next.id}`, { class: 'w-btn' }, done.size ? t({ ar: 'تابع من حيث توقفت', en: 'Continue where you stopped' }) : t({ ar: 'ابدأ الدرس الأول', en: 'Start the first lesson' }), icon('arrow', 18))
          : link('studio', { class: 'w-btn' }, t({ ar: 'أنهيت الدروس. ابنِ تطبيقك', en: 'All done. Build your app' }), icon('arrow', 18)),
      ),
      h(
        'ol',
        { class: 'learn-sheet' },
        lessons.map((lesson, i) => {
          const isDone = done.has(lesson.id);
          return h(
            'li',
            { 'data-state': isDone ? 'done' : lesson === next ? 'next' : null },
            link(
              `learn/${lesson.id}`,
              {},
              h('span', { class: 'learn-number', 'aria-hidden': 'true' }, isDone ? icon('check', 26) : i + 1),
              h('span', { class: 'learn-row-text' }, h('strong', {}, t(lesson.title)), h('span', {}, codeWords(t(lesson.goal)))),
              h('span', { class: 'learn-minutes' }, isDone && h('span', { class: 'w-hidden-text' }, t({ ar: 'منتهٍ، ', en: 'Finished, ' })), minutes(lesson.minutes)),
            ),
          );
        }),
      ),
    ),
  );
}

/** A ruler with one mark for each lesson. The sentence beside it says the same in words. */
function progressRuler(done) {
  const step = 480 / lessons.length;
  return drawing(
    480,
    44,
    'learn-ruler',
    rect(0, 8, 480, 36, 'd-soft', 4),
    lessons.map((lesson, i) => done.has(lesson.id) && rect(i * step, 8, step, 36, 'd-mark')),
    lessons.map((lesson, i) => i > 0 && path(`M${i * step - 1} 8h2v${i % 2 ? 14 : 22}h-2z`, 'learn-tick')),
    rect(0, 40, 480, 4, 'd-ink'),
  );
}

function showUnknown(root) {
  fill(
    root,
    h('div', { class: 's-plain' }, h('h1', {}, t({ ar: 'لا يوجد درس بهذا الاسم', en: 'There is no lesson with this name' })), link('learn', { class: 'w-btn' }, t({ ar: 'كل الدروس', en: 'All lessons' }))),
  );
}

/* --------------------------------------------------------------- one lesson */

function showLesson(root, lesson) {
  const at = lessons.indexOf(lesson);
  const finish = h('div', { class: 'learn-finish' });
  const contents = h('nav', { class: 'learn-side', 'aria-label': t({ ar: 'كل الدروس', en: 'All lessons' }) });
  const refresh = () => {
    drawContents(contents, lesson);
    drawFinish(finish, lesson, refresh);
  };
  refresh();
  fill(
    root,
    h(
      'div',
      { class: 's-in learn-lesson' },
      contents,
      h(
        'article',
        { class: 'learn-body' },
        h(
          'header',
          { class: 'learn-head' },
          h('p', { class: 'learn-where' }, link('learn', {}, t({ ar: 'الدروس', en: 'Lessons' })), h('span', {}, t({ ar: `الدرس ${at + 1} من ${lessons.length}`, en: `Lesson ${at + 1} of ${lessons.length}` })), h('span', {}, minutes(lesson.minutes))),
          h('h1', {}, t(lesson.title)),
          h('p', { class: 'learn-goal' }, h('strong', {}, t({ ar: 'الهدف: ', en: 'Goal: ' })), codeWords(t(lesson.goal))),
        ),
        lesson.blocks.map(drawBlock),
        lesson.tryIt &&
          h(
            'aside',
            { class: 'learn-try' },
            h('p', {}, t({ ar: 'جرّب بيدك الآن', en: 'Now try it yourself' })),
            link(String(lesson.tryIt.route).replace(/^#?\/?/, ''), { class: 'w-btn' }, t(lesson.tryIt.label), icon('arrow', 18)),
          ),
        lesson.quiz?.length > 0 && drawQuiz(lesson, () => {
          setDone(lesson.id, true);
          refresh();
        }),
        finish,
        neighbours(at),
      ),
    ),
  );
}

function drawContents(place, current) {
  const done = readDone();
  fill(
    place,
    h('ol', {}, lessons.map((lesson, i) =>
      h('li', {}, link(`learn/${lesson.id}`, { 'aria-current': lesson === current ? 'page' : null }, h('span', { class: 'learn-side-mark', 'aria-hidden': 'true' }, done.has(lesson.id) ? icon('check', 16) : i + 1), t(lesson.title))),
    )),
  );
}

function drawFinish(place, lesson, refresh) {
  const isDone = readDone().has(lesson.id);
  fill(
    place,
    h('p', { role: 'status' }, isDone && [icon('check', 22), ' ', t({ ar: 'أنهيت هذا الدرس.', en: 'You finished this lesson.' })]),
    h(
      'button',
      {
        class: 'w-btn w-quiet',
        type: 'button',
        onclick: () => {
          setDone(lesson.id, !isDone);
          refresh();
          place.querySelector('button').focus();
        },
      },
      isDone ? t({ ar: 'أعده إلى غير المنتهي', en: 'Mark as not finished' }) : t({ ar: 'أنهيت الدرس', en: 'Mark as finished' }),
    ),
  );
}

function neighbours(at) {
  const [before, after] = [lessons[at - 1], lessons[at + 1]];
  return h(
    'nav',
    { class: 'learn-next', 'aria-label': t({ ar: 'السابق والتالي', en: 'Previous and next' }) },
    before && link(`learn/${before.id}`, { class: 'learn-before' }, h('small', {}, t({ ar: 'السابق', en: 'Previous' })), h('span', {}, t(before.title))),
    after
      ? link(`learn/${after.id}`, { class: 'learn-after' }, h('small', {}, t({ ar: 'التالي', en: 'Next' })), h('span', {}, t(after.title)))
      : link('studio', { class: 'learn-after' }, h('small', {}, t({ ar: 'بعد الدروس', en: 'After the lessons' })), h('span', {}, t({ ar: 'ابنِ تطبيقك', en: 'Build your app' }))),
  );
}

/* ------------------------------------------------------------------ blocks */

const BLOCKS = {
  text: (block) => h('div', { class: 'learn-text' }, richText(t(block.text))),

  steps: (block) =>
    h('ol', { class: 'learn-steps' }, block.items.map((item) => h('li', {}, h('h2', {}, t(item.title)), h('div', {}, richText(t(item.text)))))),

  code: (block) =>
    h(
      'figure',
      { class: 'learn-code' },
      h('div', { class: 'learn-code-head' }, h('span', { dir: 'ltr' }, block.lang ?? 'text'), copyButton(() => t(block.code))),
      // A long line scrolls inside the box, so the box must be reachable with the keyboard.
      h('pre', { dir: 'ltr', tabindex: '0', role: 'region', 'aria-label': t({ ar: 'كود', en: 'Code' }) }, h('code', {}, t(block.code))),
      block.note && h('figcaption', {}, richText(t(block.note))),
    ),

  warning: (block) => note('warning', { ar: 'انتبه', en: 'Careful' }, block),
  tip: (block) => note('tip', { ar: 'فكرة', en: 'Tip' }, block),

  compare: (block) =>
    h(
      'div',
      { class: 'learn-compare' },
      [['bad', 'cross', block.bad], ['good', 'check', block.good]].map(([side, sign, half]) =>
        h('div', { 'data-side': side }, h('p', { class: 'learn-compare-label' }, icon(sign, 20), t(half.label)), h('p', { class: 'learn-compare-text', dir: 'auto' }, codeWords(t(half.text)))),
      ),
    ),
};

const note = (kind, title, block) => h('aside', { class: `learn-note learn-${kind}` }, icon(kind, 30), h('div', {}, h('strong', {}, t(title)), richText(t(block.text))));

/** A block of a kind this page does not know is skipped, so that new lessons cannot break it. */
const drawBlock = (block) => BLOCKS[block.type]?.(block);

/* -------------------------------------------------------------------- quiz */

function drawQuiz(lesson, onFinished) {
  let left = lesson.quiz.length;
  return h(
    'section',
    { class: 'learn-quiz', 'aria-labelledby': 'quiz-title' },
    h('h2', { id: 'quiz-title' }, t({ ar: 'تأكد من فهمك', en: 'Check your understanding' })),
    lesson.quiz.map((question, i) =>
      drawQuestion(question, `${lesson.id}-${i}`, () => {
        left -= 1;
        if (left === 0) onFinished();
      }),
    ),
  );
}

/** The first mistake gives another chance. After the second one the answer is shown. */
function drawQuestion(question, id, onAnswered) {
  let mistakes = 0;
  const say = h('div', { class: 'learn-why', role: 'status' });
  const buttons = question.options.map((option, i) => h('button', { type: 'button', onclick: () => choose(i) }, h('span', {}, codeWords(t(option)))));

  function choose(i) {
    const right = i === question.answer;
    if (!right) mistakes += 1;
    mark(buttons[i], right);
    if (!right && mistakes < 2 && question.options.length > 2) {
      buttons[i].disabled = true;
      fill(say, h('p', {}, t({ ar: 'ليست هذه. جرّب مرة أخرى.', en: 'Not this one. Try again.' })));
      buttons.find((button) => !button.disabled)?.focus();
      return;
    }
    mark(buttons[question.answer], true);
    for (const button of buttons) button.disabled = true;
    fill(say, h('strong', {}, right ? t({ ar: 'صحيح. ', en: 'Right. ' }) : t({ ar: 'الجواب هو الخيار المعلَّم. ', en: 'The marked option is the answer. ' })), codeWords(t(question.why)));
    say.tabIndex = -1;
    say.focus(); // the pressed button is disabled now, and the keyboard needs a place to continue from
    onAnswered();
  }

  function mark(button, right) {
    if (button.dataset.result) return;
    button.dataset.result = right ? 'right' : 'wrong';
    button.append(icon(right ? 'check' : 'cross', 20), h('span', { class: 'w-hidden-text' }, right ? t({ ar: ' (صحيح)', en: ' (right)' }) : t({ ar: ' (خطأ)', en: ' (wrong)' })));
  }

  return h('div', { class: 'learn-question', role: 'group', 'aria-labelledby': id }, h('p', { id }, codeWords(t(question.question))), h('div', { class: 'learn-options' }, buttons), say);
}
