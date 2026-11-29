# agents/scripts/missing_companies_report.py
"""List companies that may be missing from the map, as Markdown (stdout).

1. News: articles collected in the last --days that link to no facility, with a
   guessed company name from the headline. Policy/agency headlines are skipped.
2. Directories (--directory): members of the industry directories in
   config/industry-directories.json that match no mapped facility, minus obvious
   non-facilities (banks, universities, consultancies...).

Prints nothing when there is nothing to report, so the weekly workflow can skip
opening an issue. Free, offline; reads only repo files.
Run from repo root: python agents/scripts/missing_companies_report.py --days 7 [--directory]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "agents"))

from nss_pipeline.gazetteer import Facility, Gazetteer, strip_noise  # noqa: E402

# Headline subjects that are agencies, events or places, not companies.
NOT_COMPANY = {
    "mida", "miti", "mdec", "crest", "msia", "malaysia", "malaysian", "malaysia's", "malaysia’s", "government",
    "semicon", "penang", "johor", "kedah", "selangor", "sarawak", "melaka", "perak", "kulim", "the", "a", "an",
    "new", "national", "minister", "ministry", "state", "federal", "investpenang", "investkl", "mou", "budget",
    "nimp", "nss", "e&e", "asean", "us", "china", "global", "world", "industry", "first", "second", "how", "why",
    "what", "kpt-mida", "fmm", "talent", "data", "setting", "driving",
}
# Directory members that are not facilities (services, finance, education, government).
NON_FACILITY = re.compile(
    r"\b(bank|berhad bank|insurance|tax|deloitte|kpmg|pwc|ernst|accenture|consult\w*|law|legal|advocates|"
    r"universit\w*|college|polytechnic|institute|school|academy|ministry|miti|mida|majlis|council|association|"
    r"foundation|recruit\w*|staffing|travel|hotel|logistics|freight|courier|insurance|capital|ventures?|"
    r"properties|realty|engie|services malaysia)\b",
    re.IGNORECASE,
)


def load_gazetteer() -> Gazetteer:
    rows = json.loads((ROOT / "data" / "facilities.json").read_text())
    return Gazetteer([
        Facility(r["slug"], r.get("name") or "", r.get("parent_company") or "", r.get("state") or "",
                 r.get("industrial_zone") or "", int(r.get("estimated_workforce") or 0))
        for r in rows if r.get("slug")  # all countries: a company mapped in Singapore isn't "missing"
    ])


def guess_company(title: str) -> str | None:
    """Leading run of capitalised words, e.g. "ESTEK Automation Unveils…" → "ESTEK Automation"."""
    words = []
    for raw in title.split():
        w = raw.strip(",:;‘’'\"()")
        if not w or not (w[0].isupper() or w[0].isdigit()) or w.lower() in {"opens", "launches", "unveils", "breaks",
                                                                            "announces", "expands", "invests", "to",
                                                                            "and", "marks", "celebrates", "completes"}:
            break
        words.append(w)
    # Headlines led by an agency, event or place ("MIDA Charts…", "SEMICON SEA…") aren't about a new company.
    if not words or words[0].lower() in NOT_COMPANY or words[0].lower().split("-")[0] in NOT_COMPANY:
        return None
    name = " ".join(words[:5])
    return name if name and name.lower() not in NOT_COMPANY else None


def news_section(gaz: Gazetteer, days: int) -> list[str]:
    since = datetime.now(timezone.utc) - timedelta(days=days)
    news = json.loads((ROOT / "data" / "nss_news.json").read_text())
    lines = []
    for item in news:
        if item.get("facility_slug"):
            continue
        try:
            created = datetime.fromisoformat(str(item.get("created_at", "")).replace("Z", "+00:00"))
        except ValueError:
            continue
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        if created < since:
            continue
        name = guess_company(item["title"])
        if not name or gaz.match(name) or gaz.match(name.upper()):
            continue
        lines.append(f"- [ ] **{name}**: [{item['title']}]({item['source_url']}) ({item.get('source_name', '')})")
    return lines


def directory_section(gaz: Gazetteer) -> list[str]:
    cfg = json.loads((ROOT / "config" / "industry-directories.json").read_text())
    false_matches = set(cfg.get("not_same_company", []))
    groups: dict[str, list[str]] = {}
    for m in cfg["members"]:
        name = m["name"]
        if NON_FACILITY.search(name):
            continue
        if name not in false_matches and (gaz.match(name) or gaz.match(name.upper())):
            continue
        if "SSIA" in m["sources"]:
            tier = "SSIA members (Singapore)"
        else:
            tier = f"MSIA {m['msia_tier'].lower()} members" if m.get("msia_tier") else "CREST members"
        groups.setdefault(tier, []).append(f"- [ ] {name}")
    order = ["MSIA charter members", "MSIA ordinary members", "MSIA affiliate members", "CREST members", "SSIA members (Singapore)"]
    lines = [f"Directory snapshot {cfg['fetched']} ({', '.join(cfg['sources'].values())}). "
             "Directories give no addresses: add a company only once its Malaysian site is confirmed."]
    for key in order + sorted(set(groups) - set(order)):
        if groups.get(key):
            lines += ["", f"<details><summary>{key} ({len(groups[key])})</summary>", "", *sorted(groups[key], key=strip_noise),
                      "", "</details>"]
    return lines if len(lines) > 1 else []


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--days", type=int, default=7, help="look at news collected in the last N days")
    ap.add_argument("--directory", action="store_true", help="also list directory members not on the map")
    args = ap.parse_args()

    gaz = load_gazetteer()
    news = news_section(gaz, args.days)
    directory = directory_section(gaz) if args.directory else []
    if not news and not directory:
        return
    out = ["Companies that may be missing from the map. Tick the ones worth adding, then ask the agent "
           "(or edit `data/facilities.json`) with a confirmed Malaysian address.", ""]
    if news:
        out += [f"### From the news (last {args.days} days)", "", *news, ""]
    if directory:
        out += ["### From industry directories", "", *directory, ""]
    print("\n".join(out))


if __name__ == "__main__":
    main()
