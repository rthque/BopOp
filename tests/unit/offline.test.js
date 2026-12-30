// BopOp is offline since 2026-12-30, at Quentin's request: deploy.yml publishes
// only the offline/ folder, a notice. These tests keep that notice harmless and
// complete. When BopOp comes back (`path: .` in deploy.yml), delete this file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OFFLINE = path.join(ROOT, 'offline');
const read = (f) => fs.readFileSync(path.join(OFFLINE, f), 'utf8');

test('the site publishes the offline notice, not the app', () => {
  const deploy = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy.yml'), 'utf8');
  assert.match(deploy, /upload-pages-artifact[\s\S]*?path:\s*offline\s*$/m);
  assert.ok(!fs.existsSync(path.join(OFFLINE, 'app.js')), 'offline/ must not hold a copy of the app');
});

test('the notice runs no script, so it leaves every phone\'s stored record alone', () => {
  for (const f of ['index.html', '404.html']) {
    assert.doesNotMatch(read(f), /<script/i, `${f} must not run code on the app's origin`);
  }
});

test('every address shows the notice: 404.html is the same page', () => {
  assert.equal(read('404.html'), read('index.html'));
});

test('the notice is not indexed, and every file it points to is published with it', () => {
  const html = read('index.html');
  assert.match(html, /<meta name="robots" content="noindex/);
  const local = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
  assert.ok(local.length >= 4);
  for (const ref of local) {
    assert.ok(fs.existsSync(path.join(OFFLINE, ref)), `${ref} is linked but not in offline/`);
  }
});
