# Security

## What manners runs on your machine

Small Node scripts in [`hooks/`](hooks) and one installer, each readable in a minute:

| Script | When | What it does | What it never does |
|---|---|---|---|
| `session-start.js` | Session start | Reads `skills/using-manners/SKILL.md` from the plugin folder and prints it, so Claude sees the laws | Read your files, touch the network, write anything |
| `secret-guard.js` | Before Claude writes or edits a file | Reads the text Claude is about to write, checks it against the patterns in `patterns.js`, blocks the write if a secret matches | Store, log, print or send the secret anywhere. Read files on disk. Touch the network |
| `scan-staged.js` | `git commit` (any agent), if you ran `install.sh` | Reads the staged content of each staged file, checks it against `patterns.js`, blocks the commit if a secret matches | Print the secret, read unstaged files, touch the network |
| `install.sh` | Once, when you run it | Copies the laws into AGENTS.md / CLAUDE.md / GEMINI.md between markers, copies skills to `.agents/skills/`, writes a pre-commit hook (never overwrites an existing one) | Download anything, touch the network, run with sudo |

- **No network calls.** Nothing in this plugin makes a request. No telemetry, no analytics, no update checks.
- **No dependencies.** Only Node's standard library. Nothing gets installed from npm.
- **Fails open.** If either script errors or gets input it doesn't understand, it exits cleanly and your session carries on. It can never lock you out of your own work.
- **Your instructions win.** Any law can be overridden by your own `CLAUDE.md`.

Check it yourself:

```bash
grep -rnE "require\('(https?|net|dgram|child_process)'\)|fetch\(" hooks/   # expect no output
node tests/secret-guard.test.js
```

## Limits, stated plainly

The guard covers Claude's file-writing tools. It does not inspect shell commands, it can't
catch every possible key format, and anyone with access to your machine can edit or remove
a hook. Treat it as a seatbelt, not a vault: keep real secrets in a password manager or an
environment file that git ignores, and rotate any key that was ever committed.

## Reporting a problem

Found a way the guard misses a common key format, or blocks something it shouldn't?
Open an issue with a **fake** example of the pattern. Never paste a real key into an issue.
