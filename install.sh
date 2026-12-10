#!/usr/bin/env bash
# manners installer: works with every LLM and AI agent.
#
#   ./install.sh                 install into the current project
#   ./install.sh path/to/project install into that project
#   ./install.sh --global        install the laws for every project on this machine
#
# Project install:
#   - the ten laws go into AGENTS.md (read by Codex, Cursor, OpenCode, Copilot, Windsurf, Zed, Aider...)
#   - the same laws go into CLAUDE.md and GEMINI.md, so Claude Code and Gemini CLI read them too
#   - the skills go into .agents/skills/ (Codex, OpenCode and other skill-aware agents)
#   - a git pre-commit guard blocks secrets, whichever AI (or human) wrote them
# Global install:
#   - the laws go into each agent's global rules file: ~/.codex/AGENTS.md,
#     ~/.config/opencode/AGENTS.md, ~/.gemini/GEMINI.md, ~/.claude/CLAUDE.md
#   - the skills go into ~/.agents/skills/
#
# Safe to run twice: the laws sit between markers and are replaced, never duplicated.
# Needs: bash and git. The secret guard needs Node (any recent version). No network, no dependencies.
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
START='<!-- manners:start -->'
END='<!-- manners:end -->'

# Put the laws into a rules file between markers (create, append, or replace in place).
put_laws() {
  local file="$1"
  mkdir -p "$(dirname "$file")"
  touch "$file"
  local block; block="$(printf '%s\n%s\n%s' "$START" "$(cat "$SRC/AGENTS.md")" "$END")"
  if grep -qF "$START" "$file"; then
    BLOCK="$block" python3 - "$file" "$START" "$END" <<'PY'
import os, re, sys
f, s, e = sys.argv[1:4]
t = open(f).read()
t = re.sub(re.escape(s) + r".*?" + re.escape(e), lambda m: os.environ["BLOCK"], t, flags=re.S)
open(f, "w").write(t)
PY
  else
    [ -s "$file" ] && printf '\n' >> "$file"
    printf '%s\n' "$block" >> "$file"
  fi
  echo "  laws      -> $file"
}

put_skills() {
  local dest="$1"
  mkdir -p "$dest"
  for d in "$SRC"/skills/*/; do
    local name; name="$(basename "$d")"
    rm -rf "${dest:?}/$name"
    cp -R "$d" "$dest/$name"
  done
  echo "  skills    -> $dest"
}

put_guard() {
  local proj="$1"
  if ! git -C "$proj" rev-parse --git-dir >/dev/null 2>&1; then
    echo "  guard     -> skipped (not a git repo; run 'git init' and install again)"; return
  fi
  if ! command -v node >/dev/null 2>&1; then
    echo "  guard     -> skipped (Node not found; install Node and run again)"; return
  fi
  mkdir -p "$proj/.manners"
  cp "$SRC/hooks/patterns.js" "$SRC/hooks/secret-guard.js" "$SRC/hooks/scan-staged.js" "$proj/.manners/"
  local hooks; hooks="$(git -C "$proj" rev-parse --git-path hooks)"
  case "$hooks" in /*) ;; *) hooks="$proj/$hooks" ;; esac
  mkdir -p "$hooks"
  local hook="$hooks/pre-commit"
  local line='node "$(git rev-parse --show-toplevel)/.manners/scan-staged.js" || exit 1'
  if [ -f "$hook" ] && ! grep -qF '.manners/scan-staged.js' "$hook"; then
    echo "  guard     -> you already have a pre-commit hook at $hook"
    echo "               add this line near its top to switch the guard on:"
    echo "               $line"
    return
  fi
  printf '#!/usr/bin/env bash\n# manners secret guard\n%s\n' "$line" > "$hook"
  chmod +x "$hook"
  echo "  guard     -> $hook"
}

if [ "${1:-}" = "--global" ]; then
  echo "manners: installing for every project on this machine"
  put_laws "$HOME/.codex/AGENTS.md"
  put_laws "$HOME/.config/opencode/AGENTS.md"
  put_laws "$HOME/.gemini/GEMINI.md"
  put_laws "$HOME/.claude/CLAUDE.md"
  put_skills "$HOME/.agents/skills"
  echo "Done. The secret guard is per project: run ./install.sh inside each repo you want guarded."
  exit 0
fi

PROJ="$(cd "${1:-.}" && pwd)"
if [ "$PROJ" = "$SRC" ]; then echo "Run this from (or point it at) your own project, not the manners folder."; exit 1; fi
echo "manners: installing into $PROJ"
put_laws "$PROJ/AGENTS.md"
put_laws "$PROJ/CLAUDE.md"
put_laws "$PROJ/GEMINI.md"
put_skills "$PROJ/.agents/skills"
put_guard "$PROJ"
echo "Done. Open the project in any AI agent: the laws load with it."
