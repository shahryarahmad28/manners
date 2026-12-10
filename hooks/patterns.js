// The secret patterns. One list, used by the hook and by the tests.
// Each pattern earned its place; the leading boundaries exist because false alarms
// train people to switch a guard off.
module.exports = [
  // sk- keys (OpenAI, Anthropic and similar). The boundary matters: ".task-list-item-checkbox"
  // contains "sk-list-item-checkbox" and would otherwise trip it. manners:allow
  { name: 'sk- style API key', re: /(^|[^A-Za-z0-9_-])sk-[A-Za-z0-9_-]{16,}/ },
  { name: 'Stripe secret/restricted key', re: /\b[sr]k_(live|test)_[A-Za-z0-9]{16,}/ },
  { name: 'AWS access key id', re: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { name: 'GitHub / Slack token', re: /\b(ghp_|gho_|ghu_|ghs_|github_pat_|xox[baprs]-)[A-Za-z0-9_-]{10,}/ },
  { name: 'GitLab token', re: /\bglpat-[A-Za-z0-9_-]{16,}/ },
  { name: 'npm token', re: /\bnpm_[A-Za-z0-9]{30,}/ },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{35}/ },
  { name: 'Meta access token', re: /\bEAA[A-Za-z0-9]{20,}/ },
  { name: 'SendGrid key', re: /\bSG\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/ },
  { name: 'Webhook signing secret', re: /\bwhsec_[A-Za-z0-9]{16,}/ },
  { name: 'JWT', re: /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{10,}/ },
  { name: 'Bearer token', re: /Bearer\s+[A-Za-z0-9._~+/-]{20,}/ },
  { name: 'Private key block', re: /-----BEGIN [A-Z ]*PRIVATE KEY/ },
  { name: 'Connection string with password', re: /\b(mongodb(\+srv)?|postgres(ql)?|mysql|redis|amqps?):\/\/[^\s:@/]+:[^\s@/]+@/ },
  { name: 'Secret in a URL', re: /[?&](token|access_token|refresh_token|api_?key|secret|signature)=[A-Za-z0-9%._-]{12,}/i },
  { name: 'Secret assignment', re: /\b(api[_-]?key|apikey|secret|token|passwd|password|client_secret|app_secret)\s*[:=]\s*["']?[A-Za-z0-9+/_-]{16,}/i },
];
