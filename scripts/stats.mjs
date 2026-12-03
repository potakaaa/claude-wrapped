#!/usr/bin/env node
// Claude Wrapped stats: reads local Claude Code session logs (~/.claude*/projects/**/*.jsonl)
// and prints one JSON object. Zero dependencies, nothing leaves the machine.
// Usage: node stats.mjs [--year 2026] [--out wrapped.json]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const YEAR = Number(arg('--year', new Date().getFullYear()));
const OUT = arg('--out');

// Every Claude config dir in $HOME (~/.claude plus multi-account dirs like ~/.claude-account-x), or $CLAUDE_CONFIG_DIR.
const home = os.homedir();
const roots = new Set(fs.readdirSync(home).filter(d => /^\.claude(-|$)/.test(d)).map(d => path.join(home, d, 'projects')));
if (process.env.CLAUDE_CONFIG_DIR) roots.add(path.join(process.env.CLAUDE_CONFIG_DIR, 'projects'));

function* walk(dir) {
  let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.jsonl')) yield p;
  }
}

const inc = (m, k, n = 1) => { if (k) m[k] = (m[k] || 0) + n; };
const top = (m, n = 5) => Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, count]) => ({ name, count }));
const EXT_LANG = { ts: 'TypeScript', tsx: 'TypeScript', js: 'JavaScript', jsx: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript', py: 'Python', dart: 'Dart', rs: 'Rust', go: 'Go', swift: 'Swift', kt: 'Kotlin', java: 'Java', rb: 'Ruby', php: 'PHP', cs: 'C#', cpp: 'C++', cc: 'C++', c: 'C', h: 'C', md: 'Markdown', html: 'HTML', css: 'CSS', scss: 'CSS', json: 'JSON', yml: 'YAML', yaml: 'YAML', sh: 'Shell', zsh: 'Shell', sql: 'SQL', vue: 'Vue', svelte: 'Svelte' };

const s = {
  year: YEAR, sessions: new Set(), prompts: 0, assistantTurns: 0, toolCalls: 0, subagents: 0,
  tokens: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, linesWritten: 0, filesTouched: new Set(),
  tools: {}, models: {}, projects: {}, langs: {}, commands: {}, hours: Array(24).fill(0), weekdays: Array(7).fill(0),
  days: {}, please: 0, thanks: 0, sorry: 0, wtf: 0, firstTs: null, lastTs: null, longestPrompt: 0,
};
const seenMsg = new Set();

async function readFile(file) {
  const rl = readline.createInterface({ input: fs.createReadStream(file), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line.includes('"timestamp"')) continue;
    if (!line.includes('"type":"user"') && !line.includes('"type":"assistant"')) continue;
    let o; try { o = JSON.parse(line); } catch { continue; }
    if (!o.timestamp) continue;
    const d = new Date(o.timestamp);
    if (d.getFullYear() !== YEAR) continue;
    s.sessions.add(o.sessionId);
    const project = o.cwd ? path.basename(o.cwd) : null;
    const content = o.message?.content;

    if (o.type === 'user') {
      if (o.isMeta || o.isSidechain) continue;
      const text = typeof content === 'string' ? content
        : Array.isArray(content) && content.every(c => c.type === 'text') ? content.map(c => c.text).join('\n') : null;
      if (!text) continue; // tool results
      const cmd = text.match(/<command-name>\/?([^<]+)<\/command-name>/);
      if (cmd) { inc(s.commands, '/' + cmd[1].trim()); continue; }
      if (text.startsWith('<')) continue; // caveats, hooks, task notifications
      s.prompts++;
      inc(s.projects, project);
      s.hours[d.getHours()]++; s.weekdays[d.getDay()]++;
      inc(s.days, d.toLocaleDateString('en-CA')); // local YYYY-MM-DD
      if (!s.firstTs || d < s.firstTs) s.firstTs = d;
      if (!s.lastTs || d > s.lastTs) s.lastTs = d;
      s.longestPrompt = Math.max(s.longestPrompt, text.length);
      const low = text.toLowerCase();
      if (/\bplease\b|\bpls\b/.test(low)) s.please++;
      if (/\bthanks?\b|\bthank you\b|\bty\b/.test(low)) s.thanks++;
      if (/\bsorry\b/.test(low)) s.sorry++;
      if (/\bwtf\b|\bwhy (is|does|did) (it|this)\b/.test(low)) s.wtf++;
      continue;
    }

    // assistant
    const m = o.message || {};
    if (m.id && seenMsg.has(m.id + (Array.isArray(content) ? content.map(c => c.type).join() : ''))) continue;
    if (m.id) {
      if (!seenMsg.has(m.id)) {
        s.assistantTurns++;
        if (m.model && !m.model.startsWith('<')) inc(s.models, m.model);
        const u = m.usage || {};
        s.tokens.input += u.input_tokens || 0; s.tokens.output += u.output_tokens || 0;
        s.tokens.cacheRead += u.cache_read_input_tokens || 0; s.tokens.cacheWrite += u.cache_creation_input_tokens || 0;
      }
      seenMsg.add(m.id); seenMsg.add(m.id + (Array.isArray(content) ? content.map(c => c.type).join() : ''));
    }
    if (!Array.isArray(content)) continue;
    for (const c of content) {
      if (c.type !== 'tool_use') continue;
      s.toolCalls++;
      const name = c.name?.startsWith('mcp__') ? 'MCP: ' + c.name.split('__')[1] : c.name;
      inc(s.tools, name);
      if (c.name === 'Agent' || c.name === 'Task') s.subagents++;
      const inp = c.input || {};
      const written = c.name === 'Write' ? inp.content : c.name === 'Edit' ? inp.new_string : null;
      if (typeof written === 'string') {
        s.linesWritten += written.split('\n').length;
        if (inp.file_path) {
          s.filesTouched.add(inp.file_path);
          inc(s.langs, EXT_LANG[path.extname(inp.file_path).slice(1).toLowerCase()]);
        }
      }
    }
  }
}

const files = [...roots].flatMap(r => [...walk(r)]);
const since = new Date(YEAR, 0, 1).getTime();
for (const f of files) {
  try { if (fs.statSync(f).mtimeMs < since) continue; } catch { continue; }
  await readFile(f);
}

// Streak: longest run of consecutive active days.
const dayKeys = Object.keys(s.days).sort();
let streak = 0, run = 0, prev = null;
for (const k of dayKeys) {
  const t = new Date(k + 'T12:00:00').getTime();
  run = prev && t - prev < 1.5 * 864e5 ? run + 1 : 1; streak = Math.max(streak, run); prev = t;
}
const busiestDay = top(s.days, 1)[0] || null;
const peakHour = s.hours.indexOf(Math.max(...s.hours));
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const nightShare = (s.hours.slice(0, 5).reduce((a, b) => a + b, 0) + s.hours[22] + s.hours[23]) / (s.prompts || 1);
const editShare = ((s.tools.Edit || 0) + (s.tools.Write || 0)) / (s.toolCalls || 1);
const readShare = ((s.tools.Read || 0) + (s.tools.Grep || 0) + (s.tools.Glob || 0)) / (s.toolCalls || 1);

// Archetype: a playful label from usage shape (the "audio aura" equivalent).
const archetype =
  s.subagents + (s.tools.SendMessage || 0) > s.prompts * 0.3 ? { name: 'The Conductor', blurb: 'You don’t write code. You run an orchestra of agents that do.' }
  : nightShare > 0.35 ? { name: 'The Night Shift', blurb: 'Your best ideas showed up after 10pm. So did Claude.' }
  : editShare > 0.4 ? { name: 'The Shipper', blurb: 'Less talk, more diffs. You came to change things.' }
  : readShare > 0.45 ? { name: 'The Detective', blurb: 'You read before you write. Every grep a clue.' }
  : { name: 'The Pair Programmer', blurb: 'Back and forth, prompt by prompt. A true duet.' };

const result = {
  year: YEAR,
  generatedAt: new Date().toISOString(),
  sessions: s.sessions.size,
  prompts: s.prompts,
  assistantTurns: s.assistantTurns,
  toolCalls: s.toolCalls,
  subagents: s.subagents,
  tokens: { ...s.tokens, total: s.tokens.input + s.tokens.output + s.tokens.cacheRead + s.tokens.cacheWrite },
  linesWritten: s.linesWritten,
  filesTouched: s.filesTouched.size,
  activeDays: dayKeys.length,
  longestStreak: streak,
  busiestDay,
  peakHour,
  busiestWeekday: WD[s.weekdays.indexOf(Math.max(...s.weekdays))],
  hours: s.hours,
  weekdays: s.weekdays,
  firstPrompt: s.firstTs?.toISOString() ?? null,
  topProjects: top(s.projects),
  topTools: top(s.tools),
  topModels: top(s.models),
  topLanguages: top(s.langs),
  topCommands: top(s.commands),
  manners: { please: s.please, thanks: s.thanks, sorry: s.sorry, wtf: s.wtf },
  longestPromptChars: s.longestPrompt,
  archetype,
};
const json = JSON.stringify(result, null, 2);
if (OUT) fs.writeFileSync(OUT, json); else console.log(json);
