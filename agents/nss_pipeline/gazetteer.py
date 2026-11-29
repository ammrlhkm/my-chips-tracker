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
    # place names that prefix company names but also appear in unrelated news
    "hong", "kong", "singapore", "taiwan", "japan", "china", "korea", "shanghai", "shenzhen", "suzhou",
    "american", "america", "europe", "european", "german", "dutch", "swiss", "texas", "ipoh", "kuching",
}

# Deliberately avoids ambiguous short tokens ("ate", "sic", "gan" = a common
# surname) and finance idioms ("blue-chip").
SEMICONDUCTOR_PATTERN = re.compile(
    r"\b(semiconductors?|wafers?|(?<!blue[- ])(?<!blue )chips?|chipmakers?|integrated circuits?|ic design|fabless|"
    r"foundr(y|ies)|fabs?|osat|assembly and test|advanced packaging|packaging and test|"
    r"ic substrates?|silicon carbide|gallium nitride|photonics|mems|test equipment|cleanroom|"
    r"e&e|electrical and electronics?|data cent(re|er)s?|ai accelerators?|gpus?|hbm|chiplets?|vlsi|"
    r"national semiconductor strategy)\b",
    re.IGNORECASE,
)

MALAYSIA_PATTERN = re.compile(
    r"\b(malaysia\w*|penang|pulau pinang|kulim|kedah|selangor|johor|melaka|malacca|perak|ipoh|sarawak|kuching|"
    r"sabah|kelantan|negeri sembilan|seremban|kuala lumpur|cyberjaya|batu kawan|bayan lepas|mida|miti|crest|nimp)\b",
    re.IGNORECASE,
)


def mentions_malaysia(text: str) -> bool:
    return bool(MALAYSIA_PATTERN.search(text))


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


_CASED_TERMS = re.compile(r"\b(SiC|GaN|IC|ASIC|SoC|DRAM|NAND)\b")  # case-sensitive on purpose


def is_semiconductor_related(text: str) -> bool:
    return bool(SEMICONDUCTOR_PATTERN.search(text) or _CASED_TERMS.search(text))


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
    estimated_workforce: int = 0  # picks the flagship site when news names only the company


@dataclass(frozen=True)
class Match:
    entity_name: str
    facility_slug: str | None  # None when the alias is shared by different companies


# Organisation acronyms that are agencies/regions, not facilities.
NON_FACILITY_ACRONYMS = {"sea", "asia", "mdec", "mida", "miti", "crest", "nss", "r&d", "usa", "uk", "eu", "ai",
                         "fiz", "ftz", "khtp", "pfcc", "sez", "ipo", "ceo", "rm", "us"}


class Gazetteer:
    """Alias kinds: multi-word phrases match case-insensitively; a single leading
    word must appear capitalised in the text ("Quest", not "discount quest");
    acronyms must appear in capitals ("SEA", not "Sea Lion")."""

    def __init__(self, facilities: list[Facility]) -> None:
        self.facilities = facilities
        self._aliases: dict[str, set[int]] = {}
        self._kind: dict[str, str] = {}
        for idx, f in enumerate(facilities):
            for alias, kind in self._aliases_for(f):
                self._aliases.setdefault(alias, set()).add(idx)
                # The strictest kind wins if two facilities produce the same alias differently.
                order = {"phrase": 0, "word": 1, "acronym": 2}
                if order[kind] > order.get(self._kind.get(alias, "phrase"), 0) or alias not in self._kind:
                    self._kind[alias] = kind

    @staticmethod
    def _aliases_for(f: Facility) -> set[tuple[str, str]]:
        aliases: set[tuple[str, str]] = set()
        for raw in (f.name, f.parent_company):
            if not raw:
                continue
            full = strip_noise(raw)
            words = full.split()
            if len(words) >= 2 and len(full) >= 6 and not set(words) <= NON_FACILITY_ACRONYMS | GENERIC_WORDS:
                aliases.add((full, "phrase"))
            if words and len(words[0]) >= 4 and words[0] not in GENERIC_WORDS and words[0] not in NON_FACILITY_ACRONYMS:
                aliases.add((words[0], "word"))
            for token in re.findall(r"\b[A-Z][A-Z0-9&]{2,5}\b", raw):
                t = token.lower()
                if t not in CORPORATE_NOISE and t not in GENERIC_WORDS and t not in NON_FACILITY_ACRONYMS:
                    aliases.add((t, "acronym"))
        return aliases

    def _present(self, alias: str, haystack: str, original: str) -> bool:
        if f" {alias} " not in haystack:
            return False
        kind = self._kind[alias]
        if kind == "phrase":
            return True
        pattern = re.escape(alias).replace(r"\ ", r"[\s\-]+")
        for m in re.finditer(rf"(?<![A-Za-z0-9]){pattern}(?![A-Za-z0-9])", original, re.IGNORECASE):
            word = m.group(0)
            if kind == "acronym" and word.isupper():
                return True
            if kind == "word" and word[:1].isupper():
                return True
        return False

    def match_article(self, title: str, body: str = "") -> Match | None:
        """The company in the headline is the subject; the body often names partners
        or customers, so it is only consulted when the title matches nothing.
        Location hints for multi-site companies come from title + body."""
        in_title = self._best(title, f"{title} {body}", flagship=True)
        if in_title is not None:
            return in_title
        # Body-only mentions are often partners or examples: link only if the site is clear.
        return self._best(f"{title} {body}", f"{title} {body}", flagship=False)

    def match(self, text: str) -> Match | None:
        """Best facility for free text, preferring the longest alias and a mentioned location."""
        return self._best(text, text, flagship=False)

    def _best(self, text: str, context: str, flagship: bool) -> Match | None:
        haystack = f" {normalize(text)} "
        hits = [(alias, ids) for alias, ids in self._aliases.items() if self._present(alias, haystack, text)]
        if not hits:
            return None
        alias, ids = max(hits, key=lambda h: (len(h[0]), -len(h[1])))
        candidates = [self.facilities[i] for i in ids]
        haystack = f" {normalize(context)} "
        if len(candidates) > 1:
            located = [
                f for f in candidates
                if (f.industrial_zone and f" {normalize(f.industrial_zone)} " in haystack)
                or (f.state and f" {normalize(f.state)} " in haystack)
            ]
            if located:
                candidates = located
        if len(candidates) > 1:
            candidates = self._by_site_words(candidates, haystack)
        if len(candidates) == 1:
            return Match(candidates[0].name, candidates[0].slug)
        companies = {normalize(f.parent_company or f.name).split()[0] for f in candidates if (f.parent_company or f.name).strip()}
        # Only guess the flagship when the headline names the company itself: the alias must
        # be in every site's own name (not just the parent: "Hong Leong" Bank ≠ Carsem), and
        # all sites must belong to one company.
        names_company = all(f" {alias} " in f" {strip_noise(f.name)} " for f in candidates)
        if not flagship or len(companies) > 1 or not names_company:
            return Match(candidates[0].parent_company or candidates[0].name, None)
        # Company-level news ("Intel Malaysia expands…"): show it on the flagship site,
        # i.e. the largest workforce (ties → alphabetical slug, so runs are stable).
        flagship = min(candidates, key=lambda f: (-f.estimated_workforce, f.slug))
        return Match(flagship.parent_company or flagship.name, flagship.slug)

    @staticmethod
    def _by_site_words(candidates: list[Facility], haystack: str) -> list[Facility]:
        """Narrow multi-site candidates by words that only appear in one site's name
        (e.g. "SiC" → Infineon Kulim Fab 3, "Batu Kawan" → Micron Batu Kawan)."""
        def words(f: Facility) -> set[str]:
            company = set(normalize(f.parent_company).split())
            return {w for w in normalize(f"{f.name} {f.industrial_zone}").split()
                    if len(w) >= 3 and w not in company and w not in CORPORATE_NOISE}
        per = {f.slug: words(f) for f in candidates}
        shared = set.intersection(*per.values()) if per else set()
        scores = {f.slug: sum(1 for w in per[f.slug] - shared if f" {w} " in haystack) for f in candidates}
        best = max(scores.values())
        if best == 0:
            return candidates
        return [f for f in candidates if scores[f.slug] == best]
