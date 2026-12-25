/**
 * Turns the lessons and stories of the site into Markdown, so that people can read them on GitHub.
 *
 *   node scripts/lessons-to-docs.mjs
 *
 * Running it twice changes nothing. Never edit the files in docs/ar and docs/en by hand:
 * change site/content and run this again.
 */
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lessons } from '../site/content/lessons.js';
import { stories } from '../site/content/stories.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://assad201.github.io/warsha/';
const STAMP = '<!-- Made by scripts/lessons-to-docs.mjs from site/content. Do not edit by hand. -->';

const WORDS = {
  ar: {
    title: 'دروس ورشة',
    intro: 'أربعة عشر درساً قصيراً لمن لم يكتب كوداً من قبل، وأربع قصص من مشاريع حقيقية. تجد الدروس نفسها، ومعها أسئلة تفاعلية وتطبيقات تجربها، في',
    site: 'موقع ورشة',
    other: '[English](../en/README.md)',
    lessons: 'الدروس',
    stories: 'القصص',
    minutes: 'الوقت بالدقائق',
    goal: 'الهدف',
    warning: 'انتبه',
    tip: 'فكرة',
    quiz: 'تأكد من فهمك',
    answer: 'الجواب',
    tryIt: 'جرّب بيدك',
    screens: 'ما في التطبيق',
    problem: 'العطل',
    fix: 'الإصلاح',
    template: 'جرّب التطبيق المأخوذ من هذه القصة',
    before: 'السابق',
    after: 'التالي',
    all: 'كل الدروس',
  },
  en: {
    title: 'Warsha lessons',
    intro: 'Fourteen short lessons for people who have never written code, and four stories from real projects. The same lessons, with interactive questions and apps to try, are on the',
    site: 'Warsha site',
    other: '[العربية](../ar/README.md)',
    lessons: 'Lessons',
    stories: 'Stories',
    minutes: 'Minutes',
    goal: 'Goal',
    warning: 'Careful',
    tip: 'Tip',
    quiz: 'Check your understanding',
    answer: 'Answer',
    tryIt: 'Try it yourself',
    screens: 'What is in the app',
    problem: 'What broke',
    fix: 'The repair',
    template: 'Try the app taken from this story',
    before: 'Previous',
    after: 'Next',
    all: 'All lessons',
  },
};

const lessonFile = (lesson) => `${String(lessons.indexOf(lesson) + 1).padStart(2, '0')}-${lesson.id}.md`;
const storyFile = (story) => `story-${story.id}.md`;

const quote = (text) => text.split('\n').map((line) => `> ${line}`.trimEnd()).join('\n');
/** Keeps the line breaks of a short text. Markdown would join the lines. */
const keepLines = (text) => text.replace(/\n/g, '<br>\n');

/** GitHub follows the direction of the text only when it is told to, and code must stay left to right. */
const page = (lang, parts) => {
  const body = parts.filter(Boolean).join('\n\n');
  return `${STAMP}\n\n${lang === 'ar' ? `<div dir="rtl">\n\n${body}\n\n</div>` : body}\n`;
};
const code = (lang, block) => {
  const fence = `\`\`\`${block.lang}\n${block.code}\n\`\`\``;
  return lang === 'ar' ? `<div dir="ltr">\n\n${fence}\n\n</div>` : fence;
};

function drawBlock(block, lang) {
  const say = (text) => text[lang];
  const words = WORDS[lang];
  switch (block.type) {
    case 'text':
      return say(block.text);
    case 'steps':
      return block.items.map((item, i) => `${i + 1}. **${say(item.title)}**<br>${say(item.text)}`).join('\n');
    case 'code':
      return [code(lang, block), block.note && say(block.note)].filter(Boolean).join('\n\n');
    case 'warning':
    case 'tip':
      return quote(`**${words[block.type]}:** ${say(block.text)}`);
    case 'compare':
      return [block.bad, block.good].map((half) => `**${say(half.label)}**\n\n${quote(keepLines(say(half.text)))}`).join('\n\n');
    default:
      throw new Error(`The docs do not know the block type "${block.type}"`);
  }
}

function drawQuestion({ question, options, answer, why }, i, lang) {
  return [
    `**${i + 1}. ${question[lang]}**`,
    options.map((option) => `- ${option[lang]}`).join('\n'),
    `<details><summary>${WORDS[lang].answer}</summary>`,
    `${options[answer][lang]}<br>\n${why[lang]}`,
    '</details>',
  ].join('\n\n');
}

function drawLesson(lesson, lang) {
  const words = WORDS[lang];
  const at = lessons.indexOf(lesson);
  const link = (word, other) => other && `${word}: [${other.title[lang]}](${lessonFile(other)})`;
  return page(lang, [
    `# ${at + 1}. ${lesson.title[lang]}`,
    `**${words.goal}:** ${lesson.goal[lang]}`,
    ...lesson.blocks.map((block) => drawBlock(block, lang)),
    `**${words.tryIt}:** [${lesson.tryIt.label[lang]}](${SITE}#/${lesson.tryIt.route})`,
    `## ${words.quiz}`,
    ...lesson.quiz.map((question, i) => drawQuestion(question, i, lang)),
    '---',
    [link(words.before, lessons[at - 1]), link(words.after, lessons[at + 1]), `[${words.all}](README.md)`].filter(Boolean).join(' · '),
  ]);
}

function drawStory(story, lang) {
  const words = WORDS[lang];
  return page(lang, [
    `# ${story.name[lang]}`,
    `**${story.kind[lang]}**`,
    story.summary[lang],
    `## ${words.screens}`,
    story.screens.map((screen) => `- ${screen[lang]}`).join('\n'),
    ...story.lessons.flatMap((lesson) => [`## ${lesson.title[lang]}`, `**${words.problem}:** ${lesson.problem[lang]}`, `**${words.fix}:** ${lesson.fix[lang]}`]),
    '---',
    `[${words.template}](${SITE}#/apps/${story.template}) · [${words.all}](README.md)`,
  ]);
}

function drawIndex(lang) {
  const words = WORDS[lang];
  return page(lang, [
    `# ${words.title}`,
    words.other,
    `${words.intro} [${words.site}](${SITE}).`,
    `## ${words.lessons}`,
    [
      `| | ${words.lessons} | ${words.minutes} |`,
      '| --- | --- | --- |',
      ...lessons.map((lesson, i) => `| ${i + 1} | [${lesson.title[lang]}](${lessonFile(lesson)})<br>${lesson.goal[lang]} | ${lesson.minutes} |`),
    ].join('\n'),
    `## ${words.stories}`,
    stories.map((story) => `- [${story.name[lang]}](${storyFile(story)}): ${story.kind[lang]}`).join('\n'),
  ]);
}

/** Every file of the docs, as a path from the root and its text. */
export function makeDocs() {
  const files = new Map();
  for (const lang of ['ar', 'en']) {
    files.set(`docs/${lang}/README.md`, drawIndex(lang));
    for (const lesson of lessons) files.set(`docs/${lang}/${lessonFile(lesson)}`, drawLesson(lesson, lang));
    for (const story of stories) files.set(`docs/${lang}/${storyFile(story)}`, drawStory(story, lang));
  }
  return files;
}

/** Files that this script made earlier and that no lesson needs any more. */
export async function leftovers(files = makeDocs(), folder = root) {
  const found = [];
  for (const lang of ['ar', 'en']) {
    for (const name of await readdir(join(folder, 'docs', lang)).catch(() => [])) {
      const path = `docs/${lang}/${name}`;
      if (files.has(path) || !name.endsWith('.md')) continue;
      if ((await readFile(join(folder, path), 'utf8')).startsWith(STAMP)) found.push(path);
    }
  }
  return found;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = makeDocs();
  let changed = 0;
  for (const [path, text] of files) {
    const target = join(root, path);
    if ((await readFile(target, 'utf8').catch(() => null)) === text) continue;
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, text);
    changed += 1;
  }
  const old = await leftovers(files);
  for (const path of old) await rm(join(root, path));
  console.log(`${files.size} files, ${changed} written, ${old.length} removed.`);
}
