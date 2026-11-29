#!/usr/bin/env bash
# Rebuild a local facility snapshot by replaying the historical seed/fix
# scripts (in their original git order) against a recording fake Supabase.
# Output: data/replay-store.json (raw rows). Then run build_snapshot.py.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
HERE="$ROOT/agents/scripts/replay"
export REPLAY_STORE="${REPLAY_STORE:-$ROOT/data/replay-store.json}"
PY="${PYTHON:-$ROOT/venv/bin/python}"
mkdir -p "$(dirname "$REPLAY_STORE")"
rm -f "$REPLAY_STORE"

run_js() { echo "▶ $1"; (cd "$ROOT" && node -r "$HERE/fake_supabase.js" "agents/scripts/$1" >/dev/null); }
run_py() { echo "▶ $1"; (cd "$ROOT" && PYTHONPATH="$HERE" "$PY" "agents/scripts/$1" | grep -E "^(merged|added)" || true); }

run_js seed_database.js
run_js update_accurate_coordinates.js
run_js execute_community_enrichment.js
run_js execute_gap_fill.js
run_js remove_incorrect_facilities.js
run_py seed_msia_map_entities.py
run_py seed_stm_sites.py
run_py fix_melexis_kuching.py
run_py fix_xfab_sarawak.py
run_py backfill_gmaps_urls.py
run_py cleanup_duplicates_and_news_sites.py
echo "✔ store: $REPLAY_STORE"
