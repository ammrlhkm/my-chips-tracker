# agents/scripts/seed_directory_companies_2026_11.py
"""2026-11-29: MSIA charter members missing from the map, placed from each company's
OWN locations page (URL per entry). Coordinates: OSM Nominatim. Skipped: Advanced
Energy, NI, Penguin Solutions (no Malaysian address on their sites), GlobalFoundries
(Penang site is a business-services office), Besi (already mapped).

Idempotent; edits data/facilities.json. Run from repo root.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from seed_news_companies_2026_11 import DATA, PARK, row  # noqa: E402

SITES = [
    # https://www.lamresearch.com/company/locations/ + /careers/global-opportunities/manufacturing-malaysia/
    dict(slug="lam-research-batu-kawan", name="Lam Research Malaysia (Batu Kawan)", parent_company="Lam Research Corporation",
         ownership_type="FOREIGN_MNC", segment="ATE_EQUIPMENT", address="PMT 789, Persiaran Cassia Selatan 1, Batu Kawan Industrial Park, 14110 Penang",
         state="Penang", industrial_zone="Batu Kawan Industrial Park", latitude=5.23025, longitude=100.45154,
         description="Wafer-fabrication equipment manufacturing plant opened Aug 2021; Lam's largest manufacturing site. Lam also has offices in Bayan Lepas and Kulim.",
         website_url="https://www.lamresearch.com", year_established=2021, capabilities=["wafer-fab-equipment", "etch-deposition-systems", "precision-manufacturing"]),
    # https://www.indium.com/corporate/facilities/
    dict(slug="indium-corporation-batu-kawan", name="Indium Corporation Penang (Batu Kawan)", parent_company="Indium Corporation",
         ownership_type="FOREIGN_MNC", segment="MATERIALS_CHEMICALS", address="PMT 795, Jalan Cassia Selatan 3/11, Batu Kawan Industrial Park, 14110 Penang",
         state="Penang", industrial_zone="Batu Kawan Industrial Park", latitude=5.22667, longitude=100.44613,
         description="Manufacturing site of Indium Corporation, a supplier of solders, fluxes and thermal materials for electronics and semiconductor assembly." + PARK,
         website_url="https://www.indium.com", capabilities=["solder-materials", "fluxes", "thermal-interface-materials"]),
    # https://www.celestica.com/about-us/locations
    dict(slug="celestica-johor-senai", name="Celestica Johor (Senai)", parent_company="Celestica Inc.",
         ownership_type="FOREIGN_MNC", segment="ATE_EQUIPMENT", address="Lot 01, Airport Logistics Park, Senai International Airport, 81250 Johor",
         state="Johor", industrial_zone="Senai Airport Logistics Park", latitude=1.63168, longitude=103.66475,
         description="Electronics manufacturing services site whose markets include semiconductor equipment, enterprise and industrial. Celestica also runs sites in Tampoi, Senai and Kulim.",
         website_url="https://www.celestica.com", capabilities=["electronics-manufacturing-services", "semiconductor-equipment-assembly"]),
    # https://www.plexus.com/about/locations/
    dict(slug="plexus-penang", name="Plexus Penang (Bayan Lepas)", parent_company="Plexus Corp.",
         ownership_type="FOREIGN_MNC", segment="ATE_EQUIPMENT", address="Plot 40, Hilir Sungai Keluang 4, Bayan Lepas Free Industrial Zone Phase IV, 11900 Penang",
         state="Penang", industrial_zone="Bayan Lepas Free Industrial Zone", latitude=5.30511, longitude=100.2964,
         description="Product design centre and manufacturing (Islandview) of Plexus, an electronics design and manufacturing services company; it runs five sites in Bayan Lepas.",
         website_url="https://www.plexus.com", capabilities=["product-design", "electronics-manufacturing-services"]),
    # https://www.tel.com/about/locations/tmy.html
    dict(slug="tokyo-electron-malaysia-penang", name="Tokyo Electron Malaysia (Penang)", parent_company="Tokyo Electron Limited",
         ownership_type="FOREIGN_MNC", segment="ATE_EQUIPMENT", address="Unit 1-1-5 to 1-1-10, Queens Waterfront Q1, Jalan Bayan Indah, 11900 Bayan Lepas, Penang",
         state="Penang", industrial_zone="Bayan Lepas", latitude=5.33432, longitude=100.30975,
         description="Service and sales support for Tokyo Electron's wafer-fab equipment, with satellite offices in Kulim and Kuching.",
         website_url="https://www.tel.com", capabilities=["fab-equipment-service", "field-support"]),
]


def main() -> None:
    rows = json.loads(DATA.read_text())
    have = {r["slug"] for r in rows}
    added = [row(s) for s in SITES if s["slug"] not in have]
    if added:
        DATA.write_text(json.dumps(rows + added, indent=2, ensure_ascii=False) + "\n")
    print(f"added {len(added)}: {[r['slug'] for r in added]}")


if __name__ == "__main__":
    main()
