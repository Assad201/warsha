/** Four real projects, and what broke in each of them. */
import { fill, h, t } from '../../warsha.js';
import { stories } from '../../content/stories.js';
import { circle, count, drawing, icon, link, pageHead, path, rect } from '../ui.js';

export default {
  id: 'stories',
  title: { ar: 'القصص', en: 'Stories' },
  render(root, { rest, setTitle }) {
    if (!rest) return showAll(root);
    const story = stories.find((item) => item.id === rest);
    if (!story) {
      fill(root, h('div', { class: 's-plain' }, h('h1', {}, t({ ar: 'لا توجد قصة بهذا الاسم', en: 'There is no story with this name' })), link('stories', { class: 'w-btn' }, t({ ar: 'كل القصص', en: 'All stories' }))));
      return undefined;
    }
    setTitle?.(story.name);
    return showOne(root, story);
  },
};

/* ---------------------------------------------------------------- drawings */

/** One picture for each project, drawn by hand from solid shapes. */
const ART = {
  // a microphone in front of sound that rises and falls
  fasaha: () => [
    [26, 60, 38, 96, 54, 130, 70].map((tall, i) => rect(24 + i * 24, 105 - tall / 2, 13, tall, i % 3 === 1 ? 'd-mark' : 'story-chalk')),
    rect(232, 34, 54, 96, 'd-mark', 27),
    path('M214 92h12a33 33 0 0 0 66 0h12a45 45 0 0 1-39 44.5V164h26v12h-64v-12h26v-27.5A45 45 0 0 1 214 92z', 'story-chalk'),
    path('M244 56h30v6h-30z M244 72h30v6h-30z M244 88h30v6h-30z', 'story-wall'),
  ],
  // books on two shelves, one of them open
  library: () => [
    rect(22, 88, 276, 9, 'story-chalk'),
    rect(22, 180, 276, 9, 'story-chalk'),
    rect(34, 24, 20, 64, 'd-mark'), rect(57, 34, 16, 54, 'story-chalk'), rect(76, 18, 24, 70, 'story-steel'), rect(103, 40, 14, 48, 'd-mark'),
    path('M126 88l18-58 17 5-17 53z', 'story-chalk'),
    rect(214, 28, 18, 60, 'story-steel'), rect(235, 20, 22, 68, 'd-mark'), rect(260, 36, 26, 52, 'story-chalk'),
    path('M108 118l50 12v50l-50-12z M212 118l-50 12v50l50-12z', 'story-chalk'),
    path('M116 132l34 8v6l-34-8z M116 146l34 8v6l-34-8z M204 132l-34 8v6l34-8z', 'story-wall'),
    rect(34, 128, 18, 52, 'story-steel'), rect(55, 120, 22, 60, 'd-mark'), rect(244, 124, 20, 56, 'd-mark'), rect(267, 134, 20, 46, 'story-steel'),
  ],
  // a corridor that turns, with one lamp and something at the end
  backrooms: () => [
    path('M20 14h280v172H20z M96 58v84h128V58z', 'story-steel story-hollow'),
    path('M20 14l76 44v84l-76 44z', 'story-chalk'),
    path('M96 142h128l76 44H20z', 'd-mark'),
    rect(96, 58, 128, 84, 'story-wall'),
    path('M138 26h44l-6 16h-32z', 'd-mark'),
    path('M160 78a13 13 0 0 1 13 13v10h9v41h-44v-41h9V91a13 13 0 0 1 13-13z', 'story-chalk'),
    circle(155, 91, 3, 'story-wall'), circle(166, 91, 3, 'story-wall'),
    path('M252 74l22-13v76l-22-13z', 'story-wall'),
  ],
  // a weight on top of a weekly plan
  coach: () => [
    rect(70, 20, 180, 104, 'story-chalk', 6),
    [0, 1, 2, 3, 4].map((i) => [rect(84 + i * 32, 34, 24, 12, 'story-steel', 2), rect(84 + i * 32, 54, 24, 24, i % 2 ? 'story-steel' : 'd-mark', 2), rect(84 + i * 32, 86, 24, 24, i === 3 ? 'd-mark' : 'story-steel', 2)]),
    rect(60, 150, 200, 14, 'story-chalk'),
    rect(36, 122, 26, 70, 'd-mark', 5), rect(258, 122, 26, 70, 'd-mark', 5),
    rect(18, 136, 16, 42, 'story-chalk', 4), rect(286, 136, 16, 42, 'story-chalk', 4),
  ],
};

const art = (id) => drawing(320, 204, 'story-art', rect(0, 0, 320, 204, 'story-wall', 12), (ART[id] ?? ART.library)());

const lessonCount = (n) => count(n, { one: 'درس واحد', two: 'درسان', few: 'دروس', many: 'درساً' }, { one: '1 lesson', many: 'lessons' });

/* ------------------------------------------------------------- all of them */

function showAll(root) {
  fill(
    root,
    pageHead({
      title: { ar: 'تطبيقات حقيقية تعطلت، ثم أُصلحت', en: 'Real apps that broke, and were repaired' },
      lead: {
        ar: 'أربعة مشاريع سبقت هذه الورشة. اقرأ أين تعثر كل واحد منها، وما الذي تأخذه منه إلى تطبيقك.',
        en: 'Four projects came before this workshop. Read where each one stumbled, and what to take from it for your own app.',
      },
    }),
    h(
      'div',
      { class: 's-in story-all' },
      stories.map((story) =>
        h(
          'article',
          {},
          art(story.id),
          h(
            'div',
            {},
            h('p', { class: 'story-kind' }, t(story.kind)),
            h('h2', {}, link(`stories/${story.id}`, {}, t(story.name))),
            h('p', {}, t(story.summary)),
            h('ul', { class: 'story-peek' }, story.lessons.slice(0, 3).map((lesson) => h('li', {}, t(lesson.title)))),
            link(`stories/${story.id}`, { class: 'w-btn w-quiet' }, t({ ar: `اقرأ القصة (${lessonCount(story.lessons.length)})`, en: `Read the story (${lessonCount(story.lessons.length)})` })),
          ),
        ),
      ),
    ),
  );
}

/* --------------------------------------------------------------- one story */

function showOne(root, story) {
  const next = stories[(stories.indexOf(story) + 1) % stories.length];
  fill(
    root,
    h(
      'div',
      { class: 's-wall story-top' },
      h(
        'div',
        { class: 's-in' },
        h(
          'div',
          {},
          h('p', { class: 'story-back' }, link('stories', {}, t({ ar: 'كل القصص', en: 'All stories' }))),
          h('h1', {}, t(story.name)),
          h('p', { class: 'story-kind' }, t(story.kind)),
          h('p', { class: 'story-summary' }, t(story.summary)),
        ),
        art(story.id),
      ),
    ),
    h(
      'section',
      { class: 's-in story-screens', 'aria-labelledby': 'story-screens' },
      h('h2', { id: 'story-screens' }, t({ ar: 'ما في التطبيق', en: 'What is in the app' })),
      h('ul', {}, story.screens.map((screen) => h('li', {}, t(screen)))),
    ),
    h(
      'section',
      { class: 's-in story-lessons', 'aria-labelledby': 'story-lessons' },
      h('h2', { id: 'story-lessons' }, t({ ar: 'ما تعطل، وكيف أُصلح', en: 'What broke, and how it was repaired' })),
      story.lessons.map(drawLesson),
    ),
    h(
      'div',
      { class: 's-in story-end' },
      story.template && h('div', { class: 'story-template' }, h('p', {}, t({ ar: 'في الورشة تطبيق صغير مأخوذ من هذه القصة.', en: 'The workshop has a small app taken from this story.' })), link(`apps/${story.template}`, { class: 'w-btn' }, t({ ar: 'افتح التطبيق', en: 'See the app' }), icon('arrow', 18))),
      h('p', { class: 'story-next' }, t({ ar: 'القصة التالية: ', en: 'Next story: ' }), link(`stories/${next.id}`, {}, t(next.name))),
    ),
  );
}

/** The last paragraph of a fix is what the reader can copy, so it gets the marker. */
function drawLesson(lesson) {
  const parts = t(lesson.fix).split('\n\n');
  const copy = parts.length > 1 ? parts.pop() : '';
  return h(
    'article',
    { class: 'story-lesson' },
    h('h3', {}, t(lesson.title)),
    h('div', { class: 'story-broke' }, h('p', { class: 'story-label' }, icon('cross', 18), t({ ar: 'العطل', en: 'What broke' })), h('p', {}, t(lesson.problem))),
    h('div', { class: 'story-fixed' }, h('p', { class: 'story-label' }, icon('check', 18), t({ ar: 'الإصلاح', en: 'The repair' })), parts.map((part) => h('p', {}, part)), copy && h('p', { class: 'story-copy' }, copy)),
  );
}
