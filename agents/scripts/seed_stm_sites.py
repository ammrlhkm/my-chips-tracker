# agents/scripts/seed_stm_sites.py
import os
from pathlib import Path
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env.local")

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing Supabase configuration in environment variables.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

STM_SITES = [
    {
        "p_name": "STMicroelectronics Marketing Sdn Bhd (Penang)",
        "p_slug": "stmicroelectronics-penang",
        "p_parent_company": "STMicroelectronics N.V.",
        "p_ownership_type": "FOREIGN_MNC",
        "p_segment": "R_AND_D_ACADEMIA",
        "p_address": "Unit 13A Lower Level 5, Hotel Equatorial, 1 Jalan Bukit Jambul, 11900 Bayan Lepas, Penang, Malaysia",
        "p_state": "Penang",
        "p_industrial_zone": "Bayan Lepas Hub",
        "p_longitude": 100.2845,
        "p_latitude": 5.3340,
        "p_description": "STMicroelectronics Penang technical sales, field application engineering (FAE), and regional customer support center. Phone: +604 642 82 91.",
        "p_website_url": "https://www.st.com",
        "p_year_established": 1998,
        "p_estimated_workforce": 120,
        "p_capabilities": ["fae-support", "technical-sales", "automotive-mcu-support", "embedded-systems"],
        "p_is_nss_champion": False
    },
    {
        "p_name": "STMicroelectronics Marketing Sdn Bhd (Kuala Lumpur)",
        "p_slug": "stmicroelectronics-kuala-lumpur",
        "p_parent_company": "STMicroelectronics N.V.",
        "p_ownership_type": "FOREIGN_MNC",
        "p_segment": "R_AND_D_ACADEMIA",
        "p_address": "Suite 8.07, Level 8, The Gardens North Tower, Mid Valley City, Lingkaran Syed Putra, 59200 Kuala Lumpur, Malaysia",
        "p_state": "Kuala Lumpur",
        "p_industrial_zone": "Mid Valley City Hub",
        "p_longitude": 101.6775,
        "p_latitude": 3.1185,
        "p_description": "STMicroelectronics Malaysia corporate headquarters, commercial advisory, and solution engineering office. Phone: +603 2282 5951.",
        "p_website_url": "https://www.st.com",
        "p_year_established": 2002,
        "p_estimated_workforce": 150,
        "p_capabilities": ["regional-marketing", "solution-architecture", "semiconductor-advisory"],
        "p_is_nss_champion": False
    },
    {
        "p_name": "STMicroelectronics Muar (Industrial Center)",
        "p_slug": "stmicroelectronics-muar",
        "p_parent_company": "STMicroelectronics N.V.",
        "p_ownership_type": "FOREIGN_MNC",
        "p_segment": "OSAT_ATP",
        "p_address": "Tanjong Agas Industrial Area, PO Box 28, 84007 Muar, Johor, Malaysia",
        "p_state": "Johor",
        "p_industrial_zone": "Tanjong Agas Industrial Area",
        "p_longitude": 102.5580,
        "p_latitude": 2.0620,
        "p_description": "STMicroelectronics flagship high-volume backend packaging and test plant for automotive MCUs, STM32 processors, and power discretes. Phone: +606 956 6000.",
        "p_website_url": "https://www.st.com",
        "p_year_established": 1974,
        "p_estimated_workforce": 4200,
        "p_capabilities": ["automotive-mcu", "stm32-testing", "power-discrete-packaging", "wafersort-and-bump"],
        "p_is_nss_champion": True
    }
]

def seed_stm():
    print("=========================================================")
    print("🚀 UPSERTING 3 STMICROELECTRONICS MALAYSIA LOCATIONS")
    print("=========================================================\n")

    for item in STM_SITES:
        try:
            supabase.rpc("agent_upsert_facility", item).execute()
            print(f"✓ Upserted: {item['p_name']} ({item['p_state']})")
        except Exception as e:
            print(f"⚠️ Error upserting {item['p_name']}: {e}")

    print("\n=========================================================")
    print("🎉 STMICROELECTRONICS UPSERT COMPLETE.")
    print("=========================================================")

if __name__ == "__main__":
    seed_stm()
