#!/usr/bin/env node
// Builds ~/claude-wrapped-<year>.html: runs stats.mjs, injects the JSON into the template, opens it.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const yi = args.indexOf('--year');
const year = yi > -1 ? args[yi + 1] : String(new Date().getFullYear());

console.error(`Reading your Claude Code logs for ${year}…`);
const json = execFileSync(process.execPath, [path.join(here, 'stats.mjs'), '--year', year], { maxBuffer: 64e6 }).toString().trim();
const data = JSON.parse(json);
if (!data.prompts) { console.error(`No Claude Code activity found for ${year}.`); process.exit(1); }

const tpl = fs.readFileSync(path.join(here, '..', 'template', 'wrapped.html'), 'utf8');
const marker = /\/\*DATA\*\/[\s\S]*?\/\*END\*\//;
if (!marker.test(tpl)) throw new Error('template/wrapped.html is missing the /*DATA*/…/*END*/ marker');
// </ escaped so project names can't close the <script> tag.
const html = tpl.replace(marker, () => `/*DATA*/${json.replace(/</g, '\\u003c')}/*END*/`);

const out = path.join(os.homedir(), `claude-wrapped-${year}.html`);
fs.writeFileSync(out, html);
console.log(out);
if (!args.includes('--no-open')) {
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open';
  try { execFileSync(cmd, [out]); } catch { /* headless box: the path is printed above */ }
}
