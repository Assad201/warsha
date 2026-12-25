/** Reads the command, asks for what is missing, and reports what was made. */
import { readFile } from 'node:fs/promises';
import { relative } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { CreateError, createApp, isGoodName, listTemplates } from './create.js';
import { help, texts } from './texts.js';

const OPTIONS = {
  template: { type: 'string', short: 't' },
  lang: { type: 'string', short: 'l' },
  title: { type: 'string' },
  single: { type: 'boolean' },
  list: { type: 'boolean' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
};

/** Thrown when the user closes the questions with Ctrl+C or Ctrl+D. */
class Stopped extends Error {}

/** @returns {Promise<number>} the exit code */
export async function main(argv, { input = process.stdin, output = process.stdout, cwd = process.cwd() } = {}) {
  const print = (...lines) => output.write(`${lines.join('\n')}\n`);
  let lang = null;
  /** Both languages, until we know which one the user reads. */
  const say = (key) => (lang ? texts[key][lang] : `${texts[key].ar}\n${texts[key].en}`);

  let args;
  try {
    args = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
    if (args.positionals.length > 1) throw new Error('more than one name');
  } catch {
    print(say('bad_option'), '  create-warsha-app --help');
    return 1;
  }
  const { values } = args;
  if (values.help) {
    print(help);
    return 0;
  }
  if (values.version) {
    print(JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')).version);
    return 0;
  }
  if (values.lang !== undefined && !['ar', 'en'].includes(values.lang)) {
    print(say('bad_lang'));
    return 1;
  }
  lang = values.lang ?? null;
  const templates = await listTemplates();
  if (values.list) {
    print(say('templates'), ...templates.map((one) => describe(one, lang)));
    return 0;
  }

  const wish = { name: args.positionals[0], templateId: values.template, title: values.title, single: values.single, cwd };
  let questions = null;
  try {
    if (wish.name === undefined) {
      questions = openQuestions(input, output, print);
      lang ??= await questions.choose('Language / اللغة', ['العربية', 'English'], () => say('number_please')).then((i) => ['ar', 'en'][i]);
      print('', say('hello'));
      const known = templates.find((one) => one.id === wish.templateId);
      if (wish.templateId && !known) throw new CreateError('no_template', wish.templateId);
      const template =
        known ??
        templates[
          await questions.choose(
            say('which_template'),
            templates.map((one) => `${one.name[lang]}: ${one.summary[lang]}`),
            () => say('number_please'),
          )
        ];
      wish.templateId = template.id;
      wish.title ??= await questions.ask(say('which_title'), template.name[lang]);
      const shapes = [say('shape_folder'), say('shape_single')];
      wish.single ??= (await questions.choose(say('which_shape'), shapes, () => say('number_please'))) === 1;
      wish.name = await questions.askName(say(wish.single ? 'which_file' : 'which_name'), template.id, () => say('bad_name'));
    }
    for (;;) {
      try {
        const made = await createApp({ ...wish, templateId: wish.templateId ?? 'chat', lang: lang ?? 'ar' });
        report(made);
        return 0;
      } catch (error) {
        // While we are talking, a name that is taken is just another question.
        if (!questions || !['exists', 'not_empty'].includes(error.code)) throw error;
        print(say(error.code));
        wish.name = await questions.askName(say(wish.single ? 'which_file' : 'which_name'), '', () => say('bad_name'));
      }
    }
  } catch (error) {
    if (error instanceof Stopped) print('', say('stopped'));
    else if (error instanceof CreateError) print(say(error.code), ...(error.code === 'no_template' ? ['  create-warsha-app --list'] : []));
    else throw error;
    return 1;
  } finally {
    questions?.close();
  }

  function report(made) {
    const where = relative(cwd, made.path) || '.';
    print('', say('done'), `  ${where}`, '');
    if (wish.single) print(say('next_single'));
    else print(say('next_folder'), `  cd ${where}`, '  node server.mjs', '', say('next_edit'), `  ${where}/config.js`);
  }
}

function describe(template, lang) {
  const line = (one) => `${template.name[one]}: ${template.summary[one]}`;
  return `\n  ${template.id}\n${(lang ? [lang] : ['ar', 'en']).map((one) => `    ${line(one)}`).join('\n')}`;
}

function openQuestions(input, output, print) {
  const reader = createInterface({ input, output });
  // Reading through the iterator keeps lines that arrive before we ask, so piped answers work too.
  const lines = reader[Symbol.asyncIterator]();
  let open = true;
  reader.on('close', () => (open = false));
  reader.setPrompt('> ');
  const next = async () => {
    if (open) reader.prompt();
    const { value, done } = await lines.next();
    if (done) throw new Stopped();
    return value.trim();
  };
  const self = {
    async ask(question, fallback) {
      print('', fallback ? `${question} (${fallback})` : question);
      return (await next()) || fallback;
    },
    async askName(question, fallback, complain) {
      for (;;) {
        const name = await self.ask(question, fallback);
        if (isGoodName(name)) return name;
        print(complain());
      }
    },
    /** Shows a numbered list and returns the index. Enter takes the first. Arabic digits are fine. */
    async choose(question, choices, complain) {
      print('', question, ...choices.map((choice, i) => `  ${i + 1}) ${choice}`));
      for (;;) {
        const answer = (await next()).replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
        const index = answer === '' ? 0 : Number(answer) - 1;
        if (Number.isInteger(index) && index >= 0 && index < choices.length) return index;
        print(complain());
      }
    },
    close: () => reader.close(),
  };
  return self;
}
