import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pages = execFileSync('git', ['ls-files', '*.md'], {cwd: root, encoding: 'utf8'})
  .split('\n')
  .filter(path => path && !/(^|\/)(CHANGELOG|LICEN[CS]E)/i.test(path));

test('every Markdown page reads in ten minutes or less (2,400 words)', async () => {
  for (const page of pages) {
    const words = (await readFile(new URL(`../${page}`, import.meta.url), 'utf8')).split(/\s+/).filter(Boolean).length;
    assert.ok(words <= 2400, `${page} has ${words} words`);
  }
});

test('the agent guide stays within its word budget', () => {
  execFileSync(process.execPath, ['scripts/context-budget.mjs', '--strict', 'AGENTS.md'], {cwd: root, stdio: 'pipe'});
});
