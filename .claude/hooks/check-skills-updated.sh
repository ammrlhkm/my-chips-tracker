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

# Only files with uncommitted changes count: a checkout/pull rewrites files
# (new mtime) without changing what the skills describe.
dirty="$(git status --porcelain --untracked-files=all -- src agents supabase .github CLAUDE.md package.json 2>/dev/null \
  | sed -E 's/^.{3}//; s/.* -> //' | grep -vE '(__pycache__|\.pyc$|^data/|^agents/\.cache/|^agents/output/)' || true)"
changed=""
while IFS= read -r f; do
  [ -n "$f" ] && [ -f "$f" ] && [ "$f" -nt "$newest_skill" ] && changed="$changed$f"$'\n'
done <<< "$dirty"
changed="$(printf '%s' "$changed" | head -n 8)"
[ -z "$changed" ] && exit 0

files="$(printf '%s' "$changed" | tr '\n' ' ')"
reason="Source files changed after the last skill update (${files}). Per CLAUDE.md, update the affected .claude/skills/*/SKILL.md files (content + dated Changelog line) before finishing, or state explicitly why no skill needs changing."
printf '{"decision":"block","reason":"%s"}\n' "$(printf '%s' "$reason" | sed 's/\\/\\\\/g; s/"/\\"/g')"
