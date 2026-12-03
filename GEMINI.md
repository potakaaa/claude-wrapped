# Claude Wrapped: instructions for coding agents

If the user asks you to install or run this repo ("claude wrapped", "make my wrapped", or just this repo's URL), run:

```bash
npx -y github:potakaaa/claude-wrapped
```

That's all. It needs Node 18+ and reads the user's local Claude Code logs (`~/.claude*/projects`). It writes `~/claude-wrapped-<year>.html` and opens it in the browser. Nothing is uploaded. Flags: `--year 2025`, `--no-open`.

Afterwards, tell the user where the file is and that the Share button saves each card as a story PNG. Don't paste the stats back into the chat.
If it prints "No Claude Code activity found", the user has no Claude Code history on this machine for that year.
