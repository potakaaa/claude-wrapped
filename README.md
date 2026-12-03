# Claude Wrapped: Spotify Wrapped for Claude Code

**Your Claude Code year in review, as story cards you can post.** Liquid gradients, film grain, and real numbers from your own usage: prompts, tokens, lines of code, top projects, favourite model, your peak hour and your coding "aura".

Everything runs on your computer. It reads your local Claude Code history and makes one web page. Nothing is uploaded anywhere.

**[Live demo](https://claudewrapped.rald.site/demo)** · **[Website](https://claudewrapped.rald.site)**

<p align="center">
  <img src="site/cards/7.jpg" width="200" alt="Claude Wrapped summary card">
  <img src="site/cards/2.jpg" width="200" alt="Claude Code prompts card">
  <img src="site/cards/3.jpg" width="200" alt="Claude Code tokens card">
  <img src="site/cards/6.jpg" width="200" alt="Coding aura card: The Conductor">
</p>

---

## Get yours in 30 seconds

You need [Node.js](https://nodejs.org) 18 or newer. Check with `node -v` in a terminal.

### Option 1: just ask your AI (easiest)

Open **Claude Code, Codex, Gemini CLI, Antigravity, Cursor** or any coding agent and paste:

```
Run my Claude Wrapped: npx -y github:potakaaa/claude-wrapped
```

Your wrapped opens in the browser.

### Option 2: one command in your terminal

```bash
npx -y github:potakaaa/claude-wrapped
```

### Option 3: install as a Claude Code plugin

Inside Claude Code, run these two lines:

```
/plugin marketplace add potakaaa/claude-wrapped
/plugin install wrapped@potakaaa
```

From then on, just say **"claude wrapped"** to Claude.

---

## Using it

- **Tap** the right side (or press →) for the next card, and the left side to go back. Hold to pause.
- **Share** saves the card you're on as a 1080×1920 image, ready for Instagram, WhatsApp or TikTok stories. On a phone it opens the share sheet.
- The file is saved as `claude-wrapped-2026.html` in your home folder. Open it any time.

**Another year:** `npx -y github:potakaaa/claude-wrapped --year 2025`

## Before you post

Your top projects are shown by **folder name**. If one is a client or a secret project, check the card first.

## Questions

**It says "No Claude Code activity found".** There's no Claude Code history on this computer for that year. Claude Code keeps its logs in `~/.claude/projects`. If you deleted them or use Claude Code on another machine, run it there.

**Does it work with Codex / Gemini usage?** Not yet. It wraps your Claude Code usage, but you can run it from any agent.

**Is my data sent anywhere?** No. Read [`scripts/stats.mjs`](scripts/stats.mjs): it only reads local files and has no network code. The only things fetched online are the web fonts.

---

Made by [potakaaa](https://github.com/potakaaa) · MIT · Not affiliated with Anthropic
