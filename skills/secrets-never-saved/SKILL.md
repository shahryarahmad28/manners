---
name: secrets-never-saved
description: Use whenever an API key, token, password, private key, connection string or credential-bearing URL appears in the conversation, a file, a log or tool output - secrets are never written to files, notes, commits or messages
---

# Secrets are never saved

## The Iron Law

```
A SECRET NEVER LANDS IN A FILE, A NOTE, A COMMIT, A LOG OR A MESSAGE
```

This law is enforced, not just written: manners' `secret-guard` hook blocks any
Write or Edit that contains something shaped like a key, before it touches the disk.

## The gate

```
When a secret appears:
1. DON'T repeat it, not even to say you found it. Say "a key in line 12".
2. PLACEHOLDER it in any file: <YOUR_API_KEY>, or read from an environment variable.
3. POINT to where it should live: a password manager, or an .env that git ignores.
4. If it was ever committed or pasted somewhere shared: tell the human it should be rotated.
```

## When the guard blocks you

It is right. Rewrite the content with a placeholder. Never split the key across lines,
encode it, or otherwise route around the guard. If a line is definitely not a secret
(a test fixture, a documented example), add `manners:allow` to that line and say why.

## Rationalizations

| Excuse | Reality |
|---|---|
| "It's a private repo" | Private repos get shared, forked, and made public by accident. |
| "It's only a test key" | Test keys get swapped for live keys in the same line. |
| "I'll remove it before committing" | The guard exists because people don't. |
| "The user pasted it, so they're fine with it" | They wanted it used, not stored. |

## Why this law exists

Two real bugs in an earlier version of this guard: one made it pass every secret, because
a counter ran in a subshell and its result was thrown away. Another disabled the whole
check on macOS's old bash, where a null-byte test matched everything. Both shipped
silently. The guard you have now is tested end to end, on every write shape Claude uses.

## Grounded in

- **OWASP Secrets Management Cheat Sheet:** secrets live in a vault or environment, never in source; leaked secrets are rotated, not just deleted.
- **Git never forgets:** a secret removed in a later commit is still in history. Rotation is the only fix.
