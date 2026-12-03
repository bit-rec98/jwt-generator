import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ALGORITHMS, FORMATS, generateSecret } from '../src/secret.js';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

for (const [algorithm, size] of Object.entries(ALGORITHMS)) {
  for (const format of FORMATS) {
    test(`${algorithm} ${format} has ${size} bytes`, () => {
      assert.equal(Buffer.from(generateSecret(algorithm, format), format).length, size);
    });
  }
}

test('secrets do not repeat', () => {
  assert.equal(new Set(Array.from({ length: 1000 }, () => generateSecret())).size, 1000);
});

test('--print outputs only the secret', () => {
  const result = run('--print', '-a', 'hs512', '-f', 'hex');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /^[0-9a-f]{128}\n$/);
});

test('bad input and non-interactive use fail without output', () => {
  for (const args of [[], ['-p', '-a', 'none'], ['-p', '-f', 'utf8'], ['--wat']]) {
    const result = run(...args);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^Error: /);
  }
});
