#!/usr/bin/env node
// manners: PreToolUse secret guard.
// Reads the tool call Claude is about to make. If the text it would write contains a
// secret, the call is blocked (exit 2) and Claude is told why, so it can rewrite the
// file with a placeholder instead. The secret itself is never echoed back.
//
// Escape hatch, for a line you have checked is not a secret: put "manners:allow" on it.
// Honest scope: this guards Claude's file-writing tools. It does not watch shell commands,
// and a person can always edit this file. It stops accidents, which is what actually happens.

const PATTERNS = require('./patterns');
const ALLOW = 'manners:allow';

function textsFrom(input) {
  const out = [];
  for (const key of ['content', 'new_string', 'new_source']) {
    if (typeof input?.[key] === 'string') out.push(input[key]);
  }
  for (const e of input?.edits || []) if (typeof e?.new_string === 'string') out.push(e.new_string);
  return out;
}

function findSecrets(text) {
  const hits = [];
  text.split('\n').forEach((line, i) => {
    if (line.includes(ALLOW)) return;
    for (const p of PATTERNS) if (p.re.test(line)) { hits.push({ line: i + 1, name: p.name }); break; }
  });
  return hits;
}

module.exports = { findSecrets, textsFrom };

if (require.main === module) {
  let raw = '';
  process.stdin.on('data', d => (raw += d));
  process.stdin.on('end', () => {
    let call;
    try { call = JSON.parse(raw); } catch { process.exit(0); } // not our business: never block on bad input
    const hits = textsFrom(call.tool_input).flatMap(findSecrets);
    if (!hits.length) process.exit(0);
    const file = call.tool_input?.file_path || call.tool_input?.notebook_path || 'the file';
    const list = hits.slice(0, 5).map(h => `  line ${h.line}: looks like a ${h.name}`).join('\n');
    process.stderr.write(
      `manners blocked this write to ${file}: it contains what looks like a secret.\n${list}\n` +
      `Do not write the real value. Use a placeholder such as <YOUR_API_KEY> or read it from an ` +
      `environment variable, and tell the user where the real value should live (a password manager ` +
      `or .env that git ignores). If this line is definitely not a secret, add "${ALLOW}" to it.\n`
    );
    process.exit(2);
  });
}
