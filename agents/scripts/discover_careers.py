# agents/scripts/discover_careers.py
"""Find each company's careers page and job board from its OWN website.

For every distinct `website_url` in data/facilities.json: fetch the homepage,
follow the link labelled careers/jobs, and look on that page for a known
applicant-tracking system (Workday, Greenhouse, Lever, SmartRecruiters, Ashby)
whose public job feed the jobs agent can read.

Writes a review file (default agents/output/careers_discovery.json). Nothing in
data/ changes: verified results are copied into config/job-sources.json.
Run from repo root: python agents/scripts/discover_careers.py [--only <domain>]
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urljoin, urlparse

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "agents"))
from nss_pipeline.sources import Fetcher  # noqa: E402

OUT = ROOT / "agents" / "output" / "careers_discovery.json"
LINK_TEXT = re.compile(r"\b(careers?|jobs?|join (us|our team)|work (with|for) us|kerjaya)\b", re.I)
ATS = [
    ("workday", re.compile(r"https?://([a-z0-9-]+)\.(wd\d+)\.myworkdayjobs\.com/(?:[a-z]{2}-[A-Z]{2}/)?([A-Za-z0-9_-]+)")),
    ("greenhouse", re.compile(r"https?://(?:boards|job-boards)(?:\.eu)?\.greenhouse\.io/(?:embed/job_board\?for=)?([A-Za-z0-9_-]+)")),
    ("lever", re.compile(r"https?://jobs\.lever\.co/([A-Za-z0-9_-]+)")),
    ("smartrecruiters", re.compile(r"https?://(?:jobs|careers)\.smartrecruiters\.com/([A-Za-z0-9_-]+)")),
    ("ashby", re.compile(r"https?://jobs\.ashbyhq\.com/([A-Za-z0-9_.-]+)")),
]


def find_ats(html: str) -> dict | None:
    for kind, rx in ATS:
        m = rx.search(html)
        if m:
            if kind == "workday":
                tenant, wd, site = m.groups()
                return {"type": kind, "tenant": tenant, "wd": wd, "site": site}
            return {"type": kind, "board": m.group(1)}
    return None


def careers_link(base: str, html: str) -> str | None:
    soup = BeautifulSoup(html, "html.parser")
    best = None
    for a in soup.find_all("a", href=True):
        text = " ".join(a.get_text(" ", strip=True).split())[:60]
        href = a["href"]
        if href.startswith(("mailto:", "tel:", "#", "javascript:")):
            continue
        if LINK_TEXT.search(text) or re.search(r"/(careers?|jobs)(/|$|\?)", href, re.I):
            url = urljoin(base, href)
            # Prefer an explicit careers link over e.g. a blog post mentioning jobs.
            if best is None or re.search(r"career", url, re.I):
                best = url
                if re.search(r"career", url, re.I):
                    break
    return best


def discover(fetcher: Fetcher, website: str) -> dict:
    out: dict = {"website_url": website}
    home = fetcher.get(website)
    if home is None:
        out["error"] = "homepage unreachable"
        return out
    ats = find_ats(home.text)
    link = careers_link(home.url, home.text)
    if link:
        out["careers_url"] = link
        page = fetcher.get(link)
        if page is not None:
            out["careers_url"] = page.url  # after redirects
            ats = ats or find_ats(page.text) or find_ats(page.url)
            if ats is None:
                inner = careers_link(page.url, page.text)
                if inner and inner != page.url and urlparse(inner).netloc != urlparse(page.url).netloc:
                    sub = fetcher.get(inner)
                    if sub is not None:
                        ats = find_ats(sub.text) or find_ats(sub.url)
    if ats:
        out["ats"] = ats
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="limit to websites containing this text")
    ap.add_argument("--out", type=Path, default=OUT)
    args = ap.parse_args()
    rows = json.loads((ROOT / "data" / "facilities.json").read_text())
    sites = sorted({r["website_url"].rstrip("/") for r in rows if r.get("website_url")})
    if args.only:
        sites = [s for s in sites if args.only in s]
    fetcher = Fetcher()
    results = []
    for i, site in enumerate(sites, 1):
        res = discover(fetcher, site)
        results.append(res)
        print(f"[{i}/{len(sites)}] {site} -> {res.get('careers_url', '-')} {res.get('ats', '')}", flush=True)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(results, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
