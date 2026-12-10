#!/usr/bin/env node
// Run: node tests/secret-guard.test.js   (no dependencies)
const assert = require('assert');
const { spawnSync } = require('child_process');
const path = require('path');
const { findSecrets, textsFrom } = require('../hooks/secret-guard');

// Fake keys are assembled at runtime from pieces, so no key-shaped string sits in this file.
// (GitHub's own push protection blocked the first version of this test. Fair.)
const j = (...parts) => parts.join('');

const MUST_BLOCK = [
  j('OPENAI_API_KEY=', 'sk-', 'proj-AbC123dEf456GhI789jKl0'),
  j('const k = "', 'sk-', 'ant-api03-AAAAAAAAAAAAAAAAAAAA"'),
  j('stripe: ', 'sk', '_live_', '51ABCDEFGHIJKLMNOPQRSTUV'),
  j('AKIA', 'IOSFODNN7EXAMPLE'),
  j('token: ', 'ghp', '_', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'),
  j('AIza', 'SyA-1234567890abcdefghijklmnopqrstu'),
  j('mongodb+srv://admin', ':', 'hunter2pass', '@cluster0.example.net/db'),
  j('https://api.example.com/cb?access_token', '=', 'abcdef1234567890XYZ'),
  j('-----BEGIN RSA ', 'PRIVATE KEY-----'),
  j('Authorization: Bearer ', 'abcdefghijklmnopqrstuvwxyz012345'),
  j('password = "', 'CorrectHorseBatteryStaple99"'),
  j('eyJ', 'hbGciOiJIUzI1NiIsInR5cCI', '.', 'eyJ', 'zdWIiOiIxMjM0NTY3ODkw'),
];
const MUST_PASS = [
  '.task-list-item-checkbox { margin: 0 }',     // CSS class with s, k, dash inside a word: must not trip
  'Set OPENAI_API_KEY in your .env file.',
  'api_key = os.environ["API_KEY"]',
  'mongodb://localhost:27017/app',
  'Use a placeholder like <YOUR_API_KEY>.',
  'The risk-free plan costs $127.',
  j('sk-', 'proj-AbC123dEf456GhI789jKl0 <!-- manners:allow -->'),
];

for (const s of MUST_BLOCK) assert.ok(findSecrets(s).length, `should block: ${s}`);
for (const s of MUST_PASS) assert.strictEqual(findSecrets(s).length, 0, `should pass: ${s}`);

// textsFrom reads every write shape Claude uses
assert.deepStrictEqual(textsFrom({ content: 'a' }), ['a']);
assert.deepStrictEqual(textsFrom({ new_string: 'b' }), ['b']);
assert.deepStrictEqual(textsFrom({ edits: [{ new_string: 'c' }, { new_string: 'd' }] }), ['c', 'd']);

// End to end: the real hook process, the way Claude Code calls it
const hook = path.join(__dirname, '..', 'hooks', 'secret-guard.js');
const run = input => spawnSync('node', [hook], { input: JSON.stringify(input), encoding: 'utf8' });
const blocked = run({ tool_name: 'Write', tool_input: { file_path: 'config.js', content: MUST_BLOCK[0] } });
assert.strictEqual(blocked.status, 2, 'secret write must exit 2');
assert.ok(!blocked.stderr.includes('AbC123dEf456'), 'the secret must never be echoed back');
assert.strictEqual(run({ tool_name: 'Write', tool_input: { file_path: 'a.md', content: 'hello' } }).status, 0);
assert.strictEqual(spawnSync('node', [hook], { input: 'not json', encoding: 'utf8' }).status, 0, 'bad input never blocks');

console.log(`secret-guard: ${MUST_BLOCK.length} blocked, ${MUST_PASS.length} passed, end-to-end OK`);
