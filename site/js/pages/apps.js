/** The gallery of ready apps, and one page for each app. */
import { fill, h, t } from '../../warsha.js';
import { appPreview, count, drawing, icon, LEVELS, link, loadTemplates, outside, pageHead, path, rect, shelf, USES, usesList } from '../ui.js';

const SOURCE = 'https://github.com/Assad201/warsha/tree/main/templates';

/** The chosen filters stay when the visitor opens an app and comes back. */
const chosen = { level: 0, use: '' };

export default {
  id: 'apps',
  title: { ar: 'التطبيقات', en: 'Apps' },
  render(root, { rest, setTitle }) {
    let here = true;
    const place = h('div', { class: 's-in apps-place' }, h('p', {}, h('span', { class: 'w-busy' }, t({ ar: 'أحمّل التطبيقات', en: 'Loading the apps' }))));
    if (rest) fill(root, h('div', { class: 's-in apps-back' }, link('apps', {}, t({ ar: 'كل التطبيقات', en: 'All apps' }))), place);
    else fill(root, galleryHead(), place);
    const load = () =>
      loadTemplates()
        .then((list) => {
          if (!here) return;
          if (rest) showApp(place, list.find((app) => app.id === rest), setTitle);
          else showGallery(place, list);
        })
        .catch((error) => {
          console.error(error);
          if (!here) return;
          fill(
            place,
            h('p', { class: 'w-error', role: 'alert' }, t({ ar: 'تعذر تحميل التطبيقات. تأكد من الإنترنت.', en: 'The apps could not be loaded. Check your connection.' })),
            h('button', { class: 'w-btn', type: 'button', onclick: load }, icon('refresh', 18), t({ ar: 'أعد المحاولة', en: 'Try again' })),
          );
        });
    load();
    return () => {
      here = false;
    };
  },
};

function galleryHead() {
  return pageHead({
    title: { ar: 'تطبيقات جاهزة للتعديل', en: 'Ready apps to change' },
    lead: {
      ar: 'جرّب أي تطبيق الآن بلا مفتاح. وإذا أعجبك فغيّر كلامه ولونه وحمّله ملفاً واحداً.',
      en: 'Try any app now, without a key. If you like it, change its words and colour and download it as one file.',
    },
    art: drawing(260, 130, null,
      rect(24, 14, 60, 70, 'd-board', 4), rect(34, 26, 40, 8, 'd-mark'), rect(34, 42, 28, 8, 'd-white'),
      rect(96, 40, 72, 44, 'd-mark', 4), rect(106, 50, 40, 8, 'd-ink'),
      rect(180, 4, 50, 80, 'd-line', 4), rect(190, 16, 30, 30, 'd-cut'),
      rect(0, 84, 260, 14, 'd-ink'), path('M36 98h14v22z M210 98h14l-14 22z', 'd-ink')),
  });
}

/* ----------------------------------------------------------------- gallery */

function showGallery(place, list) {
  const result = h('div', { class: 'apps-result' });
  const status = h('p', { class: 'apps-count', role: 'status' });
  const levels = [...new Set(list.map((app) => app.level))].sort();
  const uses = Object.keys(USES).filter((use) => list.some((app) => app.uses.includes(use)));

  const refresh = () => {
    const matches = list.filter((app) => (!chosen.level || app.level === chosen.level) && (!chosen.use || app.uses.includes(chosen.use)));
    status.textContent = count(matches.length, { one: 'تطبيق واحد', two: 'تطبيقان', few: 'تطبيقات', many: 'تطبيقاً' }, { one: '1 app', many: 'apps' });
    if (!matches.length) status.textContent = t({ ar: 'لا يوجد تطبيق يجمع هذين الاختيارين.', en: 'No app matches both choices.' });
    fill(
      result,
      matches.length
        ? shelf(matches, { heading: 'h2' })
        : h('button', { class: 'w-btn', type: 'button', onclick: () => { Object.assign(chosen, { level: 0, use: '' }); showGallery(place, list); } }, t({ ar: 'اعرض كل التطبيقات', en: 'Show all apps' })),
    );
  };

  fill(
    place,
    h(
      'div',
      { class: 'apps-filters' },
      choice({ name: 'level', label: { ar: 'المستوى', en: 'Level' }, options: [[0, { ar: 'الكل', en: 'All' }], ...levels.map((n) => [n, LEVELS[n]])], refresh }),
      choice({ name: 'use', label: { ar: 'يستخدم', en: 'Uses' }, options: [['', { ar: 'أي شيء', en: 'Anything' }], ...uses.map((use) => [use, USES[use]])], refresh }),
    ),
    status,
    result,
  );
  refresh();
}

/** One row of radio buttons. Arrow keys move between them, as in any form. */
function choice({ name, label, options, refresh }) {
  return h(
    'fieldset',
    {},
    h('legend', {}, t(label)),
    options.map(([value, words]) =>
      h(
        'label',
        {},
        h('input', { type: 'radio', name: `apps-${name}`, checked: chosen[name] === value, onchange: () => { chosen[name] = value; refresh(); } }),
        h('span', {}, name === 'use' && value && icon(value, 18), t(words)),
      ),
    ),
  );
}

/* ----------------------------------------------------------------- one app */

function showApp(place, app, setTitle) {
  if (!app) {
    fill(place, h('h1', {}, t({ ar: 'لا يوجد تطبيق بهذا الاسم', en: 'There is no app with this name' })), h('p', {}, t({ ar: 'اختر واحداً من القائمة.', en: 'Choose one from the list.' })));
    return;
  }
  setTitle?.(app.name);
  const storyPlace = h('div');
  fill(
    place,
    h(
      'div',
      { class: 'apps-one' },
      h('div', { class: 'apps-one-say' },
        h('p', { class: 'apps-level' }, t({ ar: 'المستوى: ', en: 'Level: ' }), t(LEVELS[app.level])),
        h('h1', {}, t(app.name)),
        h('p', { class: 's-lead' }, t(app.summary)),
        h(
          'div',
          { class: 'w-row' },
          link(`build/${app.id}`, { class: 'w-btn' }, t({ ar: 'عدّل هذا التطبيق', en: 'Change this app' })),
          outside(`templates/${app.id}/`, { class: 'w-btn w-quiet' }, t({ ar: 'جرّبه كما هو', en: 'Try it as it is' }), icon('external', 18)),
        ),
      ),
      h('div', { class: 'apps-one-stand' }, h('div', { class: 's-shelf-stand' }, appPreview(app)), usesList(app)),
    ),
    h(
      'div',
      { class: 'apps-about' },
      h('section', {}, h('h2', {}, t({ ar: 'ماذا تتعلم منه', en: 'What it teaches' })), h('ul', { class: 'apps-teaches' }, (t(app.teaches) || []).map((line) => h('li', {}, icon('check', 20), h('span', {}, line))))),
      h(
        'section',
        {},
        h('h2', {}, t({ ar: 'ما الذي تستطيع تغييره', en: 'What you can change' })),
        h('dl', { class: 'apps-fields' }, [...app.fields, { label: { ar: 'الاسم واللون واللغة', en: 'Name, colour and language' } }].map((field) => h('div', {}, h('dt', {}, t(field.label)), field.help && h('dd', {}, t(field.help))))),
      ),
    ),
    storyPlace,
    h('p', {}, outside(`${SOURCE}/${app.id}`, {}, t({ ar: 'اقرأ كود هذا التطبيق على GitHub', en: 'Read the code of this app on GitHub' }))),
  );
  if (app.inspiredBy) showOrigin(storyPlace, app);
}

/** Some apps come from a real project. Its story explains why they work the way they do. */
async function showOrigin(place, app) {
  try {
    const { stories } = await import('../../content/stories.js');
    const story = stories.find((item) => item.id === app.inspiredBy);
    if (!story) return;
    fill(
      place,
      h(
        'section',
        { class: 'apps-origin s-wall' },
        h('h2', {}, t({ ar: `أصله: ${t(story.name)}`, en: `Where it comes from: ${t(story.name)}` })),
        h('p', {}, t(story.summary)),
        link(`stories/${story.id}`, { class: 'w-btn' }, t({ ar: 'اقرأ القصة', en: 'Read the story' })),
      ),
    );
  } catch (error) {
    console.error(error); // the app itself is still shown
  }
}
