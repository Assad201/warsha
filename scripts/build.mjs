/** Copies the site, the library and the templates into dist/. There is nothing to compile. */
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export async function readTemplates() {
  const folder = join(root, 'templates');
  const names = (await readdir(folder, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => entry.name);
  const list = await Promise.all(names.map(async (name) => JSON.parse(await readFile(join(folder, name, 'template.json'), 'utf8'))));
  return list.sort((a, b) => a.level - b.level || a.id.localeCompare(b.id));
}

export async function build(out = join(root, 'dist')) {
  const core = join(root, 'packages/warsha-core/src');
  await rm(out, { recursive: true, force: true });
  await mkdir(join(out, 'templates'), { recursive: true });
  await cp(join(root, 'site'), out, { recursive: true });
  await cp(join(core, 'warsha.js'), join(out, 'warsha.js'));
  await cp(join(core, 'bundle.js'), join(out, 'bundle.js'));
  await cp(join(root, 'templates/_shared/base.css'), join(out, 'css/base.css'));
  const templates = await readTemplates();
  for (const { id } of templates) {
    const target = join(out, 'templates', id);
    await cp(join(root, 'templates', id), target, { recursive: true });
    await cp(join(core, 'warsha.js'), join(target, 'warsha.js'));
    await cp(join(root, 'templates/_shared/base.css'), join(target, 'base.css'));
  }
  await writeFile(join(out, 'templates/index.json'), `${JSON.stringify(templates, null, 2)}\n`);
  await writeFile(join(out, '.nojekyll'), '');
  return { out, templates: templates.length };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { out, templates } = await build();
  console.log(`Built ${templates} templates into ${out}`);
}
