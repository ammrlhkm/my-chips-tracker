# agents/scripts/seed_news_companies_2026_11.py
"""2026-11-29: map companies that MIDA / InvestPenang news named but the map lacked.

Facts come only from each company's release (linked in the description source
comments below); coordinates are OSM Nominatim at building or industrial-park
level. Not mapped: MKS and congatec (releases say only "Penang"), Arm (no
Malaysian site named), Microsoft (data-centre locations undisclosed).

Edits data/facilities.json in place. Idempotent: existing slugs are left alone.
Run from repo root: python agents/scripts/seed_news_companies_2026_11.py
"""
import json
import uuid
from pathlib import Path

DATA = Path(__file__).resolve().parents[2] / "data" / "facilities.json"
PARK = " Map pin at industrial-park level."

SITES = [
    # mida.gov.my/media-release/spil-breaks-ground-on-new-rm6-billion-semiconductor-packaging-and-testing-facility/
    dict(slug="spil-malaysia-bandar-cassia", name="SPIL Malaysia P1 (Bandar Cassia)", parent_company="Siliconware Precision Industries Co., Ltd.",
         ownership_type="FOREIGN_MNC", segment="OSAT_ATP", address="Bandar Cassia Technology Park, Batu Kawan, Penang", state="Penang",
         industrial_zone="Bandar Cassia Technology Park", latitude=5.23523, longitude=100.42661,
         description="RM6 billion advanced packaging and test plant (wafer bumping, wafer-level and flip-chip packaging) on an 8-hectare site. Groundbreaking May 2024; nearly 3,000 jobs planned over 15 years (under construction)." + PARK,
         website_url="https://www.spil.com.tw", capabilities=["wafer-bumping", "wafer-level-packaging", "flip-chip-packaging", "final-test"]),
    # investpenang.gov.my/press-release-neural-semiconductor-opens-vlsi-design-centre-in-penang/
    dict(slug="neural-semiconductor-penang", name="Neural Semiconductor VLSI Design Centre", parent_company="Neural Semiconductor Inc.",
         ownership_type="FOREIGN_MNC", segment="IC_DESIGN", address="GBS@Mayang, Lengkok Mayang Pasir 1, Bayan Lepas, Penang", state="Penang",
         industrial_zone="GBS@Mayang", latitude=5.32642, longitude=100.28474,
         description="VLSI design centre covering the full ASIC/SoC design cycle (RTL, verification, physical design). Opened Oct 2026; subsidiary of US-based Neural Semiconductor Inc.",
         website_url="https://www.neural-semiconductor.com", year_established=2026, capabilities=["asic-design", "soc-design", "rtl-design", "physical-design", "design-verification"]),
    # investpenang.gov.my/press-release-estek-automation-unveils-rm20-million-...
    dict(slug="estek-automation-batu-kawan", name="ESTEK Automation Batu Kawan", parent_company="ESTEK Automation",
         ownership_type="LOCAL_SME_STARTUP", segment="ATE_EQUIPMENT", address="Batu Kawan Industrial Park, Penang", state="Penang",
         industrial_zone="Batu Kawan Industrial Park", latitude=5.2225, longitude=100.4402,
         description="Homegrown Malaysian automation company (est. 2015). RM20 million, 50,000 sq ft facility opened Oct 2026 for semiconductor equipment, AI vision inspection and contract manufacturing." + PARK,
         year_established=2026, capabilities=["semiconductor-automation", "ai-vision-inspection", "contract-manufacturing"]),
    # mida.gov.my/media-release/rigol-strengthens-global-presence-with-rm100-million-investment-...
    dict(slug="rigol-penang", name="RIGOL Technologies Penang", parent_company="RIGOL Technologies Co., Ltd.",
         ownership_type="FOREIGN_MNC", segment="ATE_EQUIPMENT", address="Plot 12 & 13, Hilir Sungai Keluang 3, Bayan Lepas Free Industrial Zone Phase 4, 11900 Bayan Lepas, Penang", state="Penang",
         industrial_zone="Bayan Lepas Free Industrial Zone", latitude=5.30492, longitude=100.29408,
         description="RIGOL's first manufacturing facility outside China: electronic test and measurement instruments, with R&D and service centres in phase 2. Over RM100 million invested.",
         website_url="https://int.rigol.com", year_established=2024, estimated_workforce=150, capabilities=["oscilloscopes", "test-measurement-instruments", "instrument-manufacturing"]),
    # mida.gov.my/media-release/denso-embarks-on-rm160-million-advanced-semiconductor-production-in-malaysia/
    dict(slug="denso-malaysia-bangi", name="DENSO Malaysia (Bangi)", parent_company="DENSO Corporation",
         ownership_type="FOREIGN_MNC", segment="OSAT_ATP", address="Jalan P1, Kawasan Perindustrian Bandar Baru Bangi, Seksyen 13, 43650 Bandar Baru Bangi, Selangor", state="Selangor",
         industrial_zone="Bandar Baru Bangi Industrial Area", latitude=2.94168, longitude=101.75521,
         description="Automotive semiconductor production (ASIC 'Exposed Package'), from a RM160 million expansion that began in 2021, alongside DENSO's thermal products.",
         website_url="https://www.denso.com/global", year_established=1980, capabilities=["automotive-asic-packaging", "exposed-package", "automotive-electronics"]),
    # mida.gov.my/media-release/ntt-strengthens-commitment-to-malaysia-with-the-launch-of-cyberjaya-6-cbj6-data-center/
    dict(slug="ntt-cyberjaya-data-center", name="NTT Cyberjaya Data Center Campus (CBJ6)", parent_company="NTT Ltd.",
         ownership_type="FOREIGN_MNC", segment="DATA_CENTER_AI", address="Persiaran APEC, Cyber 6, 63200 Cyberjaya, Selangor", state="Selangor",
         industrial_zone="Cyberjaya", latitude=2.92804, longitude=101.6586,
         description="NTT's Cyberjaya data-centre campus. CBJ6 (7 MW critical IT load, RM234 million) launched Oct 2023.",
         website_url="https://services.global.ntt", year_established=2023, capabilities=["colocation", "hyperscale-data-center"]),
    # mida.gov.my/media-release/bridge-data-centres-and-bytedance-celebrate-grand-opening-...-my06-in-johor-malaysia/
    dict(slug="bridge-data-centres-my06-sedenak", name="Bridge Data Centres MY06 (Sedenak)", parent_company="Bridge Data Centres",
         ownership_type="FOREIGN_MNC", segment="DATA_CENTER_AI", address="Sedenak Tech Park, Kulai, Johor", state="Johor",
         industrial_zone="Sedenak Tech Park", latitude=1.70009, longitude=103.41439,
         description="110 MW hyperscale data-centre campus on 38 acres, anchor tenant ByteDance. Phase 1 opened Oct 2022." + PARK,
         website_url="https://bridgedatacentres.com", year_established=2022, capabilities=["hyperscale-data-center", "colocation"]),
    # mida.gov.my/media-release/gds-holdings-breaks-ground-on-hyperscale-data-centre-campus-in-johor-malaysia/
    dict(slug="gds-nusajaya-tech-park", name="GDS Nusajaya Data Centre Campus", parent_company="GDS Holdings Ltd",
         ownership_type="FOREIGN_MNC", segment="DATA_CENTER_AI", address="Nusajaya Tech Park, Gelang Patah, Iskandar Puteri, Johor", state="Johor",
         industrial_zone="Nusajaya Tech Park", latitude=1.43085, longitude=103.59511,
         description="Hyperscale data-centre campus; groundbreaking Apr 2022, phase 1 targeted for 2024." + PARK,
         website_url="https://www.gds-services.com", capabilities=["hyperscale-data-center"]),
    # mida.gov.my/media-release/ytl-data-centers-and-sea-break-ground-with-the-rm1-5bil-first-phase-...
    dict(slug="ytl-green-data-center-park-kulai", name="YTL Green Data Center Park (Kulai)", parent_company="YTL Power International Berhad",
         ownership_type="LOCAL_MNC", segment="DATA_CENTER_AI", address="Ladang Kulai Young, Kulai, Johor", state="Johor",
         industrial_zone="YTL Green Data Center Park", latitude=1.61593, longitude=103.51808,
         description="500 MW, 275-acre renewable-powered data-centre park; RM1.5 billion first phase (Sea Data Center, up to 72 MW, anchor tenant Sea).",
         website_url="https://ytldatacenters.com", capabilities=["hyperscale-data-center", "renewable-powered", "ai-compute"]),
]


def row(site: dict) -> dict:
    lat, lng = site["latitude"], site["longitude"]
    country = site.get("country", "MY")
    if country == "SG":
        assert 103.6 <= lng <= 104.1 and 1.15 <= lat <= 1.48, site["slug"]
    else:
        assert 99.6 <= lng <= 119.3 and 0.8 <= lat <= 7.5, site["slug"]
    return {
        "id": str(uuid.uuid5(uuid.NAMESPACE_URL, f"my-chips-tracker:{site['slug']}")),
        "slug": site["slug"], "country": country, "name": site["name"], "parent_company": site["parent_company"],
        "ownership_type": site["ownership_type"], "segment": site["segment"], "address": site["address"],
        "state": site["state"], "industrial_zone": site["industrial_zone"], "description": site["description"],
        "website_url": site.get("website_url"),
        "google_maps_url": f"https://www.google.com/maps/search/?api=1&query={lat},{lng}",
        "year_established": site.get("year_established"), "estimated_workforce": site.get("estimated_workforce"),
        "capabilities": site["capabilities"], "is_nss_champion": False, "longitude": lng, "latitude": lat,
    }


def main() -> None:
    rows = json.loads(DATA.read_text())
    have = {r["slug"] for r in rows}
    added = [row(s) for s in SITES if s["slug"] not in have]
    if added:
        DATA.write_text(json.dumps(rows + added, indent=2, ensure_ascii=False) + "\n")
    print(f"added {len(added)}: {[r['slug'] for r in added]}")


if __name__ == "__main__":
    main()
