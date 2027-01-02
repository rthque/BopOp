// BopOp is offline since 2026-12-30, at Quentin's request: deploy.yml publishes
// only the offline/ folder — since 2027-01-02 an empty white page. These tests
// keep that page empty, white and harmless. When BopOp comes back (`path: .` in
// deploy.yml), delete this file.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OFFLINE = path.join(ROOT, 'offline');
const read = (f) => fs.readFileSync(path.join(OFFLINE, f), 'utf8');
const withoutComments = (html) => html.replace(/<!--[\s\S]*?-->/g, '');

test('the site publishes the offline page, not the app', () => {
  const deploy = fs.readFileSync(path.join(ROOT, '.github/workflows/deploy.yml'), 'utf8');
  assert.match(deploy, /upload-pages-artifact[\s\S]*?path:\s*offline\s*$/m);
  assert.deepEqual(fs.readdirSync(OFFLINE).sort(), ['404.html', 'index.html'],
    'offline/ holds only the blank page and its 404 copy');
});

test('every address shows the same page: 404.html is index.html', () => {
  assert.equal(read('404.html'), read('index.html'));
});

test('the page runs no script, so it leaves every phone\'s stored record alone', () => {
  assert.doesNotMatch(read('index.html'), /<script|\son\w+\s*=/i);
});

test('the page shows nothing: empty title, empty body, no image, no tab icon', () => {
  const html = withoutComments(read('index.html'));
  assert.match(html, /<title><\/title>/);
  assert.match(html, /<body>\s*<\/body>/);
  assert.doesNotMatch(html, /<(img|svg|link|picture|video|iframe|object)\b/i);
  const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '').trim();
  assert.equal(text, '', 'no visible text');
});

test('the page is white even in dark mode, and not indexed', () => {
  const html = read('index.html');
  assert.match(html, /color-scheme:\s*light/);
  assert.match(html, /html,\s*body\s*\{[^}]*background:\s*#fff/);
  assert.match(html, /<meta name="robots" content="noindex/);
  assert.match(html, /<meta charset="utf-8"/);
  assert.match(html, /<meta name="viewport"/);
});
