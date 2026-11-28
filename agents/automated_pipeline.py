#!/usr/bin/env python3
"""NSS news ingestion pipeline.

Flow:
  1. Search news (Serper.dev across NSS_QUERY_MATRIX, Google News RSS fallback).
  2. Resolve each result to its canonical article URL; skip URLs already stored
     in `nss_news_updates`.
  3. Audit the article with Claude into a validated pydantic schema.
  4. Geocode the facility with OpenStreetMap Nominatim (Malaysia only).
  5. Insert NEW facilities via the `agent_upsert_facility` RPC (existing slugs
     are never overwritten by LLM output) and record the article in
     `nss_news_updates` (on_conflict=source_url).

Usage:
  python agents/automated_pipeline.py [--dry-run] [--limit N]

Environment (loaded from <repo>/.env.local when present):
  ANTHROPIC_API_KEY          required
  CLAUDE_MODEL               optional, default claude-haiku-5-5
  NEXT_PUBLIC_SUPABASE_URL   required unless --dry-run
  SUPABASE_SERVICE_ROLE_KEY  required unless --dry-run
  SERPER_API_KEY             optional (falls back to Google News RSS)
  NOMINATIM_USER_AGENT       optional, identifies this client to Nominatim
"""

from __future__ import annotations

import argparse
import json
import logging
import os
import re
import sys
import time
from pathlib import Path
from typing import Literal
from urllib.parse import urlparse

import anthropic
import feedparser
import requests
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from supabase import Client, create_client

REPO_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(REPO_ROOT / ".env.local")

log = logging.getLogger("nss_pipeline")

# --- CONFIGURATION ---------------------------------------------------------

DEFAULT_CLAUDE_MODEL = "claude-haiku-5-5"
CLAUDE_MAX_RETRIES = 4  # SDK retries 408/409/429/5xx/connection errors with backoff
DEFAULT_NOMINATIM_USER_AGENT = "my-chips-tracker-ingestion/2.0"
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
NOMINATIM_MIN_INTERVAL_S = 1.0  # Nominatim usage policy: max 1 request/second
SERPER_URL = "https://google.serper.dev/news"
HTTP_TIMEOUT_S = 10

# Malaysia bounding box (Peninsular + Sabah/Sarawak).
MY_LNG_MIN, MY_LNG_MAX = 99.6, 119.3
MY_LAT_MIN, MY_LAT_MAX = 0.8, 7.5

BROWSER_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

GENERIC_INDEX_SEGMENTS = {
    "mida-news", "media-release", "news", "articles", "press-release",
    "category", "index.html", "index.php",
}

NSS_QUERY_MATRIX: dict[str, list[str]] = {
    "INVESTMENT_RM500B": [
        "Malaysia wafer fab investment",
        "Kulim Hi-Tech Park chip expansion",
        "Bayan Lepas semiconductor investment",
    ],
    "LOCAL_CHAMPIONS_10": [
        "Malaysia IC design company",
        "Selangor IC Design Park Puchong",
        "Oppstar Technology Malaysia",
        "SkyeChip semiconductor",
    ],
    "GLOBAL_RD_HUB": [
        "Malaysia semiconductor R&D hub",
        "CREST semiconductor research",
        "MIMOS semiconductor development",
    ],
    "TALENT_60K_ENGINEERS": [
        "Malaysia semiconductor talent training",
        "Academy in Industry MIMOS chips",
        "Penang Skills Development Centre chips",
    ],
    "FISCAL_INCENTIVE_RM25B": [
        "Malaysia semiconductor fiscal incentives",
        "MITI semiconductor grant Malaysia",
        "MIDA semiconductor tax incentive",
    ],
}

# Static instructions: kept byte-identical across requests so the prefix can be
# served from the prompt cache.
AUDIT_SYSTEM_PROMPT = """\
You are an industrial auditor for Malaysia's National Semiconductor Strategy (NSS), \
managed by MITI and CREST. You receive one news headline and snippet at a time and \
extract the single Malaysian semiconductor facility or company site the article is \
primarily about.

## NSS framework

Three strategic phases:
1. Phase 1 (Building Foundations): modernising OSAT, advanced packaging, and \
trailing-edge / power chips.
2. Phase 2 (Moving to the Frontier): cutting-edge logic and memory chips, and \
integrating local fabless companies with global fabs.
3. Phase 3 (Innovating at the Frontier): world-class Malaysian design, equipment \
firms, and advanced manufacturing.

Five headline targets:
1. Investments: RM500 billion (domestic and foreign direct investment).
2. Company growth: 10 local champions (RM1B-RM4.7B revenue) and 100 related companies.
3. R&D: develop Malaysia as a global semiconductor R&D hub.
4. Talent: train and upskill 60,000 high-skilled engineers.
5. Fiscal: RM25 billion in targeted government incentives.

## Field guidance

- is_semiconductor: true only if the entity is directly part of the semiconductor \
value chain (design, fabrication, packaging/test, equipment, materials, R&D, or \
AI/data-centre infrastructure built around chips). General electronics retail, \
banks, or ministries themselves are not facilities.
- is_malaysian_location: true only if the facility's physical site is inside Malaysia.
- name: the official name of the Malaysian facility or company site, e.g. \
"Infineon Technologies Kulim Fab 3". Do not invent a name; if the article does not \
name a concrete entity, set is_semiconductor to false.
- parent_company: the parent group, or the company itself if it has no parent.
- ownership_type: LOCAL_MNC (Malaysian-headquartered multinational), \
LOCAL_SME_STARTUP (Malaysian SME or startup), FOREIGN_MNC (foreign-headquartered).
- segment: IC_DESIGN, WAFER_FAB, OSAT_ATP (assembly, packaging and test), \
ATE_EQUIPMENT (test and manufacturing equipment), MATERIALS_CHEMICALS, \
R_AND_D_ACADEMIA (research institutes, universities, training centres), \
DATA_CENTER_AI.
- address: the most specific street or industrial-park address you can support from \
the article or well-established public knowledge. Prefer a geocodable form such as \
"Kulim Hi-Tech Park, 09000 Kulim". Do not fabricate street numbers.
- state: a Malaysian state or federal territory (Penang, Kedah, Selangor, Johor, \
Melaka, Perak, Negeri Sembilan, Sarawak, Sabah, Kuala Lumpur, ...).
- industrial_zone: the industrial park or free industrial zone, or an empty string \
if unknown.
- capabilities: short lowercase kebab-case technical tags, e.g. "flip-chip", \
"200mm-sic", "asic-design".
- is_nss_champion: true only if the entity actively contributes to one of the five \
headline targets or three phases above, based on the article.
"""

Segment = Literal[
    "IC_DESIGN",
    "WAFER_FAB",
    "OSAT_ATP",
    "ATE_EQUIPMENT",
    "MATERIALS_CHEMICALS",
    "R_AND_D_ACADEMIA",
    "DATA_CENTER_AI",
]
Ownership = Literal["LOCAL_MNC", "LOCAL_SME_STARTUP", "FOREIGN_MNC"]


class SemiconductorEntityAudit(BaseModel):
    is_semiconductor: bool = Field(description="Entity is directly part of the semiconductor value chain.")
    is_malaysian_location: bool = Field(description="Facility's physical site is inside Malaysia.")
    name: str = Field(description="Official name of the facility/company site in Malaysia.")
    parent_company: str = Field(description="Parent entity or group name.")
    ownership_type: Ownership
    segment: Segment
    address: str = Field(description="Geocodable street or industrial-park address in Malaysia.")
    state: str = Field(description="Malaysian state or federal territory.")
    industrial_zone: str = Field(description="Industrial park / free industrial zone, or empty string.")
    capabilities: list[str] = Field(description="Technical capability tags.")
    is_nss_champion: bool = Field(description="Contributes to an NSS headline target or phase.")


class NewsItem(BaseModel):
    title: str
    link: str
    snippet: str
    source: str
    date: str
    nss_target: str


# --- HELPERS ---------------------------------------------------------------


def require_env(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        log.error("Missing required environment variable %s", name)
        sys.exit(2)
    return value


def slugify(name: str) -> str:
    return re.sub(r"[\W_]+", "-", name.lower()).strip("-")


def in_malaysia(lng: float, lat: float) -> bool:
    return MY_LNG_MIN <= lng <= MY_LNG_MAX and MY_LAT_MIN <= lat <= MY_LAT_MAX


def is_article_url(url: str) -> bool:
    """Reject root domains and generic category/index pages."""
    segments = [s for s in urlparse(url).path.strip("/").split("/") if s]
    if not segments:
        return False
    if len(segments) == 1 and segments[0].lower() in GENERIC_INDEX_SEGMENTS:
        return False
    return True


def resolve_canonical_url(raw_url: str) -> str | None:
    """Follow redirects and prefer <link rel=canonical> / og:url as the permalink."""
    if not raw_url or not raw_url.startswith("http"):
        return None

    final_url = raw_url
    try:
        res = requests.get(raw_url, headers=BROWSER_HEADERS, allow_redirects=True, timeout=HTTP_TIMEOUT_S)
        if res.status_code < 400:
            final_url = res.url
            soup = BeautifulSoup(res.text, "html.parser")
            canonical = soup.find("link", rel=lambda r: r and "canonical" in r)
            og = soup.find("meta", property=lambda p: p and p.lower() in ("og:url", "twitter:url"))
            href = (canonical.get("href") if canonical else None) or (og.get("content") if og else None)
            if href and href.strip().startswith("http"):
                final_url = href.strip()
    except requests.RequestException as exc:
        log.debug("Canonical resolution failed for %s: %s", raw_url[:80], exc)

    if not is_article_url(final_url):
        log.info("Discarded non-article URL: %s", final_url)
        return None
    return final_url


# --- STEP 1: NEWS SEARCH ---------------------------------------------------


def search_serper(api_key: str) -> list[NewsItem]:
    headers = {"X-API-KEY": api_key, "Content-Type": "application/json"}
    items: list[NewsItem] = []
    for nss_target, queries in NSS_QUERY_MATRIX.items():
        for query in queries:
            payload = {"q": query, "gl": "my", "hl": "en", "num": 30}
            try:
                res = requests.post(SERPER_URL, json=payload, headers=headers, timeout=HTTP_TIMEOUT_S)
                res.raise_for_status()
            except requests.RequestException as exc:
                log.warning("Serper query %r failed: %s", query, exc)
                continue
            articles = res.json().get("news", [])
            log.info("Serper [%s] %r -> %d results", nss_target, query, len(articles))
            for article in articles:
                if not article.get("link"):
                    continue
                items.append(
                    NewsItem(
                        title=article.get("title", ""),
                        link=article["link"],
                        snippet=article.get("snippet", ""),
                        source=article.get("source") or "Serper News API",
                        date=article.get("date") or "Recent",
                        nss_target=nss_target,
                    )
                )
    return items


def search_google_news_rss() -> list[NewsItem]:
    query = 'Malaysia AND (semiconductor OR "wafer fab" OR "IC design" OR "OSAT" OR "National Semiconductor Strategy")'
    rss_url = f"https://news.google.com/rss/search?q={requests.utils.quote(query)}&hl=en-MY&gl=MY&ceid=MY:en"
    feed = feedparser.parse(rss_url)
    items = [
        NewsItem(
            title=entry.title,
            link=entry.link,
            snippet=entry.title,
            source="Google News RSS",
            date=getattr(entry, "published", "Recent"),
            nss_target="GENERAL",
        )
        for entry in feed.entries[:20]
        if getattr(entry, "link", "")
    ]
    log.info("Google News RSS -> %d results", len(items))
    return items


def fetch_news(serper_key: str | None, known_urls: set[str], limit: int | None) -> list[NewsItem]:
    """Search, canonicalise, and drop URLs already stored. Stops at `limit` new items."""
    if serper_key:
        raw = search_serper(serper_key)
    else:
        log.warning("SERPER_API_KEY not set; falling back to Google News RSS.")
        raw = search_google_news_rss()

    seen: set[str] = set()
    fresh: list[NewsItem] = []
    skipped_known = 0
    for item in raw:
        if limit is not None and len(fresh) >= limit:
            break
        if item.link in known_urls:
            skipped_known += 1
            continue
        if item.link in seen:
            continue
        canonical = resolve_canonical_url(item.link)
        if not canonical or canonical in seen:
            continue
        seen.add(item.link)
        seen.add(canonical)
        if canonical in known_urls:
            skipped_known += 1
            continue
        fresh.append(item.model_copy(update={"link": canonical}))

    log.info("Collected %d new articles (%d already in nss_news_updates).", len(fresh), skipped_known)
    return fresh


# --- STEP 2: CLAUDE AUDIT --------------------------------------------------


def audit_article(client: anthropic.Anthropic, model: str, item: NewsItem) -> SemiconductorEntityAudit | None:
    """Return the audited entity, or None if irrelevant / refused / API failure."""
    user_content = f"Headline: {item.title}\nSnippet: {item.snippet or item.title}\nSource: {item.source}"
    try:
        response = client.messages.parse(
            model=model,
            max_tokens=4096,
            system=[{"type": "text", "text": AUDIT_SYSTEM_PROMPT, "cache_control": {"type": "ephemeral"}}],
            messages=[{"role": "user", "content": user_content}],
            output_config={"effort": "low"},
            output_format=SemiconductorEntityAudit,
        )
    except anthropic.AuthenticationError:
        raise
    except anthropic.BadRequestError as exc:
        log.error("Claude rejected request for %r: %s", item.title[:60], exc)
        return None
    except anthropic.APIStatusError as exc:
        log.error("Claude API error %s for %r (after retries): %s", exc.status_code, item.title[:60], exc)
        return None
    except anthropic.APIConnectionError as exc:
        log.error("Claude connection error for %r (after retries): %s", item.title[:60], exc)
        return None

    if response.stop_reason == "refusal":
        log.warning("Claude declined to audit %r", item.title[:60])
        return None
    if response.stop_reason == "max_tokens" or response.parsed_output is None:
        log.warning("No parsable audit for %r (stop_reason=%s)", item.title[:60], response.stop_reason)
        return None

    usage = response.usage
    log.debug(
        "Claude usage: in=%s cache_read=%s cache_write=%s out=%s",
        usage.input_tokens, usage.cache_read_input_tokens, usage.cache_creation_input_tokens, usage.output_tokens,
    )

    audit = response.parsed_output
    if not (audit.is_semiconductor and audit.is_malaysian_location):
        log.info("Not a Malaysian semiconductor facility; skipping.")
        return None
    return audit


# --- STEP 3: GEOCODING -----------------------------------------------------


class Geocoder:
    """Nominatim client restricted to Malaysia, throttled to 1 request/second."""

    def __init__(self, user_agent: str) -> None:
        self._session = requests.Session()
        self._session.headers["User-Agent"] = user_agent
        self._last_request = 0.0

    def _query(self, q: str) -> tuple[float, float] | None:
        wait = NOMINATIM_MIN_INTERVAL_S - (time.monotonic() - self._last_request)
        if wait > 0:
            time.sleep(wait)
        self._last_request = time.monotonic()
        params = {"q": q, "format": "json", "limit": 1, "countrycodes": "my"}
        try:
            res = self._session.get(NOMINATIM_URL, params=params, timeout=HTTP_TIMEOUT_S)
            res.raise_for_status()
            results = res.json()
        except (requests.RequestException, ValueError) as exc:
            log.warning("Nominatim request failed for %r: %s", q, exc)
            return None
        if not results:
            return None
        lng, lat = float(results[0]["lon"]), float(results[0]["lat"])
        if not in_malaysia(lng, lat):
            log.warning("Nominatim result for %r outside Malaysia bbox: (%s, %s)", q, lng, lat)
            return None
        return lng, lat

    def geocode(self, audit: SemiconductorEntityAudit) -> tuple[float, float] | None:
        """Try the full address first, then the industrial zone. Never returns a fake fallback."""
        candidates = [f"{audit.address}, {audit.state}, Malaysia"]
        if audit.industrial_zone:
            candidates.append(f"{audit.industrial_zone}, {audit.state}, Malaysia")
        for q in candidates:
            coords = self._query(q)
            if coords:
                return coords
        return None


# --- STEP 4: PERSISTENCE ---------------------------------------------------


def load_known_source_urls(db: Client) -> set[str]:
    urls: set[str] = set()
    page_size, start = 1000, 0
    while True:
        res = db.table("nss_news_updates").select("source_url").range(start, start + page_size - 1).execute()
        rows = res.data or []
        urls.update(r["source_url"] for r in rows if r.get("source_url"))
        if len(rows) < page_size:
            return urls
        start += page_size


def load_known_facility_slugs(db: Client) -> set[str]:
    slugs: set[str] = set()
    page_size, start = 1000, 0
    while True:
        res = db.table("semiconductor_facilities").select("slug").range(start, start + page_size - 1).execute()
        rows = res.data or []
        slugs.update(r["slug"] for r in rows if r.get("slug"))
        if len(rows) < page_size:
            return slugs
        start += page_size


def build_facility_payload(audit: SemiconductorEntityAudit, item: NewsItem, lng: float, lat: float) -> dict:
    return {
        "p_name": audit.name,
        "p_slug": slugify(audit.name),
        "p_parent_company": audit.parent_company or None,
        "p_ownership_type": audit.ownership_type,
        "p_segment": audit.segment,
        "p_address": audit.address,
        "p_state": audit.state,
        "p_industrial_zone": audit.industrial_zone or None,
        "p_longitude": lng,
        "p_latitude": lat,
        "p_description": f"Extracted via NSS Pipeline [{item.nss_target}]: {item.title}",
        "p_website_url": None,  # the article URL lives in nss_news_updates, not as the company website
        "p_capabilities": audit.capabilities,
        "p_is_nss_champion": audit.is_nss_champion,
    }


def build_news_row(item: NewsItem, entity_name: str, facility_slug: str | None) -> dict:
    return {
        "nss_target": item.nss_target,
        "date": item.date,
        "title": item.title,
        "summary": item.snippet or item.title,
        "source_name": item.source,
        "source_url": item.link,
        "entity_linked": entity_name,
        "facility_slug": facility_slug,
    }


def upsert_facility(db: Client | None, payload: dict, dry_run: bool) -> bool:
    if dry_run or db is None:
        log.info("[dry-run] agent_upsert_facility %s", json.dumps(payload, ensure_ascii=False))
        return True
    try:
        db.rpc("agent_upsert_facility", payload).execute()
    except Exception as exc:  # supabase-py raises postgrest.APIError and httpx errors
        log.error("agent_upsert_facility failed for %s: %s", payload["p_slug"], exc)
        return False
    log.info("Upserted facility %s (%s)", payload["p_name"], payload["p_state"])
    return True


def upsert_news(db: Client | None, row: dict, dry_run: bool) -> bool:
    if dry_run or db is None:
        log.info("[dry-run] nss_news_updates %s", json.dumps(row, ensure_ascii=False))
        return True
    try:
        db.table("nss_news_updates").upsert(row, on_conflict="source_url").execute()
    except Exception as exc:
        log.error("nss_news_updates upsert failed for %s: %s", row["source_url"], exc)
        return False
    return True


# --- ORCHESTRATION ---------------------------------------------------------


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="NSS news -> Claude audit -> Supabase ingestion pipeline.")
    parser.add_argument("--dry-run", action="store_true", help="Do not write to the database; print payloads.")
    parser.add_argument("--limit", type=int, default=None, metavar="N", help="Audit at most N new articles.")
    parser.add_argument("--verbose", "-v", action="store_true", help="Debug logging (includes token usage).")
    args = parser.parse_args(argv)
    if args.limit is not None and args.limit < 1:
        parser.error("--limit must be >= 1")
    return args


def connect_supabase(dry_run: bool) -> Client | None:
    url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if url and key:
        return create_client(url, key)
    if dry_run:
        log.warning("Supabase credentials missing; dry run will not de-duplicate against existing news.")
        return None
    log.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required (or use --dry-run).")
    sys.exit(2)


def run_pipeline(args: argparse.Namespace) -> int:
    require_env("ANTHROPIC_API_KEY")
    model = os.environ.get("CLAUDE_MODEL") or DEFAULT_CLAUDE_MODEL
    claude = anthropic.Anthropic(max_retries=CLAUDE_MAX_RETRIES)
    db = connect_supabase(args.dry_run)
    geocoder = Geocoder(os.environ.get("NOMINATIM_USER_AGENT") or DEFAULT_NOMINATIM_USER_AGENT)

    log.info("Starting NSS pipeline (model=%s, dry_run=%s, limit=%s)", model, args.dry_run, args.limit)
    known_urls = load_known_source_urls(db) if db else set()
    known_slugs = load_known_facility_slugs(db) if db else set()
    log.info("Loaded %d existing news URLs and %d facility slugs.", len(known_urls), len(known_slugs))

    articles = fetch_news(os.environ.get("SERPER_API_KEY"), known_urls, args.limit)

    stats = {"audited": 0, "relevant": 0, "facilities": 0, "geocode_failed": 0, "news": 0, "db_errors": 0}
    for idx, item in enumerate(articles, 1):
        log.info("[%d/%d] %s", idx, len(articles), item.title[:90])
        stats["audited"] += 1
        audit = audit_article(claude, model, item)
        if audit is None:
            continue
        stats["relevant"] += 1

        facility_slug: str | None = None
        slug = slugify(audit.name)
        if slug in known_slugs:
            # Never overwrite curated rows with LLM output; just link the article.
            log.info("Facility %s already exists; linking article without updating it.", slug)
            if upsert_news(db, build_news_row(item, audit.name, slug), args.dry_run):
                stats["news"] += 1
            else:
                stats["db_errors"] += 1
            continue

        coords = geocoder.geocode(audit)
        if coords is None:
            stats["geocode_failed"] += 1
            log.warning("Could not geocode %s (%s, %s); facility not upserted.", audit.name, audit.address, audit.state)
        else:
            payload = build_facility_payload(audit, item, *coords)
            if upsert_facility(db, payload, args.dry_run):
                stats["facilities"] += 1
                facility_slug = payload["p_slug"]
                known_slugs.add(facility_slug)
            else:
                stats["db_errors"] += 1

        if upsert_news(db, build_news_row(item, audit.name, facility_slug), args.dry_run):
            stats["news"] += 1
        else:
            stats["db_errors"] += 1

    log.info("Pipeline complete: %s", ", ".join(f"{k}={v}" for k, v in stats.items()))
    return 1 if stats["db_errors"] else 0


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    logging.basicConfig(
        level=logging.DEBUG if args.verbose else logging.INFO,
        format="%(asctime)s %(levelname)-7s %(message)s",
        datefmt="%H:%M:%S",
    )
    # Keep third-party HTTP debug noise out of -v output.
    for noisy in ("httpx", "httpcore", "urllib3", "anthropic", "hpack"):
        logging.getLogger(noisy).setLevel(logging.WARNING)
    try:
        return run_pipeline(args)
    except anthropic.AuthenticationError as exc:
        log.error("Anthropic authentication failed; check ANTHROPIC_API_KEY: %s", exc)
        return 2


if __name__ == "__main__":
    sys.exit(main())
