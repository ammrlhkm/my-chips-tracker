"""News sources.

- ``mida``   (default, free): MIDA's first-party media-release listing. These URLs
                               (``/media-release/``) are exactly what the web app shows.
- ``serper`` (optional, paid after the free quota): Serper.dev Google News search.

Google News RSS was removed: its feed terms restrict use to personal,
non-commercial feed readers, and its links are opaque redirects.
"""

from __future__ import annotations

import logging
import re
import time
from urllib.parse import urlparse

import requests
from bs4 import BeautifulSoup

from .schema import NewsItem

log = logging.getLogger("nss_pipeline")

HTTP_TIMEOUT_S = 15
POLITE_DELAY_S = 1.0  # between page fetches on the same site
MIDA_LISTING_URL = "https://www.mida.gov.my/media-release/"
SERPER_URL = "https://google.serper.dev/news"
BODY_CHARS = 3000  # excerpt passed to matchers / LLMs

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

# Queries per NSS target, used by the Serper source only.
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


class Fetcher:
    """Shared HTTP session with a per-host politeness delay."""

    def __init__(self) -> None:
        self.session = requests.Session()
        self.session.headers.update(BROWSER_HEADERS)
        self._last: dict[str, float] = {}

    def get(self, url: str) -> requests.Response | None:
        host = urlparse(url).netloc
        wait = POLITE_DELAY_S - (time.monotonic() - self._last.get(host, 0.0))
        if wait > 0:
            time.sleep(wait)
        self._last[host] = time.monotonic()
        try:
            res = self.session.get(url, timeout=HTTP_TIMEOUT_S, allow_redirects=True)
            res.raise_for_status()
            return res
        except requests.RequestException as exc:
            log.warning("GET %s failed: %s", url[:100], exc)
            return None


def is_article_url(url: str) -> bool:
    """Reject root domains and generic category/index pages."""
    segments = [s for s in urlparse(url).path.strip("/").split("/") if s]
    if not segments:
        return False
    return not (len(segments) == 1 and segments[0].lower() in GENERIC_INDEX_SEGMENTS)


def canonical_url(fetcher: Fetcher, raw_url: str) -> str | None:
    """Follow redirects and prefer <link rel=canonical> / og:url as the permalink."""
    if not raw_url.startswith("http"):
        return None
    final_url = raw_url
    res = fetcher.get(raw_url)
    if res is not None:
        final_url = res.url
        soup = BeautifulSoup(res.text, "html.parser")
        canonical = soup.find("link", rel=lambda r: r and "canonical" in r)
        og = soup.find("meta", property=lambda p: p and p.lower() in ("og:url", "twitter:url"))
        href = (canonical.get("href") if canonical else None) or (og.get("content") if og else None)
        if href and href.strip().startswith("http"):
            final_url = href.strip()
    return final_url if is_article_url(final_url) else None


# --- MIDA ------------------------------------------------------------------


def list_mida_releases(fetcher: Fetcher) -> list[NewsItem]:
    """All releases on MIDA's listing page, newest first (title + date only)."""
    res = fetcher.get(MIDA_LISTING_URL)
    if res is None:
        return []
    soup = BeautifulSoup(res.text, "html.parser")
    items: list[NewsItem] = []
    for block in soup.select("div.container.news"):
        link = block.find("a", href=re.compile(r"/media-release/[^/]+/?$"))
        texts = [p.get_text(" ", strip=True) for p in block.select("p")]
        if not link or len(texts) < 2:
            continue
        items.append(
            NewsItem(
                title=texts[1],
                link=link["href"],
                snippet="",
                source="MIDA Media Release",
                date=_mida_date(texts[0]),
                nss_target="GENERAL",
            )
        )
    log.info("MIDA listing -> %d releases", len(items))
    return items


def _mida_date(raw: str) -> str:
    """'12 Nov 2026' -> 'November 2026' (matches the curated feed's style, Date.parse-able)."""
    try:
        return time.strftime("%B %Y", time.strptime(raw.strip(), "%d %b %Y"))
    except ValueError:
        return raw.strip() or "Recent"


def fetch_mida_body(fetcher: Fetcher, url: str) -> str:
    res = fetcher.get(url)
    if res is None:
        return ""
    soup = BeautifulSoup(res.text, "html.parser")
    el = soup.select_one("div.financity-single-article-content") or soup.select_one("article")
    return el.get_text(" ", strip=True)[:BODY_CHARS] if el else ""


# --- SERPER ----------------------------------------------------------------


def search_serper(fetcher: Fetcher, api_key: str) -> list[NewsItem]:
    headers = {"X-API-KEY": api_key, "Content-Type": "application/json"}
    items: list[NewsItem] = []
    for nss_target, queries in NSS_QUERY_MATRIX.items():
        for query in queries:
            try:
                res = fetcher.session.post(
                    SERPER_URL, json={"q": query, "gl": "my", "hl": "en", "num": 30},
                    headers=headers, timeout=HTTP_TIMEOUT_S,
                )
                res.raise_for_status()
            except requests.RequestException as exc:
                log.warning("Serper query %r failed: %s", query, exc)
                continue
            articles = res.json().get("news", [])
            log.info("Serper [%s] %r -> %d results", nss_target, query, len(articles))
            items.extend(
                NewsItem(
                    title=a.get("title", ""),
                    link=a["link"],
                    snippet=a.get("snippet", ""),
                    source=a.get("source") or "Serper News API",
                    date=a.get("date") or "Recent",
                    nss_target=nss_target,
                )
                for a in articles
                if a.get("link")
            )
    return items
