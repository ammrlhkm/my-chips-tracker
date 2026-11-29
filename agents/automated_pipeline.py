#!/usr/bin/env python3
"""NSS news ingestion pipeline. Runs free by default (no paid API keys).

Flow:
  1. Collect news: publisher RSS feeds + MIDA media releases (free, see
     config/news-sources.json) and optionally Serper.dev.
     Skip URLs already in `nss_news_updates` or previously rejected (local cache).
  2. Relevance + linking: keyword filter and a gazetteer of existing facilities
     (no LLM), plus NSS-target keyword classification.
  3. Optional LLM audit (AUDIT_PROVIDER): `ollama` (free, local GPU) or `claude`
     (paid). `auto` uses Ollama if running, else Claude if a key exists, else rules.
  4. New facilities proposed by an LLM are written to a review file by default
     (`--new-facilities review`); with `insert` they are geocoded (Nominatim,
     Malaysia only, no fallback pin) and upserted. Existing rows are never overwritten.
  5. Upsert the article into `nss_news_updates` (on_conflict=source_url).

Usage:
  python agents/automated_pipeline.py --dry-run --limit 10 -v
  python agents/automated_pipeline.py --provider ollama --new-facilities review

Environment (from <repo>/.env.local when present):
  DATA_BACKEND     local | supabase (default: local unless Supabase credentials are set)
  NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY   only for the supabase backend
  AUDIT_PROVIDER   auto | rules | ollama | claude   (default auto)
  NEWS_SOURCES     comma list of ids in config/news-sources.json, rss, serper  (default rss,mida)
  OLLAMA_HOST, OLLAMA_MODEL                          (default localhost, qwen2.5:7b)
  ANTHROPIC_API_KEY, CLAUDE_MODEL                    only for provider claude
  SERPER_API_KEY                                     only for source serper
  NOMINATIM_USER_AGENT                               identifies this client to Nominatim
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

import requests
from dotenv import load_dotenv

from nss_pipeline.auditors import PROVIDERS, select_auditor
from nss_pipeline.gazetteer import (Facility, Gazetteer, Match, classify_nss_target, is_semiconductor_related,
                                   mentions_malaysia)
from nss_pipeline.schema import NewsItem, SemiconductorEntityAudit
from nss_pipeline.sources import (Fetcher, canonical_url, fetch_mida_body, fetch_rss, list_mida_releases,
                                  load_source_config, search_serper)

REPO_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(REPO_ROOT / ".env.local")

DATA_DIR = REPO_ROOT / "data"
CACHE_FILE = REPO_ROOT / "agents" / ".cache" / "seen_urls.json"
CANDIDATES_FILE = REPO_ROOT / "agents" / "output" / "new_facility_candidates.json"
STATUS_FILE = DATA_DIR / "agent_status.json"
DEFAULT_LIMIT = 30
DEFAULT_NOMINATIM_USER_AGENT = "my-chips-tracker-ingestion/2.0"
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
MY_LNG_MIN, MY_LNG_MAX = 99.6, 119.3
MY_LAT_MIN, MY_LAT_MAX = 0.8, 7.5
FALLBACK_ENTITY = "Malaysian semiconductor ecosystem"


SEGMENT_CODES = {"IC_DESIGN", "WAFER_FAB", "OSAT_ATP", "ATE_EQUIPMENT", "MATERIALS_CHEMICALS", "R_AND_D_ACADEMIA", "DATA_CENTER_AI"}


def clean_capabilities(caps: list[str]) -> list[str]:
    """Kebab-case, lowercase, deduped tags; segment codes dropped (the segment is its own field)."""
    out: list[str] = []
    for c in caps:
        if c.strip().upper() in SEGMENT_CODES:
            continue
        tag = re.sub(r"-+", "-", re.sub(r"[\s_]+", "-", c.strip().lower())).strip("-")
        if tag and tag not in out:
            out.append(tag)
    return out

log = logging.getLogger("nss_pipeline")

try:
    from supabase import Client, create_client
except ImportError:  # pragma: no cover
    Client = object  # type: ignore[misc,assignment]
    create_client = None  # type: ignore[assignment]


# --- HELPERS ---------------------------------------------------------------


def summarize_text(text: str, title: str, limit: int = 320) -> str:
    """Short display summary: drop a repeated headline, cut at a sentence boundary."""
    text = " ".join(text.split())
    if text.lower().startswith(title.lower()):
        text = text[len(title):].lstrip(" .:-–")
    if len(text) <= limit:
        return text
    cut = text[:limit]
    end = max(cut.rfind(". "), cut.rfind("! "), cut.rfind("? "))
    return (cut[: end + 1] if end > limit * 0.5 else cut.rsplit(" ", 1)[0] + "…").strip()


def relink_local_news(store: "LocalStore", gaz: Gazetteer) -> int:
    """Re-run facility matching on stored news (after rule or facility changes)."""
    from nss_pipeline.sources import _TITLE_PREFIX, _clean_summary  # same cleaners as ingestion

    changed = 0
    for row in store._news:
        title = _TITLE_PREFIX.sub("", row.get("title", ""))
        summary = summarize_text(_clean_summary(row.get("summary") or "", title), title)
        if (title, summary) != (row.get("title"), row.get("summary")):
            row["title"], row["summary"] = title, summary
            changed += 1
        m = gaz.match_article(row.get("title", ""), row.get("summary", ""))
        slug, entity = (m.facility_slug, m.entity_name) if m else (None, row.get("entity_linked") or FALLBACK_ENTITY)
        if row.get("facility_slug") != slug or (m and row.get("entity_linked") != entity):
            row["facility_slug"], row["entity_linked"] = slug, entity
            changed += 1
    if changed and not store.dry_run:
        store._write("nss_news.json", store._news)
    return changed


def slugify(name: str) -> str:
    return re.sub(r"[\W_]+", "-", name.lower()).strip("-")


class SeenCache:
    """URLs judged irrelevant, so later runs don't re-fetch / re-audit them."""

    def __init__(self, path: Path) -> None:
        self.path = path
        try:
            self.urls: set[str] = set(json.loads(path.read_text()))
        except (FileNotFoundError, ValueError):
            self.urls = set()

    def add(self, url: str) -> None:
        self.urls.add(url)

    def save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(sorted(self.urls), indent=0))


class Geocoder:
    """Nominatim client restricted to Malaysia, throttled to 1 request/second."""

    def __init__(self, user_agent: str) -> None:
        self._session = requests.Session()
        self._session.headers["User-Agent"] = user_agent
        self._last = 0.0

    def _query(self, q: str) -> tuple[float, float] | None:
        wait = 1.0 - (time.monotonic() - self._last)
        if wait > 0:
            time.sleep(wait)
        self._last = time.monotonic()
        try:
            res = self._session.get(
                NOMINATIM_URL, params={"q": q, "format": "json", "limit": 1, "countrycodes": "my"}, timeout=10
            )
            res.raise_for_status()
            results = res.json()
        except (requests.RequestException, ValueError) as exc:
            log.warning("Nominatim request failed for %r: %s", q, exc)
            return None
        if not results:
            return None
        lng, lat = float(results[0]["lon"]), float(results[0]["lat"])
        if not (MY_LNG_MIN <= lng <= MY_LNG_MAX and MY_LAT_MIN <= lat <= MY_LAT_MAX):
            return None
        return lng, lat

    def geocode(self, audit: SemiconductorEntityAudit) -> tuple[float, float] | None:
        queries = [f"{audit.address}, {audit.state}, Malaysia"]
        if audit.industrial_zone:
            queries.append(f"{audit.industrial_zone}, {audit.state}, Malaysia")
        for q in queries:
            if coords := self._query(q):
                return coords
        return None


# --- DATABASE --------------------------------------------------------------


class Store:
    def __init__(self, db: Client | None, dry_run: bool) -> None:
        self.db = db
        self.dry_run = dry_run or db is None
        self.errors = 0

    def _paged(self, table: str, columns: str) -> list[dict]:
        if self.db is None:
            return []
        rows: list[dict] = []
        start, size = 0, 1000
        while True:
            page = self.db.table(table).select(columns).range(start, start + size - 1).execute().data or []
            rows.extend(page)
            if len(page) < size:
                return rows
            start += size

    def known_urls(self) -> set[str]:
        return {r["source_url"] for r in self._paged("nss_news_updates", "source_url") if r.get("source_url")}

    def facilities(self) -> list[Facility]:
        return [
            Facility(r["slug"], r.get("name") or "", r.get("parent_company") or "", r.get("state") or "",
                     r.get("industrial_zone") or "", int(r.get("estimated_workforce") or 0))
            for r in self._paged("semiconductor_facilities",
                                 "slug,name,parent_company,state,industrial_zone,estimated_workforce")
            if r.get("slug")
        ]

    def upsert_news(self, row: dict) -> bool:
        if self.dry_run:
            log.info("[dry-run] nss_news_updates %s", json.dumps(row, ensure_ascii=False))
            return True
        try:
            self.db.table("nss_news_updates").upsert(row, on_conflict="source_url").execute()
            return True
        except Exception as exc:  # postgrest.APIError / httpx errors
            self.errors += 1
            log.error("nss_news_updates upsert failed for %s: %s", row["source_url"], exc)
            return False

    def upsert_facility(self, payload: dict) -> bool:
        if self.dry_run:
            log.info("[dry-run] agent_upsert_facility %s", json.dumps(payload, ensure_ascii=False))
            return True
        try:
            self.db.rpc("agent_upsert_facility", payload).execute()
            return True
        except Exception as exc:
            self.errors += 1
            log.error("agent_upsert_facility failed for %s: %s", payload["p_slug"], exc)
            return False


class LocalStore:
    """JSON-file backend (data/facilities.json, data/nss_news.json): free, no database.

    The web app reads the same files when DATA_BACKEND=local. Writes are atomic
    (temp file + rename) so the site never reads a half-written file.
    """

    def __init__(self, data_dir: Path, dry_run: bool) -> None:
        self.dir = data_dir
        self.dry_run = dry_run
        self.errors = 0
        self._facilities = self._read("facilities.json")
        self._news = self._read("nss_news.json")

    def _read(self, name: str) -> list[dict]:
        try:
            data = json.loads((self.dir / name).read_text())
            return data if isinstance(data, list) else []
        except FileNotFoundError:
            return []

    def _write(self, name: str, rows: list[dict]) -> None:
        self.dir.mkdir(parents=True, exist_ok=True)
        tmp = self.dir / f".{name}.tmp"
        tmp.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n")
        tmp.replace(self.dir / name)

    def known_urls(self) -> set[str]:
        return {r["source_url"] for r in self._news if r.get("source_url")}

    def facilities(self) -> list[Facility]:
        return [
            Facility(r["slug"], r.get("name") or "", r.get("parent_company") or "", r.get("state") or "",
                     r.get("industrial_zone") or "", int(r.get("estimated_workforce") or 0))
            for r in self._facilities if r.get("slug")
        ]

    def upsert_news(self, row: dict) -> bool:
        if self.dry_run:
            log.info("[dry-run] nss_news.json %s", json.dumps(row, ensure_ascii=False))
            return True
        row = {"id": row["source_url"], "created_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), **row}
        self._news = [r for r in self._news if r.get("source_url") != row["source_url"]] + [row]
        self._write("nss_news.json", self._news)
        return True

    def upsert_facility(self, payload: dict) -> bool:
        if self.dry_run:
            log.info("[dry-run] facilities.json %s", json.dumps(payload, ensure_ascii=False))
            return True
        if any(r.get("slug") == payload["p_slug"] for r in self._facilities):
            return True  # never overwrite existing rows
        row = {k[2:]: v for k, v in payload.items()}  # strip "p_" prefix
        row["id"] = row["slug"]
        row["google_maps_url"] = f"https://www.google.com/maps/search/?api=1&query={row['latitude']},{row['longitude']}"
        self._facilities.append(row)
        self._write("facilities.json", self._facilities)
        return True


def make_store(dry_run: bool) -> Store | LocalStore:
    backend = os.environ.get("DATA_BACKEND")
    has_supabase = bool(os.environ.get("NEXT_PUBLIC_SUPABASE_URL") and os.environ.get("SUPABASE_SERVICE_ROLE_KEY"))
    if backend == "local" or (backend is None and not has_supabase):
        log.info("Data backend: local JSON files in %s", DATA_DIR)
        return LocalStore(DATA_DIR, dry_run)
    log.info("Data backend: Supabase")
    return Store(connect(dry_run), dry_run)


def connect(dry_run: bool) -> Client | None:
    url, key = os.environ.get("NEXT_PUBLIC_SUPABASE_URL"), os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if url and key and create_client is not None:
        return create_client(url, key)
    if dry_run:
        log.warning("Supabase not configured; dry run won't de-duplicate or link to existing facilities.")
        return None
    raise SystemExit("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required (or use --dry-run).")


# --- COLLECTION ------------------------------------------------------------


def collect(sources: list[str], fetcher: Fetcher, gaz: Gazetteer, skip: set[str], seen: SeenCache,
            limit: int) -> tuple[list[NewsItem], dict[str, int]]:
    """Gather new candidate articles. `sources` holds source ids from config/news-sources.json,
    "rss" (= every RSS source) and/or "serper". Returns items plus per-source counts."""
    config = load_source_config()
    wanted = [c for c in config if c["id"] in sources or (c["kind"] == "rss" and "rss" in sources)]
    items: list[NewsItem] = []
    per_source: dict[str, int] = {}

    def relevant_title(item: NewsItem, official: bool) -> bool:
        text = f"{item.title} {item.snippet}"
        if official:
            return bool(gaz.match(text)) or is_semiconductor_related(text)
        # Press/global feeds: must be about Malaysia, and about chips or a mapped company.
        return mentions_malaysia(text) and (bool(gaz.match(text)) or is_semiconductor_related(text))

    # RSS first: newest news from many outlets; MIDA backfills older official releases.
    for src in sorted(wanted, key=lambda c: c["kind"] != "rss"):
        found = 0
        raw = list_mida_releases(fetcher) if src["kind"] == "mida" else fetch_rss(fetcher, src)
        for item in raw:
            if len(items) >= limit:
                break
            if item.link in skip:
                continue
            if not relevant_title(item, src.get("official", False)):
                seen.add(item.link)
                continue
            skip.add(item.link)
            if src["kind"] == "mida":
                item = item.model_copy(update={"snippet": fetch_mida_body(fetcher, item.link)})
            items.append(item)
            found += 1
        per_source[src["id"]] = found

    if "serper" in sources:
        key = os.environ.get("SERPER_API_KEY")
        if not key:
            log.warning("Sources include serper but SERPER_API_KEY is not set; skipping Serper.")
        else:
            found = 0
            for item in search_serper(fetcher, key):
                if len(items) >= limit:
                    break
                if item.link in skip:
                    continue
                link = canonical_url(fetcher, item.link)
                if not link or link in skip:
                    continue
                skip.add(link)
                items.append(item.model_copy(update={"link": link}))
                found += 1
            per_source["serper"] = found

    log.info("Collected %d new candidate articles: %s", len(items), per_source)
    return items, per_source


# --- ORCHESTRATION ---------------------------------------------------------


def facility_payload(audit: SemiconductorEntityAudit, item: NewsItem, lng: float, lat: float) -> dict:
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
        "p_description": f"Extracted via NSS pipeline [{item.nss_target}]: {item.title}",
        "p_website_url": None,  # the article URL belongs in nss_news_updates, not as the company website
        "p_capabilities": clean_capabilities(audit.capabilities),
        "p_is_nss_champion": audit.is_nss_champion,
    }


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(description="NSS news ingestion pipeline (free by default).")
    p.add_argument("--dry-run", action="store_true", help="No database or cache writes; print payloads.")
    p.add_argument("--limit", type=int, default=DEFAULT_LIMIT, metavar="N", help=f"Max new articles (default {DEFAULT_LIMIT}).")
    p.add_argument("--provider", choices=PROVIDERS, default=os.environ.get("AUDIT_PROVIDER") or "auto")
    p.add_argument("--sources", default=os.environ.get("NEWS_SOURCES") or "rss,mida",
                   help="Comma list of source ids from config/news-sources.json, 'rss' (all feeds), 'serper'")
    p.add_argument("--new-facilities", choices=("review", "insert", "skip"), default="review",
                   help="What to do with LLM-proposed facilities not yet in the DB (default: review file).")
    p.add_argument("--relink", action="store_true", help="Only re-match stored news to facilities (local backend), then exit.")
    p.add_argument("--verbose", "-v", action="store_true")
    args = p.parse_args(argv)
    if args.limit < 1:
        p.error("--limit must be >= 1")
    args.sources = [s.strip() for s in args.sources.split(",") if s.strip()]
    return args


def run(args: argparse.Namespace) -> int:
    auditor = select_auditor(args.provider)
    store = make_store(args.dry_run)
    fetcher = Fetcher()
    geocoder = Geocoder(os.environ.get("NOMINATIM_USER_AGENT") or DEFAULT_NOMINATIM_USER_AGENT)
    seen = SeenCache(CACHE_FILE)

    try:
        facilities, known = store.facilities(), store.known_urls()
    except Exception as exc:
        if not args.dry_run:
            raise
        log.warning("Could not read Supabase (%s); dry run continues without existing data.", str(exc)[:120])
        facilities, known = [], set()
    gaz = Gazetteer(facilities)
    if args.relink:
        if not isinstance(store, LocalStore):
            raise SystemExit("--relink is only supported for the local backend.")
        log.info("Relinked %d news rows.", relink_local_news(store, gaz))
        return 0
    skip = known | seen.urls
    log.info("Provider=%s sources=%s; %d facilities in gazetteer, %d URLs to skip.",
             auditor.name if auditor else "rules", ",".join(args.sources), len(gaz.facilities), len(skip))

    candidates: list[dict] = []
    stats = dict.fromkeys(("articles", "irrelevant", "linked", "unlinked", "new_proposed", "new_inserted", "news"), 0)

    articles, per_source = collect(args.sources, fetcher, gaz, skip, seen, args.limit)
    for idx, item in enumerate(articles, 1):
        stats["articles"] += 1
        text = f"{item.title}\n{item.snippet}"
        if item.nss_target == "GENERAL":
            item = item.model_copy(update={"nss_target": classify_nss_target(item.title, item.snippet)})
        log.info("[%d] (%s) %s", idx, item.nss_target, item.title[:90])

        match: Match | None = gaz.match_article(item.title, item.snippet)
        if not (match or is_semiconductor_related(text)):
            stats["irrelevant"] += 1
            seen.add(item.link)
            continue

        entity, slug = (match.entity_name, match.facility_slug) if match else (FALLBACK_ENTITY, None)

        if auditor is not None:
            audit = auditor.audit(item)
            if audit is None and match is None:
                stats["irrelevant"] += 1
                seen.add(item.link)
                continue
            if audit is not None:
                existing = gaz.match(f"{audit.name} {audit.parent_company}")
                if existing:
                    entity, slug = existing.entity_name, existing.facility_slug
                else:
                    entity, slug = audit.name, None
                    stats["new_proposed"] += 1
                    if args.new_facilities == "review":
                        candidates.append({"source_url": item.link, "title": item.title, **audit.model_dump()})
                    elif args.new_facilities == "insert":
                        coords = geocoder.geocode(audit)
                        if coords is None:
                            log.warning("Could not geocode %s (%s); not inserted.", audit.name, audit.address)
                        elif store.upsert_facility(facility_payload(audit, item, *coords)):
                            slug = slugify(audit.name)
                            stats["new_inserted"] += 1

        stats["linked" if slug else "unlinked"] += 1
        row = {
            "nss_target": item.nss_target,
            "date": item.date,
            "title": item.title,
            "summary": summarize_text(item.snippet or item.title, item.title),
            "source_name": item.source,
            "source_url": item.link,
            "entity_linked": entity,
            "facility_slug": slug,
        }
        if store.upsert_news(row):
            stats["news"] += 1

    if candidates:
        CANDIDATES_FILE.parent.mkdir(parents=True, exist_ok=True)
        CANDIDATES_FILE.write_text(json.dumps(candidates, indent=2, ensure_ascii=False))
        log.info("Wrote %d new-facility candidates for review: %s", len(candidates), CANDIDATES_FILE)
    if not args.dry_run:
        seen.save()
        if isinstance(store, LocalStore):
            STATUS_FILE.write_text(json.dumps({
                "last_run": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "provider": auditor.name if auditor else "rules",
                "new_by_source": per_source,
                **stats,
            }, indent=2) + "\n")

    log.info("Done: %s, db_errors=%d", ", ".join(f"{k}={v}" for k, v in stats.items()), store.errors)
    return 1 if store.errors else 0


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    logging.basicConfig(level=logging.DEBUG if args.verbose else logging.INFO,
                        format="%(asctime)s %(levelname)-7s %(message)s", datefmt="%H:%M:%S")
    for noisy in ("httpx", "httpcore", "urllib3", "anthropic", "hpack"):
        logging.getLogger(noisy).setLevel(logging.WARNING)
    return run(args)


if __name__ == "__main__":
    sys.exit(main())
