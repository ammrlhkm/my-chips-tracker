# agents/jobs_pipeline.py
"""Jobs agent: Malaysian job openings of mapped companies → data/jobs.json.

Free and keyless. For each company in config/job-sources.json that uses a known
applicant-tracking system (Workday, Oracle, Greenhouse, Lever, SmartRecruiters, Ashby), read its public job feed (the same one the
company's careers page uses), keep openings located in Malaysia, and store only
title, location, posting date and the link back to the company's own posting.

Companies are matched to facilities by website domain, so one entry covers every
site of that company. Run daily by .github/workflows/jobs-cron.yml.
Usage: python agents/jobs_pipeline.py [--only <key>] [--dry-run]
"""
from __future__ import annotations

import argparse
import json
import logging
import re
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "config" / "job-sources.json"
OUT = ROOT / "data" / "jobs.json"
MAX_PER_COMPANY = 40  # stored; the full count is kept in `total`
TIMEOUT = 25
HEADERS = {"User-Agent": "my-chips-tracker-jobs/1.0 (+https://github.com/ammrlhkm/my-chips-tracker)",
           "Accept": "application/json"}

log = logging.getLogger("jobs")

MALAYSIA = re.compile(
    r"\b(malaysia|penang|pulau pinang|bayan lepas|batu kawan|perai|prai|bukit mertajam|kulim|kedah|sungai petani|"
    r"selangor|shah alam|petaling jaya|subang|puchong|cyberjaya|bangi|klang|kuala lumpur|johor|senai|kulai|"
    r"iskandar|nusajaya|melaka|malacca|seremban|negeri sembilan|ipoh|perak|kuching|sarawak|sabah|kota kinabalu|"
    r"kelantan|kota bharu|MYS)\b",
    re.I,
)


def in_malaysia(location: str) -> bool:
    return bool(MALAYSIA.search(location or ""))


def iso_date(value) -> str | None:
    """Normalise epoch-ms / ISO strings to YYYY-MM-DD; None when unknown."""
    if value in (None, ""):
        return None
    try:
        if isinstance(value, (int, float)):
            return datetime.fromtimestamp(value / 1000, timezone.utc).strftime("%Y-%m-%d")
        return datetime.fromisoformat(str(value).replace("Z", "+00:00")).strftime("%Y-%m-%d")
    except ValueError:
        return None


class PoliteSession(requests.Session):
    """Backs off on HTTP 429 (Retry-After or 10 s, 20 s), then gives up."""

    def request(self, method, url, *args, **kwargs):  # type: ignore[override]
        for attempt in range(3):
            res = super().request(method, url, *args, **kwargs)
            if res.status_code != 429 or attempt == 2:
                return res
            retry_after = res.headers.get("Retry-After", "")
            wait = int(retry_after) if retry_after.isdigit() else 10 * (attempt + 1)  # may also be an HTTP date
            log.info("429 from %s; waiting %ss", url.split("/")[2], wait)
            time.sleep(min(wait, 60))
        return res


def workday_date(text: str | None) -> str | None:
    """Workday's "Posted Today" / "Posted Yesterday" / "Posted 3 Days Ago" → ISO date.
    "Posted 30+ Days Ago" stays as text (age unknown beyond a month)."""
    if not text:
        return None
    t = text.lower()
    today = datetime.now(timezone.utc).date()
    if "today" in t:
        return today.isoformat()
    if "yesterday" in t:
        return (today - timedelta(days=1)).isoformat()
    m = re.search(r"(\d+)\s+days?\s+ago", t)
    if m and "+" not in t:
        return (today - timedelta(days=int(m.group(1)))).isoformat()
    return text


# --- ATS readers: each returns (jobs, total_in_malaysia) ----------------------

def workday(s: requests.Session, ats: dict) -> tuple[list[dict], int]:
    """Workday public job search. With `facets` (Workday's own location IDs for Malaysia, taken from
    the company's careers URL) every result is Malaysian, including "2 Locations" postings; without
    them, search "Malaysia" and keep postings whose location text is Malaysian."""
    # (no nested same-quote f-strings: CI and the jobs workflow run Python 3.11)
    host = "https://" + (ats.get("host") or "{}.{}.myworkdayjobs.com".format(ats["tenant"], ats["wd"]))
    api = f"{host}/wday/cxs/{ats['tenant']}/{ats['site']}/jobs"
    facets = ats.get("facets") or {}
    jobs: list[dict] = []
    offset, total = 0, None
    while total is None or offset < min(total, 400):
        res = s.post(api, json={"appliedFacets": facets, "limit": 20, "offset": offset,
                                "searchText": "" if facets else "Malaysia"}, timeout=TIMEOUT)
        res.raise_for_status()
        body = res.json()
        total = body.get("total", 0) if total is None else total
        page = body.get("jobPostings") or []
        if not page:
            break
        for p in page:
            loc = p.get("locationsText") or ""
            if facets or in_malaysia(loc):
                jobs.append({"title": p.get("title", "").strip(), "location": loc if in_malaysia(loc) else f"{loc} (incl. Malaysia)",
                             "posted": workday_date(p.get("postedOn")),
                             "url": f"{host}/{ats['site']}{p.get('externalPath', '')}"})
        offset += 20
        time.sleep(0.5)
    return jobs, max(len(jobs), total or 0) if facets else len(jobs)


def greenhouse(s: requests.Session, ats: dict) -> tuple[list[dict], int]:
    res = s.get(f"https://boards-api.greenhouse.io/v1/boards/{ats['board']}/jobs", timeout=TIMEOUT)
    res.raise_for_status()
    jobs = [{"title": j["title"].strip(), "location": (j.get("location") or {}).get("name", ""),
             "posted": iso_date(j.get("updated_at")), "url": j["absolute_url"]}
            for j in res.json().get("jobs", []) if in_malaysia((j.get("location") or {}).get("name", ""))]
    return jobs, len(jobs)


def lever(s: requests.Session, ats: dict) -> tuple[list[dict], int]:
    res = s.get(f"https://api.lever.co/v0/postings/{ats['board']}?mode=json", timeout=TIMEOUT)
    res.raise_for_status()
    jobs = []
    for j in res.json():
        loc = (j.get("categories") or {}).get("location", "") or ""
        if in_malaysia(loc) or (j.get("country") or "").upper() == "MY":
            jobs.append({"title": j["text"].strip(), "location": loc, "posted": iso_date(j.get("createdAt")),
                         "url": j["hostedUrl"]})
    return jobs, len(jobs)


def smartrecruiters(s: requests.Session, ats: dict) -> tuple[list[dict], int]:
    res = s.get(f"https://api.smartrecruiters.com/v1/companies/{ats['board']}/postings",
                params={"country": "my", "limit": 100}, timeout=TIMEOUT)
    res.raise_for_status()
    body = res.json()
    jobs = []
    for j in body.get("content", []):
        loc = j.get("location") or {}
        jobs.append({"title": j["name"].strip(), "location": ", ".join(x for x in (loc.get("city"), loc.get("region"), "Malaysia") if x),
                     "posted": iso_date(j.get("releasedDate")),
                     "url": f"https://jobs.smartrecruiters.com/{ats['board']}/{j['id']}"})
    return jobs, int(body.get("totalFound", len(jobs)))


def ashby(s: requests.Session, ats: dict) -> tuple[list[dict], int]:
    res = s.get(f"https://api.ashbyhq.com/posting-api/job-board/{ats['board']}", timeout=TIMEOUT)
    res.raise_for_status()
    jobs = [{"title": j["title"].strip(), "location": j.get("location", ""), "posted": iso_date(j.get("publishedAt")),
             "url": j["jobUrl"]} for j in res.json().get("jobs", []) if in_malaysia(j.get("location", ""))]
    return jobs, len(jobs)


def oracle(s: requests.Session, ats: dict) -> tuple[list[dict], int]:
    """Oracle Recruiting Cloud (Candidate Experience) public requisition search."""
    host, site = ats["host"], ats["site"]
    finder = f"findReqs;siteNumber={site},limit=100,keyword=Malaysia,sortBy=POSTING_DATES_DESC"
    res = s.get(f"https://{host}/hcmRestApi/resources/latest/recruitingCEJobRequisitions",
                params={"onlyData": "true", "expand": "requisitionList.secondaryLocations", "finder": finder},
                timeout=TIMEOUT)
    res.raise_for_status()
    item = (res.json().get("items") or [{}])[0]
    jobs = [{"title": r["Title"].strip(), "location": r.get("PrimaryLocation", ""), "posted": iso_date(r.get("PostedDate")),
             "url": f"https://{host}/hcmUI/CandidateExperience/en/sites/{site}/job/{r['Id']}"}
            for r in item.get("requisitionList", []) if in_malaysia(r.get("PrimaryLocation", ""))]
    return jobs, len(jobs)


READERS = {"oracle": oracle, "workday": workday, "greenhouse": greenhouse, "lever": lever, "smartrecruiters": smartrecruiters,
           "ashby": ashby}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--only", help="refresh a single company key (merged into the existing data/jobs.json)")
    ap.add_argument("--dry-run", action="store_true", help="print counts, don't write data/jobs.json")
    ap.add_argument("-v", "--verbose", action="store_true")
    args = ap.parse_args()
    logging.basicConfig(level=logging.DEBUG if args.verbose else logging.INFO,
                        format="%(asctime)s %(levelname)-7s %(message)s", datefmt="%H:%M:%S")

    config = json.loads(CONFIG.read_text())["companies"]
    previous = json.loads(OUT.read_text())["companies"] if OUT.exists() else {}
    session = PoliteSession()
    session.headers.update(HEADERS)

    out: dict[str, dict] = {}
    failures = 0
    for key, c in config.items():
        if args.only and key != args.only:
            continue
        entry = {"name": c["name"], "domains": c["domains"], "careers_url": c["careers_url"], "jobs": [], "total": 0}
        ats = c.get("ats")
        if ats:
            try:
                jobs, total = READERS[ats["type"]](session, ats)
                seen = set()
                jobs = [j for j in jobs if j["title"] and not (j["url"] in seen or seen.add(j["url"]))]
                jobs.sort(key=lambda j: j["posted"] if j["posted"] and j["posted"][:1].isdigit() else "", reverse=True)
                entry.update(jobs=jobs[:MAX_PER_COMPANY], total=max(total, len(jobs)), source=ats["type"])
                log.info("%-22s %3d Malaysian openings (%s)", key, entry["total"], ats["type"])
            except (requests.RequestException, ValueError, KeyError) as exc:
                failures += 1
                log.warning("%-22s failed (%s); keeping previous listing", key, str(exc)[:120])
                if key in previous:  # a flaky feed shouldn't wipe yesterday's jobs
                    entry.update({k: previous[key].get(k) for k in ("jobs", "total", "source")})
                    entry["stale"] = True
        out[key] = entry
        if ats:
            time.sleep(1.5)  # spread requests across companies

    if args.dry_run:
        print(json.dumps({k: v["total"] for k, v in out.items()}, indent=1))
        return 0
    if args.only:  # refresh one company, keep everyone else's listing as is
        out = {**previous, **out}
    payload = {"updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "companies": out}
    tmp = OUT.with_suffix(".tmp")
    tmp.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")
    tmp.replace(OUT)
    log.info("Wrote %s: %d companies, %d openings, %d feed failures", OUT.relative_to(ROOT), len(out),
             sum(v["total"] for v in out.values()), failures)
    return 0


if __name__ == "__main__":
    sys.exit(main())
