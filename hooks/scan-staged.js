#!/usr/bin/env node
// manners: git pre-commit secret guard. Works with every AI agent (and every human),
// because it runs on the commit, not inside any one tool.
// Scans the STAGED content of every staged file. Blocks the commit if a secret matches.
// Never prints the secret. Escape hatch for a checked line: put "manners:allow" on it.
const { execFileSync } = require('child_process');
const path = require('path');
const { findSecrets } = require(path.join(__dirname, 'secret-guard.js'));

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
let files;
try { files = git('diff', '--cached', '--name-only', '--diff-filter=ACM', '-z').split('\0').filter(Boolean); }
catch { process.exit(0); } // not a git context: never block

const found = [];
for (const f of files) {
  let text;
  try { text = git('show', `:${f}`); } catch { continue; }
  if (text.includes('\0')) continue; // binary
  for (const h of findSecrets(text)) found.push(`  ${f}:${h.line}  looks like a ${h.name}`);
}
if (!found.length) process.exit(0);
process.stderr.write(
  `\nmanners blocked this commit: it contains what looks like a secret.\n${found.slice(0, 20).join('\n')}\n` +
  `Replace the real value with a placeholder (<YOUR_API_KEY>) or read it from a git-ignored .env.\n` +
  `If a line is definitely not a secret, add "manners:allow" to it. Never use --no-verify.\n\n`
);
process.exit(1);
