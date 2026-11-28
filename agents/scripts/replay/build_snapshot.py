#!/usr/bin/env python3
"""Convert data/replay-store.json (raw replayed rows) into data/facilities.json,
the local facility snapshot read by the web app and the agent (DATA_BACKEND=local)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FIELDS = ["id", "slug", "name", "parent_company", "ownership_type", "segment", "address", "state",
          "industrial_zone", "description", "website_url", "google_maps_url", "year_established",
          "estimated_workforce", "capabilities", "is_nss_champion"]

rows = json.loads((ROOT / "data" / "replay-store.json").read_text())["semiconductor_facilities"]
out = []
for r in sorted(rows, key=lambda r: r["slug"]):
    lng, lat = r["location"]["coordinates"]
    out.append({**{k: r.get(k) for k in FIELDS}, "longitude": round(lng, 6), "latitude": round(lat, 6)})
(ROOT / "data" / "facilities.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
print(f"wrote {len(out)} facilities -> data/facilities.json")
