"""Rule-based (no-LLM, free) matching.

- ``Gazetteer`` links article text to facilities already in the database by
  matching company/facility names and aliases.
- ``is_semiconductor_related`` is a keyword relevance filter.
- ``classify_nss_target`` assigns one of the five NSS headline targets by keywords.

Used directly by the ``rules`` provider, and by every provider to link LLM
output to existing rows (so "Intel Malaysia" does not become a duplicate of
the curated "intel-penang-bayan-lepas").
"""

from __future__ import annotations

import re
from dataclasses import dataclass

_NON_ALNUM = re.compile(r"[^a-z0-9&]+")

# Stripped from names before matching.
CORPORATE_NOISE = {
    "sdn", "bhd", "berhad", "inc", "ltd", "limited", "corporation", "corp", "co", "plc",
    "ag", "se", "nv", "gmbh", "llc", "holdings", "group", "m", "malaysia", "msia",
    "the", "company", "pte",
}

# Single words too generic to identify a company on their own.
GENERIC_WORDS = {
    "advanced", "asia", "pacific", "global", "national", "international", "united",
    "smart", "micro", "semiconductor", "semiconductors", "technology", "technologies",
    "tech", "electronics", "electronic", "systems", "solutions", "industries",
    "industrial", "engineering", "manufacturing", "design", "precision", "penang",
    "kulim", "kedah", "selangor", "johor", "sarawak", "melaka", "perak", "kuala",
    "lumpur", "batu", "kawan", "bayan", "lepas", "park", "centre", "center", "hub",
    "research", "institute", "university", "academy", "new", "first", "silicon",
    "power", "data", "digital", "circuit", "circuits", "chip", "chips", "test",
    "testing", "materials", "chemical", "chemicals", "equipment", "automation",
}

SEMICONDUCTOR_PATTERN = re.compile(
    r"\b(semiconductors?|wafers?|chips?|chipmakers?|integrated circuits?|ic design|fabless|foundr(y|ies)|"
    r"fabs?|osat|assembly and test|advanced packaging|packaging and test|substrates?|silicon|sic|gan|"
    r"photonics|mems|ate|test equipment|cleanroom|e&e|electrical and electronics?|data cent(re|er)s?|"
    r"ai accelerators?|gpu|hbm|chiplets?|nss|national semiconductor strategy)\b",
    re.IGNORECASE,
)

NSS_TARGET_KEYWORDS: dict[str, re.Pattern[str]] = {
    "TALENT_60K_ENGINEERS": re.compile(
        r"\b(talent|engineers?|training|trained|skills?|upskill\w*|graduat\w+|apprentice\w*|"
        r"students?|universit\w+|education|workforce|scholarships?|academy)\b", re.I),
    "GLOBAL_RD_HUB": re.compile(
        r"\b(r&d|research|innovation|centre of excellence|center of excellence|laborator\w+|labs?|"
        r"prototyp\w+|ip core|co-?development)\b", re.I),
    "LOCAL_CHAMPIONS_10": re.compile(
        r"\b(local (companies|champions?|vendors?|firms?|smes?)|homegrown|home-grown|malaysian companies|"
        r"vendor development|smes?|start-?ups?|ic design park|fabless)\b", re.I),
    "FISCAL_INCENTIVE_RM25B": re.compile(
        r"\b(incentives?|grants?|tax|allowances?|fiscal|matching fund|subsid\w+|budget \d{4})\b", re.I),
    "INVESTMENT_RM500B": re.compile(
        r"\b(invest\w*|rm\s?[\d.,]+\s?(billion|million|bil|mil)|us\$\s?[\d.,]+|facility|plant|expan\w+|"
        r"groundbreak\w*|breaks ground|new site|capacity)\b", re.I),
}


def normalize(text: str) -> str:
    return " ".join(_NON_ALNUM.sub(" ", text.lower()).split())


def strip_noise(name: str) -> str:
    return " ".join(t for t in normalize(name).split() if t not in CORPORATE_NOISE)


def is_semiconductor_related(text: str) -> bool:
    return bool(SEMICONDUCTOR_PATTERN.search(text))


def classify_nss_target(title: str, body: str = "") -> str:
    """Highest keyword score wins; the title counts 3x. Defaults to investment."""
    best, best_score = "INVESTMENT_RM500B", 0
    for target, pattern in NSS_TARGET_KEYWORDS.items():
        score = 3 * len(pattern.findall(title)) + len(pattern.findall(body))
        if score > best_score:
            best, best_score = target, score
    return best


@dataclass(frozen=True)
class Facility:
    slug: str
    name: str
    parent_company: str
    state: str
    industrial_zone: str


@dataclass(frozen=True)
class Match:
    entity_name: str
    facility_slug: str | None  # None when the company matched but the site is ambiguous


class Gazetteer:
    def __init__(self, facilities: list[Facility]) -> None:
        self.facilities = facilities
        self._aliases: dict[str, set[int]] = {}
        for idx, f in enumerate(facilities):
            for alias in self._aliases_for(f):
                self._aliases.setdefault(alias, set()).add(idx)

    @staticmethod
    def _aliases_for(f: Facility) -> set[str]:
        aliases: set[str] = set()
        for raw in (f.name, f.parent_company):
            if not raw:
                continue
            full = strip_noise(raw)
            if len(full) >= 4 and full not in GENERIC_WORDS:
                aliases.add(full)
            words = full.split()
            # Distinctive leading word ("infineon", "intel", "pentamaster").
            if words and len(words[0]) >= 4 and words[0] not in GENERIC_WORDS:
                aliases.add(words[0])
            # Upper-case acronyms in the original ("AMD", "NXP", "ASE").
            for token in re.findall(r"\b[A-Z][A-Z0-9&]{2,5}\b", raw):
                t = token.lower()
                if t not in CORPORATE_NOISE and t not in GENERIC_WORDS:
                    aliases.add(t)
        return aliases

    def match(self, text: str) -> Match | None:
        """Best facility for free text, preferring the longest alias and a mentioned location."""
        haystack = f" {normalize(text)} "
        hits = [(alias, ids) for alias, ids in self._aliases.items() if f" {alias} " in haystack]
        if not hits:
            return None
        alias, ids = max(hits, key=lambda h: (len(h[0]), -len(h[1])))
        candidates = [self.facilities[i] for i in ids]
        if len(candidates) > 1:
            located = [
                f for f in candidates
                if (f.industrial_zone and f" {normalize(f.industrial_zone)} " in haystack)
                or (f.state and f" {normalize(f.state)} " in haystack)
            ]
            if len(located) >= 1:
                candidates = located
        if len(candidates) == 1:
            return Match(candidates[0].name, candidates[0].slug)
        parent = candidates[0].parent_company or candidates[0].name
        return Match(parent, None)
