/**
 * Copies the templates and the library into this package before it is packed, because the
 * published package cannot reach the rest of the repository. `clean` removes them again.
 */
import { cp, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(here, '../..');

export async function copyAssets(target = here) {
  const assets = join(target, 'assets');
  await rm(assets, { recursive: true, force: true });
  await cp(join(root, 'templates'), join(assets, 'templates'), { recursive: true, filter: (path) => !path.endsWith('.DS_Store') });
  await cp(join(root, 'packages/warsha-core/src'), join(assets, 'core'), { recursive: true });
  await cp(join(root, 'LICENSE'), join(target, 'LICENSE'));
}

async function cleanAssets() {
  await rm(join(here, 'assets'), { recursive: true, force: true });
  await rm(join(here, 'LICENSE'), { force: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === 'clean') await cleanAssets();
  else await copyAssets();
}
