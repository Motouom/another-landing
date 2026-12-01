import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('landing pages define both supported locales and every download target', async () => {
  const page = await readFile(new URL('../app/[locale]/page.tsx', import.meta.url), 'utf8');
  const downloads = await readFile(new URL('../app/downloads.ts', import.meta.url), 'utf8');
  assert.match(page, /locale:'en'/);
  assert.match(page, /locale:'fr'/);
  for (const platform of ['android', 'ios', 'windows', 'mac', 'linux']) {
    assert.match(downloads, new RegExp(`platform: '${platform}'`));
  }
});

test('unreleased packages have an explicit accessible coming-soon state', async () => {
  const picker = await readFile(new URL('../app/download-picker.tsx', import.meta.url), 'utf8');
  assert.match(picker, /aria-disabled="true"/);
  assert.match(picker, /Coming soon/);
  assert.match(picker, /Bientôt disponible/);
});

test('the root route chooses a supported locale', async () => {
  const proxy = await readFile(new URL('../proxy.ts', import.meta.url), 'utf8');
  assert.match(proxy, /accept-language/);
  assert.match(proxy, /NextResponse\.redirect/);
});

test('the visual system follows Another light and dark theme tokens', async () => {
  const styles = await readFile(new URL('../app/styles.css', import.meta.url), 'utf8');
  assert.match(styles, /--surface: #f8fbf1/);
  assert.match(styles, /--surface: #191d17/);
  assert.match(styles, /--secondary-container: #d7e8cd/);
  assert.match(styles, /--secondary-container: #3c4b37/);
  assert.match(styles, /prefers-color-scheme: dark/);
});

test('desktop download links are resolved from release manifests without exposing update packages', async () => {
  const releases = await readFile(new URL('../app/api/releases/route.ts', import.meta.url), 'utf8');
  assert.match(releases, /releases\.\$\{platform/);
  assert.match(releases, /assets\.windows\.json/);
  assert.match(releases, /asset\.Type !== 'Portable'/);
  assert.doesNotMatch(releases, /downloadUrl:.*FileName/);
});
