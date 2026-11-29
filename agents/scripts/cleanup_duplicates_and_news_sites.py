# agents/scripts/cleanup_duplicates_and_news_sites.py
"""2026-11-29 data clean-up.

1. Merge 8 duplicate facility pairs (same company, same site, same founding
   year/website): keep the more specific slug, union capabilities, OR the NSS
   flag, keep the longer description, then delete the duplicate.
2. Add 7 facilities announced in MIDA media releases that the curated NSS
   feed already references, at industrial-park precision (OSM Nominatim).

Idempotent. Works against Supabase (service-role key) or the replay fake.
Run from repo root: python agents/scripts/cleanup_duplicates_and_news_sites.py
"""
from pathlib import Path

from dotenv import load_dotenv
import os
from supabase import create_client

load_dotenv(Path(__file__).resolve().parents[2] / ".env.local")
supabase = create_client(os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "http://local"),
                         os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "local"))

# duplicate slug -> canonical slug
MERGES = {
    "aemulus-corporation": "aemulus-corporation-berhad",
    "fuji-electric-semiconductor": "fuji-electric-semiconductor-malaysia",
    "ams-osram-opto-semiconductors": "ams-osram-kulim",
    "intel-design-ipdc": "intel-penang-design-center",
    "intel-technology-penang": "intel-penang-assembly-test",
    "stmicroelectronics-muar-site": "stmicroelectronics-muar",
    "texas-instruments-ampang": "texas-instruments-kuala-lumpur",
    "dominant-opto-technologies": "dominant-opto-melaka",
}

PARK_NOTE = " Map pin at industrial-park level."
NEW_SITES = [
    dict(p_name="Chipbond Technology Penang", p_slug="chipbond-technology-penang", p_parent_company="Chipbond Technology Corporation",
         p_ownership_type="FOREIGN_MNC", p_segment="OSAT_ATP", p_address="Valdor Industrial Park, Batu Kawan, 14100 Penang",
         p_state="Penang", p_industrial_zone="Valdor Industrial Park", p_longitude=100.4926628, p_latitude=5.2398798,
         p_description="Chipbond's first facility outside Taiwan: semiconductor bumping, packaging and testing services (announced Feb 2026)." + PARK_NOTE,
         p_website_url="https://www.chipbond.com.tw", p_capabilities=["gold-bumping", "wafer-level-packaging", "display-driver-ic-test"], p_is_nss_champion=True),
    dict(p_name="JHT Semiconductor Batu Kawan", p_slug="jht-semiconductor-penang", p_parent_company="JHT Semiconductor",
         p_ownership_type="FOREIGN_MNC", p_segment="ATE_EQUIPMENT", p_address="Batu Kawan Industrial Park, 14110 Penang",
         p_state="Penang", p_industrial_zone="Batu Kawan Industrial Park", p_longitude=100.43907, p_latitude=5.221659,
         p_description="Manufacturing facility opened Feb 2025 for semiconductor equipment assembly." + PARK_NOTE,
         p_capabilities=["equipment-assembly", "precision-manufacturing"], p_is_nss_champion=False),
    dict(p_name="AIXTRON Penang", p_slug="aixtron-penang", p_parent_company="AIXTRON SE",
         p_ownership_type="FOREIGN_MNC", p_segment="ATE_EQUIPMENT", p_address="Bandar Cassia Technology Park, Batu Kawan, 14110 Penang",
         p_state="Penang", p_industrial_zone="Bandar Cassia Technology Park", p_longitude=100.4395848, p_latitude=5.2441034,
         p_description="Greenfield plant for MOCVD/deposition equipment agreed with MIDA in May 2026 (planned)." + PARK_NOTE,
         p_website_url="https://www.aixtron.com", p_capabilities=["mocvd-systems", "deposition-equipment", "sic-gan-epitaxy-tools"], p_is_nss_champion=True),
    dict(p_name="Ferrotec Kulim", p_slug="ferrotec-kulim", p_parent_company="Ferrotec Holdings Corporation",
         p_ownership_type="FOREIGN_MNC", p_segment="MATERIALS_CHEMICALS", p_address="Kulim Hi-Tech Park Phase 3, 09000 Kulim, Kedah",
         p_state="Kedah", p_industrial_zone="Kulim Hi-Tech Park", p_longitude=100.5708797, p_latitude=5.4312676,
         p_description="Materials and precision components plant for semiconductor equipment; groundbreaking Aug 2022." + PARK_NOTE,
         p_website_url="https://www.ferrotec-global.com", p_capabilities=["quartz-ceramics", "equipment-parts-cleaning", "silicon-parts"], p_is_nss_champion=False),
    dict(p_name="Sustio (SIMMTECH) Batu Kawan", p_slug="sustio-simmtech-batu-kawan", p_parent_company="SIMMTECH",
         p_ownership_type="FOREIGN_MNC", p_segment="MATERIALS_CHEMICALS", p_address="Batu Kawan Industrial Park, 14110 Penang",
         p_state="Penang", p_industrial_zone="Batu Kawan Industrial Park", p_longitude=100.4304555, p_latitude=5.2625962,
         p_description="HDI PCB and substrate manufacturer; second facility (RM326M phase 2) opened Apr 2025." + PARK_NOTE,
         p_capabilities=["hdi-pcb", "memory-module-substrates"], p_is_nss_champion=False),
    dict(p_name="Syntiant Penang Campus", p_slug="syntiant-penang", p_parent_company="Syntiant Corp.",
         p_ownership_type="FOREIGN_MNC", p_segment="OSAT_ATP", p_address="Perai Industrial Estate, Seberang Perai, Penang",
         p_state="Penang", p_industrial_zone="Perai Industrial Estate", p_longitude=100.38895, p_latitude=5.363815,
         p_description="Manufacturing and R&D campus for low-power edge-AI and MEMS devices opened Jan 2026 (~220,000 sq ft)." + PARK_NOTE,
         p_website_url="https://www.syntiant.com", p_capabilities=["mems-microphones", "edge-ai-chips", "sensor-assembly"], p_is_nss_champion=False),
    dict(p_name="ROHM-Wako Electronics Kelantan", p_slug="rohm-wako-kelantan", p_parent_company="ROHM Co., Ltd.",
         p_ownership_type="FOREIGN_MNC", p_segment="OSAT_ATP", p_address="Pengkalan Chepa Industrial Area, Kota Bharu, Kelantan",
         p_state="Kelantan", p_industrial_zone="Pengkalan Chepa Industrial Area", p_longitude=102.29993, p_latitude=6.151456,
         p_description="Discrete and power semiconductor components plant; RM910M capacity expansion announced Mar 2022." + PARK_NOTE,
         p_website_url="https://www.rohm.com", p_capabilities=["diodes", "power-transistors", "discrete-assembly"], p_is_nss_champion=False),
]


def rows_by_slug() -> dict:
    return {r["slug"]: r for r in (supabase.table("semiconductor_facilities").select("*").execute().data or [])}


def merge_payload(keep: dict, dup: dict) -> dict:
    lng, lat = keep["location"]["coordinates"] if isinstance(keep.get("location"), dict) else (keep["longitude"], keep["latitude"])
    caps = list(dict.fromkeys((keep.get("capabilities") or []) + (dup.get("capabilities") or [])))
    desc = max([keep.get("description") or "", dup.get("description") or ""], key=len) or None
    return dict(
        p_name=keep["name"], p_slug=keep["slug"], p_parent_company=keep.get("parent_company") or dup.get("parent_company"),
        p_ownership_type=keep["ownership_type"], p_segment=keep["segment"], p_address=keep["address"], p_state=keep["state"],
        p_industrial_zone=keep.get("industrial_zone") or dup.get("industrial_zone"), p_longitude=lng, p_latitude=lat,
        p_description=desc, p_website_url=keep.get("website_url") or dup.get("website_url"),
        p_year_established=keep.get("year_established") or dup.get("year_established"),
        p_estimated_workforce=keep.get("estimated_workforce") or dup.get("estimated_workforce"),
        p_capabilities=caps, p_is_nss_champion=bool(keep.get("is_nss_champion") or dup.get("is_nss_champion")),
    )


def main() -> None:
    rows = rows_by_slug()
    for dup_slug, keep_slug in MERGES.items():
        if dup_slug not in rows or keep_slug not in rows:
            continue  # already merged
        supabase.rpc("agent_upsert_facility", merge_payload(rows[keep_slug], rows[dup_slug])).execute()
        supabase.table("semiconductor_facilities").delete().eq("slug", dup_slug).execute()
        print(f"merged {dup_slug} -> {keep_slug}")
    for site in NEW_SITES:
        if site["p_slug"] not in rows:
            supabase.rpc("agent_upsert_facility", site).execute()
            print(f"added {site['p_slug']}")


if __name__ == "__main__":
    main()
