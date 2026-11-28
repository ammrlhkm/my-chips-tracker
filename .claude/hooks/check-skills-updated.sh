#!/usr/bin/env bash
# Stop hook: if project source changed more recently than every skill in
# .claude/skills/, ask Claude (once per stop) to update the relevant SKILL.md
# files, as required by CLAUDE.md. Never blocks twice in a row.
set -euo pipefail

input="$(cat || true)"
# Avoid loops: Claude is already continuing because of this hook.
if printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then
  exit 0
fi

root="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
cd "$root"

newest_skill="$(ls -t .claude/skills/*/SKILL.md 2>/dev/null | head -n 1 || true)"
[ -z "$newest_skill" ] && exit 0

changed="$(find src agents supabase .github CLAUDE.md package.json -type f -newer "$newest_skill" \
  -not -path '*/node_modules/*' -not -path '*/__pycache__/*' -not -name '*.pyc' 2>/dev/null | head -n 8 || true)"
[ -z "$changed" ] && exit 0

files="$(printf '%s' "$changed" | tr '\n' ' ')"
reason="Source files changed after the last skill update (${files}). Per CLAUDE.md, update the affected .claude/skills/*/SKILL.md files (content + dated Changelog line) before finishing, or state explicitly why no skill needs changing."
printf '{"decision":"block","reason":"%s"}\n' "$(printf '%s' "$reason" | sed 's/\\/\\\\/g; s/"/\\"/g')"
