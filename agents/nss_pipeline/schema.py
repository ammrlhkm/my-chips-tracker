"""Shared audit schema and LLM instructions (used by every LLM provider)."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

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


NSS_TARGETS = (
    "INVESTMENT_RM500B",
    "LOCAL_CHAMPIONS_10",
    "GLOBAL_RD_HUB",
    "TALENT_60K_ENGINEERS",
    "FISCAL_INCENTIVE_RM25B",
)


class NewsItem(BaseModel):
    title: str
    link: str
    snippet: str  # short summary or the article body excerpt
    source: str
    date: str
    nss_target: str  # one of NSS_TARGETS, or "GENERAL" until classified
