# agents/scripts/seed_singapore_sites_2026_11.py
"""2026-11-29: Singapore semiconductor sites (shown in the map's "MY + SG" mode).

Facts come only from each company's own pages (URL per entry); pins from OSM
Nominatim (`countrycodes=sg`). `country: "SG"`, `state: "Singapore"`.
Ownership is relative to the site's country (Singapore-headquartered = local).
Not mapped (site blocked automated visits or listed no Singapore site): UMC,
SSMC, VSMC, STMicroelectronics, Applied Materials, KLA, Kulicke & Soffa,
Infineon, Broadcom, Equinix, Digital Realty; Soitec (no address published);
Lam Research (offices only).

Idempotent; edits data/facilities.json. Run from repo root.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from seed_news_companies_2026_11 import DATA, PARK, row  # noqa: E402

SG = dict(country="SG", state="Singapore")

SITES = [
    # https://gf.com/manufacturing/singapore/
    dict(SG, slug="globalfoundries-singapore-woodlands", name="GlobalFoundries Singapore (Woodlands)", parent_company="GlobalFoundries Inc.",
         ownership_type="FOREIGN_MNC", segment="WAFER_FAB", address="Woodlands Industrial Park D, Singapore", industrial_zone="Woodlands",
         latitude=1.43689, longitude=103.76465,
         description="High-mix, high-volume 300mm and 200mm wafer fabs (CMOS, power BCD, RF-SOI, SiGe, silicon photonics); formerly Chartered Semiconductor, part of GF since 2009. About 3,800 employees and 1.5 million wafers a year (300mm equivalent)." + PARK,
         website_url="https://gf.com", estimated_workforce=3800, capabilities=["300mm-fab", "200mm-fab", "rf-soi", "silicon-photonics", "bcd-power"]),
    # https://investors.micron.com/news-releases/news-release-details/micron-breaks-ground-advanced-wafer-fabrication-facility
    dict(SG, slug="micron-singapore-woodlands", name="Micron Singapore (Woodlands NAND complex)", parent_company="Micron Technology, Inc.",
         ownership_type="FOREIGN_MNC", segment="WAFER_FAB", address="1 North Coast Drive, Woodlands, Singapore", industrial_zone="Woodlands",
         latitude=1.45396, longitude=103.79254,
         description="Micron's NAND manufacturing complex. A new advanced NAND wafer fab broke ground in Jan 2026 (about US$24bn over 10 years, ~1,600 jobs, output from 2H 2028); an HBM advanced-packaging facility (~1,400 jobs) is in the same complex.",
         website_url="https://www.micron.com", capabilities=["nand-flash", "300mm-fab", "hbm-packaging"]),
    # https://www.siltronic.com/en/our-company/sites.html
    dict(SG, slug="siltronic-singapore-tampines", name="Siltronic Singapore (Tampines)", parent_company="Siltronic AG",
         ownership_type="FOREIGN_MNC", segment="MATERIALS_CHEMICALS", address="10–12 Tampines Industrial Avenue 5, Singapore 528820", industrial_zone="Tampines Industrial Park",
         latitude=1.37351, longitude=103.92592,
         description="Silicon wafer plants: 200mm wafers since 1997 and Siltronic's largest, most advanced 300mm wafer and ingot capacity (production since 2007; a second 300mm fab opened June 2024)." + PARK,
         website_url="https://www.siltronic.com", year_established=1997, capabilities=["300mm-wafers", "200mm-wafers", "silicon-ingots"]),
    # https://www.utacgroup.com/global-presence-excellence/
    dict(SG, slug="utac-singapore-ang-mo-kio", name="UTAC Singapore (Ang Mo Kio)", parent_company="UTAC Group",
         ownership_type="LOCAL_MNC", segment="OSAT_ATP", address="22 Ang Mo Kio Industrial Park 2, Singapore 569506", industrial_zone="Ang Mo Kio Industrial Park 2",
         latitude=1.37648, longitude=103.86395,
         description="UTAC's group headquarters and a manufacturing site for semiconductor assembly and test services.",
         website_url="https://www.utacgroup.com", capabilities=["assembly", "test", "osat"]),
    dict(SG, slug="utac-singapore-serangoon-north", name="UTAC Singapore (Serangoon North)", parent_company="UTAC Group",
         ownership_type="LOCAL_MNC", segment="OSAT_ATP", address="5 Serangoon North Avenue 5, Singapore 554916", industrial_zone="Serangoon North Industrial Estate",
         latitude=1.37398, longitude=103.86762,
         description="UTAC manufacturing site (semiconductor assembly and test).",
         website_url="https://www.utacgroup.com", capabilities=["assembly", "test", "osat"]),
    # https://www.jcetglobal.com/en/site/worldwide-locations
    dict(SG, slug="stats-chippac-singapore-yishun", name="STATS ChipPAC Singapore (Yishun)", parent_company="JCET Group",
         ownership_type="FOREIGN_MNC", segment="OSAT_ATP", address="5 Yishun Street 23, Singapore 768442", industrial_zone="Yishun",
         latitude=1.43991, longitude=103.84232,
         description="JCET's STATS ChipPAC Singapore sites (SCS at Yishun Street 23 and SCPM at Yishun Industrial Park A): semiconductor packaging and test.",
         website_url="https://www.jcetglobal.com", capabilities=["advanced-packaging", "test", "osat"]),
    # https://www.asmpt.com/en/company/contacts/ + /career/advanced-packaging-centre-singapore/
    dict(SG, slug="asmpt-singapore-yishun", name="ASMPT Singapore (Yishun)", parent_company="ASMPT Limited",
         ownership_type="FOREIGN_MNC", segment="ATE_EQUIPMENT", address="Tech-Park, 2 Yishun Avenue 7, Singapore 768924", industrial_zone="Yishun",
         latitude=1.44235, longitude=103.83979,
         description="ASMPT's Singapore company and its Advanced Packaging Centre, an innovation and competence centre for semiconductor assembly and packaging equipment.",
         website_url="https://www.asmpt.com", capabilities=["assembly-equipment", "advanced-packaging-equipment"]),
    # https://aem.com.sg/contact/
    dict(SG, slug="aem-singapore-hq", name="AEM Holdings (Global HQ)", parent_company="AEM Holdings Ltd.",
         ownership_type="LOCAL_MNC", segment="ATE_EQUIPMENT", address="52 Serangoon North Avenue 4, Singapore 555853", industrial_zone="Ang Mo Kio Industrial Park 2",
         latitude=1.37602, longitude=103.87611,
         description="Global headquarters of AEM, a semiconductor test-solutions company (wafer test, burn-in, system-level test, ATE).",
         website_url="https://aem.com.sg", capabilities=["system-level-test", "burn-in", "test-handlers", "ate"]),
    # https://www.mediatek.com/company/contact-us
    dict(SG, slug="mediatek-singapore", name="MediaTek Singapore", parent_company="MediaTek Inc.",
         ownership_type="FOREIGN_MNC", segment="IC_DESIGN", address="1 Fusionopolis Walk, #03-01 Solaris, Singapore 138628", industrial_zone="one-north (Fusionopolis)",
         latitude=1.29828, longitude=103.79009,
         description="Singapore office of MediaTek, the Taiwanese fabless chip designer.",
         website_url="https://www.mediatek.com", capabilities=["fabless", "soc-design"]),
    # https://www.a-star.edu.sg/ime/contact-us
    dict(SG, slug="astar-ime-fusionopolis", name="A*STAR Institute of Microelectronics (IME)", parent_company="A*STAR",
         ownership_type="LOCAL_MNC", segment="R_AND_D_ACADEMIA", address="2 Fusionopolis Way, #08-02 Innovis Tower, Singapore 138634", industrial_zone="one-north (Fusionopolis)",
         latitude=1.29821, longitude=103.78866,
         description="Government research institute for advanced packaging, SiC, MEMS, RF/mmWave GaN, photonics and sensors, offering R&D and fab services to industry.",
         website_url="https://www.a-star.edu.sg/ime", capabilities=["advanced-packaging-rd", "sic", "mems", "gan-rf", "photonics"]),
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
