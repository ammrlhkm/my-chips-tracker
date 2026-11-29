"""News sources (configured in config/news-sources.json).

- ``mida``   (free): MIDA's first-party media-release listing.
- ``rss``    (free): publisher RSS feeds (InvestPenang, Malaysian business press,
                     EE Times Asia). Headline + short summary + link only.
- ``serper`` (optional, paid after the free quota): Serper.dev Google News search.

Google News RSS was removed: its feed terms restrict use to personal,
non-commercial feed readers, and its links are opaque redirects.
"""

from __future__ import annotations

import html
import json
import logging
import re
import time
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path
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
SUMMARY_CHARS = 400
SOURCES_FILE = Path(__file__).resolve().parents[2] / "config" / "news-sources.json"


def load_source_config() -> list[dict]:
    return json.loads(SOURCES_FILE.read_text())["sources"]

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
    """'12 Nov 2026' -> '12 November 2026' (Date.parse-able in the web app)."""
    try:
        return time.strftime("%d %B %Y", time.strptime(raw.strip(), "%d %b %Y")).lstrip("0")
    except ValueError:
        return raw.strip() or "Recent"


def fetch_mida_body(fetcher: Fetcher, url: str) -> str:
    res = fetcher.get(url)
    if res is None:
        return ""
    soup = BeautifulSoup(res.text, "html.parser")
    el = soup.select_one("div.financity-single-article-content") or soup.select_one("article")
    return el.get_text(" ", strip=True)[:BODY_CHARS] if el else ""


# --- RSS -------------------------------------------------------------------

_TAG = re.compile(r"<[^>]+>")
_ATOM = "{http://www.w3.org/2005/Atom}"


def _clean(text: str | None) -> str:
    return " ".join(html.unescape(_TAG.sub(" ", text or "")).split())


_BOILERPLATE = re.compile(r"\bThe post .{0,300}? appeared first on [^.]+\.?\s*$", re.S)
_TITLE_PREFIX = re.compile(r"^\s*\[(press release|media release|news)\]\s*", re.I)


def _clean_summary(text: str, title: str) -> str:
    text = _BOILERPLATE.sub("", text).strip()
    text = re.sub(r"^\d{1,2}\s+\w{3}\s+\w+\s+['‘’]?\d{2,4}\s*", "", text)  # leading "25 Wed November '26"
    return "" if text.lower().startswith(title.lower()[:40]) and len(text) < len(title) + 20 else text


def _rss_date(raw: str) -> str:
    try:
        return parsedate_to_datetime(raw).strftime("%d %B %Y").lstrip("0")
    except (TypeError, ValueError):
        return raw[:16] if raw else "Recent"


def _parse_feed(content: bytes) -> list[dict]:
    """RSS 2.0 / Atom via ElementTree; regex fallback for slightly malformed feeds."""
    try:
        root = ET.fromstring(content)
        out = []
        for it in root.iter("item"):
            out.append({"title": it.findtext("title"), "link": it.findtext("link"),
                        "summary": it.findtext("description"), "date": it.findtext("pubDate")})
        for it in root.iter(f"{_ATOM}entry"):
            link = it.find(f"{_ATOM}link")
            out.append({"title": it.findtext(f"{_ATOM}title"), "link": link.get("href") if link is not None else None,
                        "summary": it.findtext(f"{_ATOM}summary"), "date": it.findtext(f"{_ATOM}updated")})
        return out
    except ET.ParseError:
        text = content.decode("utf-8", "replace")
        field = lambda block, tag: (m.group(1) if (m := re.search(rf"<{tag}[^>]*>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</{tag}>", block, re.S)) else None)
        return [{"title": field(b, "title"), "link": field(b, "link"), "summary": field(b, "description"),
                 "date": field(b, "pubDate")} for b in re.findall(r"<item\b.*?</item>", text, re.S)]


def fetch_rss(fetcher: Fetcher, source: dict) -> list[NewsItem]:
    res = fetcher.get(source["url"])
    if res is None:
        return []
    items = []
    for e in _parse_feed(res.content):
        link, title = _clean(e.get("link")), _TITLE_PREFIX.sub("", _clean(e.get("title")))
        if not link.startswith("http") or not title:
            continue
        items.append(NewsItem(title=title, link=link, snippet=_clean_summary(_clean(e.get("summary")), title)[:SUMMARY_CHARS],
                              source=source["name"], date=_rss_date(e.get("date") or ""), nss_target="GENERAL"))
    log.info("RSS %s -> %d items", source["id"], len(items))
    return items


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
