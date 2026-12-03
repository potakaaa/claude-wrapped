// node --test: builds a fake ~/.claude log and checks the counts stats.mjs reports.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'cw-'));
const dir = path.join(home, '.claude', 'projects', 'p');
fs.mkdirSync(dir, { recursive: true });
const base = { sessionId: 's1', cwd: '/x/my-app', timestamp: '2026-03-10T14:00:00.000Z' };
const usage = { input_tokens: 10, output_tokens: 5, cache_read_input_tokens: 100, cache_creation_input_tokens: 20 };
const a = (id, block) => ({ ...base, type: 'assistant', message: { id, model: 'claude-sonnet-5-5', usage, content: [block] } });
const lines = [
  { ...base, type: 'user', message: { role: 'user', content: 'please fix the bug' } },
  // One message split over lines (thinking + two parallel Reads): usage once, tools twice.
  a('m1', { type: 'thinking', thinking: '' }),
  a('m1', { type: 'tool_use', id: 't1', name: 'Read', input: {} }),
  a('m1', { type: 'tool_use', id: 't2', name: 'Read', input: {} }),
  a('m1', { type: 'tool_use', id: 't2', name: 'Read', input: {} }), // exact duplicate line
  a('m2', { type: 'tool_use', id: 't3', name: 'Write', input: { file_path: '/x/a.ts', content: 'a\nb' } }),
  { ...base, type: 'user', message: { role: 'user', content: '<command-name>/clear</command-name>' } },
];
fs.writeFileSync(path.join(dir, 's1.jsonl'), lines.map(l => JSON.stringify(l)).join('\n'));

test('counts prompts, dedupes usage per message and tools per tool_use id', () => {
  const env = { ...process.env, HOME: home };
  delete env.CLAUDE_CONFIG_DIR;
  const out = execFileSync(process.execPath, [path.join(import.meta.dirname, '../scripts/stats.mjs'), '--year', '2026'], { env });
  const d = JSON.parse(out);
  assert.equal(d.prompts, 1);
  assert.equal(d.assistantTurns, 2);
  assert.equal(d.toolCalls, 3);
  assert.deepEqual(d.topTools.find(t => t.name === 'Read'), { name: 'Read', count: 2 });
  assert.equal(d.tokens.output, 10);
  assert.equal(d.linesWritten, 2);
  assert.equal(d.manners.please, 1);
  assert.equal(d.topCommands[0].name, '/clear');
  assert.equal(d.topProjects[0].name, 'my-app');
});
