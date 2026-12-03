# Claude Wrapped

Your year in Claude Code, as 7 story cards you can post. Liquid gradients, film grain, and every number pulled from your own local session logs.

Nothing leaves your machine. A Node script reads `~/.claude*/projects/**/*.jsonl` and writes one HTML file.

## Install

**As a Claude Code plugin**
```
/plugin marketplace add potakaaa/claude-wrapped
/plugin install claude-wrapped@claude-wrapped
```
Then tell Claude: **"claude wrapped"**.

**Or just ask Claude.** Paste this repo URL into Claude Code and say "run this". Or run it yourself (Node 18+):
```
git clone https://github.com/potakaaa/claude-wrapped && node claude-wrapped/scripts/wrapped.mjs
```

It opens `~/claude-wrapped-<year>.html`. Tap through the cards and hit **Share** to save one as a 1080×1920 story PNG.

Options: `--year 2025`, `--no-open`.

## What it counts
Prompts, sessions, tokens, lines written, top projects, models, tools and languages, peak hour, streaks, how often you said please, and your "aura".

Heads-up: project names are your folder names. Check them before you post.

MIT
