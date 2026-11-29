# agents/scripts/seed_singapore_ssia_2026_11.py
"""2026-11-29: Singapore sites of SSIA members (map's "MY + SG" mode).

Who and what: the Singapore Semiconductor Industry Association member directory
(https://ssia.org.sg/membership-directory/; category and type read from the
page's data-category / data-type attributes). Segment = SSIA category
(foundry/IDM -> WAFER_FAB, fabless -> IC_DESIGN, OSAT -> OSAT_ATP, equipment &
equipment parts/automation -> ATE_EQUIPMENT, materials -> MATERIALS_CHEMICALS,
institutes of higher learning -> R_AND_D_ACADEMIA). Ownership = SSIA type
(MNC -> Foreign MNC, SME -> local SME, institution -> local).
Where: OpenStreetMap (Nominatim), feature id in `osm`. Every match was checked by
hand; 17 wrong or duplicate matches were rejected (see the facility-data skill).
Descriptions state only what these sources say.

Idempotent; edits data/facilities.json. Run from repo root.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from seed_news_companies_2026_11 import DATA, row  # noqa: E402

SITES = json.loads(r"""
[
 {
  "slug": "applied-materials-singapore",
  "name": "Applied Materials Singapore",
  "parent_company": "Applied Materials",
  "ownership_type": "FOREIGN_MNC",
  "segment": "ATE_EQUIPMENT",
  "address": "8 Upper Changi Road North, Changi Business Park, Singapore 506906",
  "industrial_zone": "Changi Business Park",
  "latitude": 1.352446,
  "longitude": 103.965468,
  "description": "Singapore site of Applied Materials, mapped in OpenStreetMap as “Applied Materials (Singapore)”. SSIA member listed under Equipment; what this site does is not published in our sources.",
  "website_url": "http://www.appliedmaterials.com/",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/453896022"
 },
 {
  "slug": "asm-front-end-manufacturing-singapore",
  "name": "ASM Front-End Manufacturing Singapore",
  "parent_company": "ASM Front-End Manufacturing",
  "ownership_type": "FOREIGN_MNC",
  "segment": "ATE_EQUIPMENT",
  "address": "Yishun Industrial Park A, Yishun, Singapore 768741",
  "industrial_zone": "Yishun",
  "latitude": 1.442709,
  "longitude": 103.838679,
  "description": "Singapore site of ASM Front-End Manufacturing, mapped in OpenStreetMap as “ASM Front-End Manufacturing”. SSIA member listed under Equipment; what this site does is not published in our sources.",
  "website_url": "https://www.asm.com/",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/125270856"
 },
 {
  "slug": "disco-hi-tec-singapore",
  "name": "DISCO Hi-Tec Singapore",
  "parent_company": "DISCO Hi-Tec",
  "ownership_type": "FOREIGN_MNC",
  "segment": "ATE_EQUIPMENT",
  "address": "80 Ubi Avenue 4, Geylang, Singapore 408831",
  "industrial_zone": "Geylang",
  "latitude": 1.332716,
  "longitude": 103.891698,
  "description": "Singapore site of DISCO Hi-Tec, mapped in OpenStreetMap as “DISCO HI-TEC (SINGAPORE) PTE LTD”. SSIA member listed under Equipment; what this site does is not published in our sources.",
  "website_url": "http://www.disco.com.sg/",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "node/7617607953"
 },
 {
  "slug": "kla-singapore",
  "name": "KLA Singapore",
  "parent_company": "KLA",
  "ownership_type": "FOREIGN_MNC",
  "segment": "ATE_EQUIPMENT",
  "address": "4 Serangoon North Avenue 5, Serangoon, Singapore 554532",
  "industrial_zone": "Serangoon",
  "latitude": 1.373066,
  "longitude": 103.869229,
  "description": "Singapore site of KLA, mapped in OpenStreetMap as “KLA Tencor”. SSIA member listed under Equipment; what this site does is not published in our sources.",
  "website_url": "http://www.kla-tencor.com/",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/169978977"
 },
 {
  "slug": "murata-electronics-singapore",
  "name": "Murata Electronics Singapore",
  "parent_company": "Murata Electronics",
  "ownership_type": "FOREIGN_MNC",
  "segment": "ATE_EQUIPMENT",
  "address": "1 Tuas Road, Pioneer, Singapore 638481",
  "industrial_zone": "Pioneer",
  "latitude": 1.320383,
  "longitude": 103.664429,
  "description": "Singapore site of Murata Electronics, mapped in OpenStreetMap as “Murata Electronics Singapore Pte. Ltd. Tuas Plant”. SSIA member listed under Equipment; what this site does is not published in our sources.",
  "website_url": "https://corporate.murata.com/en-sg/company/asean/singapore",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/111800216"
 },
 {
  "slug": "vdl-enabling-technologies-group-singapore",
  "name": "VDL Enabling Technologies Group Singapore",
  "parent_company": "VDL Enabling Technologies Group",
  "ownership_type": "FOREIGN_MNC",
  "segment": "ATE_EQUIPMENT",
  "address": "Jalan Ahmad Ibrahim, Pioneer, Singapore 628100",
  "industrial_zone": "Pioneer",
  "latitude": 1.321846,
  "longitude": 103.681527,
  "description": "Singapore site of VDL Enabling Technologies Group, mapped in OpenStreetMap as “VDL Enabling Technologies Group PTE LTD”. SSIA member listed under Equipment; what this site does is not published in our sources.",
  "website_url": "https://www.vdletg.com/en",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/111800224"
 },
 {
  "slug": "smc-corporation-singapore",
  "name": "SMC Corporation Singapore",
  "parent_company": "SMC Corporation",
  "ownership_type": "FOREIGN_MNC",
  "segment": "ATE_EQUIPMENT",
  "address": "14 Tuas Avenue 7, Tuas, Singapore 638377",
  "industrial_zone": "Tuas",
  "latitude": 1.332241,
  "longitude": 103.645911,
  "description": "Singapore site of SMC Corporation, mapped in OpenStreetMap as “SMC”. SSIA member listed under Supporting Services (Equipment Parts); what this site does is not published in our sources.",
  "website_url": "http://www.smcsing.com.sg/",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/117685924"
 },
 {
  "slug": "watlow-singapore",
  "name": "Watlow Singapore",
  "parent_company": "Watlow",
  "ownership_type": "FOREIGN_MNC",
  "segment": "ATE_EQUIPMENT",
  "address": "20 Kian Teck Lane, Jurong West, Singapore 627851",
  "industrial_zone": "Jurong West",
  "latitude": 1.332901,
  "longitude": 103.695936,
  "description": "Singapore site of Watlow, mapped in OpenStreetMap as “Watlow Singapore”. SSIA member listed under Supporting Services (Equipment Parts); what this site does is not published in our sources.",
  "website_url": "https://www.watlow.com/",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/252391903"
 },
 {
  "slug": "grand-venture-technology-singapore",
  "name": "Grand Venture Technology Singapore",
  "parent_company": "Grand Venture Technology",
  "ownership_type": "LOCAL_SME_STARTUP",
  "segment": "ATE_EQUIPMENT",
  "address": "2 Changi North Street 1, Changi Business Park, Singapore 498824",
  "industrial_zone": "Changi Business Park",
  "latitude": 1.353113,
  "longitude": 103.967068,
  "description": "Singapore site of Grand Venture Technology, mapped in OpenStreetMap as “Grand Venture Technology”. SSIA member listed under Equipment; what this site does is not published in our sources.",
  "website_url": "https://www.gvt.com.sg/",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/124486613"
 },
 {
  "slug": "kinergy-singapore",
  "name": "Kinergy Singapore",
  "parent_company": "Kinergy",
  "ownership_type": "LOCAL_SME_STARTUP",
  "segment": "ATE_EQUIPMENT",
  "address": "1 Changi North Street 1, Changi Business Park, Singapore 498824",
  "industrial_zone": "Changi Business Park",
  "latitude": 1.353562,
  "longitude": 103.968577,
  "description": "Singapore site of Kinergy, mapped in OpenStreetMap as “Kinergy”. SSIA member listed under Equipment; what this site does is not published in our sources.",
  "website_url": "http://www.kinergy.com.sg/",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/124487539"
 },
 {
  "slug": "pba-systems-singapore",
  "name": "PBA Systems Singapore",
  "parent_company": "PBA Systems",
  "ownership_type": "LOCAL_SME_STARTUP",
  "segment": "ATE_EQUIPMENT",
  "address": "505 Yishun Industrial Park A, Yishun, Singapore 768733",
  "industrial_zone": "Yishun",
  "latitude": 1.443408,
  "longitude": 103.836611,
  "description": "Singapore site of PBA Systems, mapped in OpenStreetMap as “PBA”. SSIA member listed under Supporting Services (Equipment Automation); what this site does is not published in our sources.",
  "website_url": "https://www.pbasystems.com.sg",
  "capabilities": [
   "semiconductor-equipment"
  ],
  "osm": "way/125270135"
 },
 {
  "slug": "amd-singapore",
  "name": "AMD Singapore",
  "parent_company": "AMD",
  "ownership_type": "FOREIGN_MNC",
  "segment": "IC_DESIGN",
  "address": "508 Chai Chee Lane, Chai Chee, Singapore 469032",
  "industrial_zone": "Chai Chee",
  "latitude": 1.330298,
  "longitude": 103.916499,
  "description": "Singapore site of AMD, mapped in OpenStreetMap as “Advanced Micro Devices (Singapore) Pte Ltd”. SSIA member listed under Fabless; what this site does is not published in our sources.",
  "website_url": "http://www.amd.com/",
  "capabilities": [
   "ic-design"
  ],
  "osm": "node/4830847650"
 },
 {
  "slug": "marvell-singapore",
  "name": "Marvell Singapore",
  "parent_company": "Marvell",
  "ownership_type": "FOREIGN_MNC",
  "segment": "IC_DESIGN",
  "address": "Irving Road, Toa Payoh, Singapore 369521",
  "industrial_zone": "Toa Payoh",
  "latitude": 1.335743,
  "longitude": 103.88689,
  "description": "Singapore site of Marvell, mapped in OpenStreetMap as “Marvell Asia”. SSIA member listed under Fabless; what this site does is not published in our sources.",
  "website_url": "https://www.marvell.com/",
  "capabilities": [
   "ic-design"
  ],
  "osm": "node/6440074686"
 },
 {
  "slug": "qualcomm-singapore",
  "name": "Qualcomm Singapore",
  "parent_company": "Qualcomm",
  "ownership_type": "FOREIGN_MNC",
  "segment": "IC_DESIGN",
  "address": "166 Kallang Way, Geylang, Singapore 349249",
  "industrial_zone": "Geylang",
  "latitude": 1.324725,
  "longitude": 103.875249,
  "description": "Singapore site of Qualcomm, mapped in OpenStreetMap as “Qualcomm RF360”. SSIA member listed under Fabless; what this site does is not published in our sources.",
  "website_url": "https://www.qualcomm.com/",
  "capabilities": [
   "ic-design"
  ],
  "osm": "way/117439051"
 },
 {
  "slug": "air-liquide-singapore",
  "name": "Air Liquide Singapore",
  "parent_company": "Air Liquide",
  "ownership_type": "FOREIGN_MNC",
  "segment": "MATERIALS_CHEMICALS",
  "address": "16 Jalan Buroh, Boon Lay, Singapore 627564",
  "industrial_zone": "Boon Lay",
  "latitude": 1.313428,
  "longitude": 103.703565,
  "description": "Singapore site of Air Liquide, mapped in OpenStreetMap as “Air Liquide”. SSIA member listed under Material and Chemical Services; what this site does is not published in our sources.",
  "website_url": "https://sg.airliquide.com/",
  "capabilities": [
   "semiconductor-materials"
  ],
  "osm": "way/117919995"
 },
 {
  "slug": "nagase-singapore",
  "name": "Nagase Singapore",
  "parent_company": "Nagase",
  "ownership_type": "FOREIGN_MNC",
  "segment": "MATERIALS_CHEMICALS",
  "address": "Tuas, Singapore 637569",
  "industrial_zone": "Tuas",
  "latitude": 1.287092,
  "longitude": 103.634493,
  "description": "Singapore site of Nagase, mapped in OpenStreetMap as “Nagase FineChem Singapore Pte Ltd”. SSIA member listed under Material and Chemical Services; what this site does is not published in our sources.",
  "website_url": "https://www.nagase.com/",
  "capabilities": [
   "semiconductor-materials"
  ],
  "osm": "way/575590246"
 },
 {
  "slug": "tekscend-photomask-singapore",
  "name": "Tekscend Photomask Singapore",
  "parent_company": "Tekscend Photomask",
  "ownership_type": "LOCAL_SME_STARTUP",
  "segment": "MATERIALS_CHEMICALS",
  "address": "30 Tampines Industrial Avenue 3, Paya Lebar, Singapore 528775",
  "industrial_zone": "Paya Lebar",
  "latitude": 1.360744,
  "longitude": 103.926693,
  "description": "Singapore site of Tekscend Photomask, mapped in OpenStreetMap as “Tekscend Photomask @ Tampines”. SSIA member listed under Material and Chemical Services; what this site does is not published in our sources.",
  "website_url": "http://www.photomask.com/",
  "capabilities": [
   "semiconductor-materials"
  ],
  "osm": "way/453277235"
 },
 {
  "slug": "ardentec-singapore",
  "name": "Ardentec Singapore",
  "parent_company": "Ardentec",
  "ownership_type": "FOREIGN_MNC",
  "segment": "OSAT_ATP",
  "address": "12 Woodlands Loop, Senoko, Singapore 738283",
  "industrial_zone": "Senoko",
  "latitude": 1.448204,
  "longitude": 103.805829,
  "description": "Singapore site of Ardentec, mapped in OpenStreetMap as “Ardentec”. SSIA member listed under Outsourced Semiconductor Assembly and Test; what this site does is not published in our sources.",
  "website_url": "https://www.ardentec.com/",
  "capabilities": [
   "assembly",
   "test"
  ],
  "osm": "way/171177219"
 },
 {
  "slug": "ase-singapore",
  "name": "ASE Singapore",
  "parent_company": "ASE",
  "ownership_type": "FOREIGN_MNC",
  "segment": "OSAT_ATP",
  "address": "2 Gambas Avenue, Senoko, Singapore 738323",
  "industrial_zone": "Senoko",
  "latitude": 1.450295,
  "longitude": 103.803898,
  "description": "Singapore site of ASE, mapped in OpenStreetMap as “ASE Group”. SSIA member listed under Outsourced Semiconductor Assembly and Test; what this site does is not published in our sources.",
  "website_url": "http://www.aseglobal.com.sg/",
  "capabilities": [
   "assembly",
   "test"
  ],
  "osm": "way/171177224"
 },
 {
  "slug": "ssmc-singapore",
  "name": "SSMC (Systems on Silicon Manufacturing) Singapore",
  "parent_company": "SSMC (Systems on Silicon Manufacturing)",
  "ownership_type": "FOREIGN_MNC",
  "segment": "WAFER_FAB",
  "address": "Pasir Ris, Singapore",
  "industrial_zone": "Pasir Ris",
  "latitude": 1.382645,
  "longitude": 103.934618,
  "description": "Singapore site of SSMC (Systems on Silicon Manufacturing), mapped in OpenStreetMap as “System of Silicon Manufacturing Company”. SSIA member listed under Foundry; what this site does is not published in our sources.",
  "website_url": "http://www.ssmc.com/",
  "capabilities": [
   "wafer-fabrication"
  ],
  "osm": "way/44509012"
 },
 {
  "slug": "umc-singapore",
  "name": "UMC Singapore",
  "parent_company": "UMC",
  "ownership_type": "FOREIGN_MNC",
  "segment": "WAFER_FAB",
  "address": "Pasir Ris, Singapore 519528",
  "industrial_zone": "Pasir Ris",
  "latitude": 1.378671,
  "longitude": 103.930744,
  "description": "Singapore site of UMC, mapped in OpenStreetMap as “United Microelectronics Corporation (Singapore Cooperation)”. SSIA member listed under Foundry; what this site does is not published in our sources.",
  "website_url": "http://www.umc.com/",
  "capabilities": [
   "wafer-fabrication"
  ],
  "osm": "way/44509037"
 },
 {
  "slug": "infineon-technologies-singapore",
  "name": "Infineon Technologies Singapore",
  "parent_company": "Infineon Technologies",
  "ownership_type": "FOREIGN_MNC",
  "segment": "WAFER_FAB",
  "address": "168 Kallang Way, Geylang, Singapore 349253",
  "industrial_zone": "Geylang",
  "latitude": 1.325317,
  "longitude": 103.875031,
  "description": "Singapore site of Infineon Technologies, mapped in OpenStreetMap as “Infineon Technologies”. SSIA member listed under Integrated Device Manufacturer; what this site does is not published in our sources.",
  "website_url": "http://www.infineon.com/cms/en/product/index.html",
  "capabilities": [
   "wafer-fabrication"
  ],
  "osm": "way/117438551"
 },
 {
  "slug": "intel-singapore",
  "name": "Intel Singapore",
  "parent_company": "Intel",
  "ownership_type": "FOREIGN_MNC",
  "segment": "WAFER_FAB",
  "address": "20 Bendemeer Road, Kallang, Singapore 339914",
  "industrial_zone": "Kallang",
  "latitude": 1.314456,
  "longitude": 103.862015,
  "description": "Singapore site of Intel, mapped in OpenStreetMap as “Intel Technology Asia Pte. Ltd.”. SSIA member listed under Integrated Device Manufacturer; what this site does is not published in our sources.",
  "website_url": "http://www.intel.com/",
  "capabilities": [
   "wafer-fabrication"
  ],
  "osm": "node/5725457656"
 },
 {
  "slug": "lumileds-singapore",
  "name": "Lumileds Singapore",
  "parent_company": "Lumileds",
  "ownership_type": "FOREIGN_MNC",
  "segment": "WAFER_FAB",
  "address": "190 Yishun Avenue 7, Chong Pang, Singapore 768925",
  "industrial_zone": "Chong Pang",
  "latitude": 1.440737,
  "longitude": 103.83615,
  "description": "Singapore site of Lumileds, mapped in OpenStreetMap as “Lumileds”. SSIA member listed under Integrated Device Manufacturer; what this site does is not published in our sources.",
  "website_url": "https://www.lumileds.com/",
  "capabilities": [
   "wafer-fabrication"
  ],
  "osm": "way/125270862"
 },
 {
  "slug": "stmicroelectronics-singapore",
  "name": "STMicroelectronics Singapore",
  "parent_company": "STMicroelectronics",
  "ownership_type": "FOREIGN_MNC",
  "segment": "WAFER_FAB",
  "address": "7 Loyang Drive, Loyang Industrial Park, Singapore 508943",
  "industrial_zone": "Loyang Industrial Park",
  "latitude": 1.373905,
  "longitude": 103.969895,
  "description": "Singapore site of STMicroelectronics, mapped in OpenStreetMap as “StMicroelectronics”. SSIA member listed under Integrated Device Manufacturer; what this site does is not published in our sources.",
  "website_url": "http://www.st.com/web/en/home.html",
  "capabilities": [
   "wafer-fabrication"
  ],
  "osm": "way/124482448"
 },
 {
  "slug": "national-university-of-singapore-singapore",
  "name": "National University of Singapore",
  "parent_company": "National University of Singapore",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "21 Lower Kent Ridge Road, one-north, Singapore 119077",
  "industrial_zone": "one-north",
  "latitude": 1.296202,
  "longitude": 103.776898,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "http://nus.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "way/54519165"
 },
 {
  "slug": "nanyang-technological-university-singapore",
  "name": "Nanyang Technological University",
  "parent_company": "Nanyang Technological University",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "50 Nanyang Avenue, Western Water Catchment, Singapore 639798",
  "industrial_zone": "Western Water Catchment",
  "latitude": 1.34841,
  "longitude": 103.682933,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "https://www.ntu.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "way/115105262"
 },
 {
  "slug": "singapore-university-of-technology-and-design-singapore",
  "name": "Singapore University of Technology and Design",
  "parent_company": "Singapore University of Technology and Design",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "8 Somapah Road, Changi Business Park, Singapore 487372",
  "industrial_zone": "Changi Business Park",
  "latitude": 1.342244,
  "longitude": 103.964305,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "https://www.sutd.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "way/223860465"
 },
 {
  "slug": "singapore-institute-of-technology-singapore",
  "name": "Singapore Institute of Technology",
  "parent_company": "Singapore Institute of Technology",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "New Punggol Road, Punggol Digital District, Singapore 828616",
  "industrial_zone": "Punggol Digital District",
  "latitude": 1.41232,
  "longitude": 103.909462,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "http://www.singaporetech.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "way/900972701"
 },
 {
  "slug": "singapore-polytechnic-singapore",
  "name": "Singapore Polytechnic",
  "parent_company": "Singapore Polytechnic",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "500 Dover Road, one-north, Singapore 139651",
  "industrial_zone": "one-north",
  "latitude": 1.309137,
  "longitude": 103.778144,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "https://www.sp.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "way/172495541"
 },
 {
  "slug": "ngee-ann-polytechnic-singapore",
  "name": "Ngee Ann Polytechnic",
  "parent_company": "Ngee Ann Polytechnic",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "535 Clementi Road, Bukit Timah, Singapore 599489",
  "industrial_zone": "Bukit Timah",
  "latitude": 1.333188,
  "longitude": 103.774612,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "https://www.np.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "relation/2535118"
 },
 {
  "slug": "nanyang-polytechnic-singapore",
  "name": "Nanyang Polytechnic",
  "parent_company": "Nanyang Polytechnic",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "Ang Mo Kio Avenue 9, Ang Mo Kio, Singapore 569777",
  "industrial_zone": "Ang Mo Kio",
  "latitude": 1.380481,
  "longitude": 103.848696,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "https://www.nyp.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "way/37394703"
 },
 {
  "slug": "temasek-polytechnic-singapore",
  "name": "Temasek Polytechnic",
  "parent_company": "Temasek Polytechnic",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "21 Tampines Avenue 1, Tampines, Singapore 529757",
  "industrial_zone": "Tampines",
  "latitude": 1.345022,
  "longitude": 103.933056,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "https://www.tp.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "way/34408003"
 },
 {
  "slug": "republic-polytechnic-singapore",
  "name": "Republic Polytechnic",
  "parent_company": "Republic Polytechnic",
  "ownership_type": "LOCAL_MNC",
  "segment": "R_AND_D_ACADEMIA",
  "address": "9 Woodlands Avenue 9, Woodlands North Coast, Singapore 738964",
  "industrial_zone": "Woodlands North Coast",
  "latitude": 1.444369,
  "longitude": 103.785371,
  "description": "Institute of higher learning listed in the SSIA member directory (semiconductor talent and research). Location from OpenStreetMap.",
  "website_url": "https://www.rp.edu.sg",
  "capabilities": [
   "education",
   "research"
  ],
  "osm": "way/154172900"
 }
]
""")


def main() -> None:
    rows = json.loads(DATA.read_text())
    have = {r["slug"] for r in rows}
    added = []
    for s in SITES:
        if s["slug"] in have:
            continue
        site = {k: v for k, v in s.items() if k != "osm"}
        added.append(row({**site, "country": "SG", "state": "Singapore"}))
    if added:
        DATA.write_text(json.dumps(rows + added, indent=2, ensure_ascii=False) + "\n")
    print(f"added {len(added)}")


if __name__ == "__main__":
    main()
