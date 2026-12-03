---
name: claude-wrapped
description: Build the user's Claude Wrapped, a year-in-review story deck of their Claude Code usage. Use when the user says "claude wrapped", "my wrapped", "year in review" or similar.
---

Run this and nothing else (the plugin ships the script):

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/wrapped.mjs"
```

It reads the local Claude Code logs (`~/.claude*/projects`), writes `~/claude-wrapped-<year>.html` and opens it in the browser. Nothing is uploaded. Add `--year 2025` for another year or `--no-open` to skip opening.

Then tell the user in one or two lines where the file is and that the Share button saves each card as a story PNG. Don't print the stats JSON back to them.
