import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('landing pages define both supported locales and every download target', async () => {
  const page = await readFile(new URL('../app/[locale]/page.tsx', import.meta.url), 'utf8');
  const picker = await readFile(new URL('../app/download-picker.tsx', import.meta.url), 'utf8');
  assert.match(page, /locale:'en'/);
  assert.match(page, /locale:'fr'/);
  for (const platform of ['android', 'ios', 'windows', 'mac', 'linux']) {
    assert.match(picker, new RegExp(`'${platform}'`));
  }
});
