# agents/scripts/fix_curated_nss_feed.py
"""2026-11-29: rebuild the curated NSS press-release feed from MIDA itself.

The hand-written feed (formerly inline in src/data/nss-targets.ts) had wrong
dates on most items, invented summaries and links to facilities that don't
exist. For each item this takes the real title and date from MIDA's listing
and the summary from the release's first sentences. Facility links are kept
only if the slug exists. Off-topic items (not semiconductor) are dropped.

Input: a JSON dump of the old feed (category -> items). Output:
data/nss_curated.json. Re-run is safe (reads its own output if no input given).
Run from repo root: python agents/scripts/fix_curated_nss_feed.py [old_feed.json]
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "agents"))
from nss_pipeline.sources import Fetcher, fetch_mida_body, list_mida_releases  # noqa: E402

OUT = ROOT / "data" / "nss_curated.json"
DROP = {  # not about semiconductors
    "https://www.mida.gov.my/media-release/feytech-inks-the-first-cauto-partnership-to-address-critical-automotive-talent-gap-for-ev-era/",
}


def summary_from(body: str, title: str) -> str:
    text = re.sub(r"\s+", " ", body).strip()
    if text.lower().startswith(title.lower()[:40]):
        text = text[len(title):].strip()
    sentences = re.split(r"(?<=[.!?])\s+", text)
    out = ""
    for s in sentences:
        if len(out) + len(s) > 320:
            break
        out = f"{out} {s}".strip()
    return out or text[:300]


def main() -> None:
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT
    feed: dict[str, list[dict]] = json.loads(src.read_text())
    slugs = {r["slug"] for r in json.loads((ROOT / "data" / "facilities.json").read_text())}
    fetcher = Fetcher()
    listing = {i.link.rstrip("/") + "/": i for i in list_mida_releases(fetcher)}

    fixed: dict[str, list[dict]] = {}
    for category, items in feed.items():
        fixed[category] = []
        for item in items:
            url = item["source_url"].rstrip("/") + "/"
            if url in DROP:
                print("drop (off-topic):", url)
                continue
            mida = listing.get(url)
            if mida is None:
                print("drop (not on MIDA's listing, can't verify):", url)
                continue
            body = fetch_mida_body(fetcher, url)
            row = {
                "id": item["id"],
                "date": mida.date,
                "title": mida.title,
                "summary": summary_from(body, mida.title) if body else item["summary"],
                "source_name": "MIDA Media Release",
                "source_url": url,
            }
            # The old entity labels were hand-typed and often wrong; keep one only with a real facility link.
            if item.get("facility_slug") in slugs:
                row["facility_slug"] = item["facility_slug"]
                if item.get("entity_linked"):
                    row["entity_linked"] = item["entity_linked"]
            fixed[category].append(row)
    OUT.write_text(json.dumps(fixed, indent=2, ensure_ascii=False) + "\n")
    print({k: len(v) for k, v in fixed.items()})


if __name__ == "__main__":
    main()
