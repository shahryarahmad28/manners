#!/usr/bin/env node
// manners: SessionStart hook. Loads the using-manners skill into every session,
// so the laws are in force before the first message, not after someone remembers them.
const fs = require('fs');
const path = require('path');

const root = process.env.CLAUDE_PLUGIN_ROOT || path.join(__dirname, '..');
try {
  const skill = fs.readFileSync(path.join(root, 'skills', 'using-manners', 'SKILL.md'), 'utf8')
    .replace(/^---[\s\S]*?---\n/, '');
  process.stdout.write(`<manners>\n${skill}\n</manners>\n`);
} catch {
  // A missing file must never break a session.
}
process.exit(0);
