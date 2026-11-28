# agents/scripts/fix_melexis_kuching.py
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

def fix_melexis():
    print("=========================================================")
    print("🚀 UPDATING MELEXIS (MALAYSIA) SDN BHD WITH EXACT GMAPS PIN & ADDRESS")
    print("=========================================================\n")

    # 1. Purge any duplicate Melexis entries
    try:
        supabase.table("semiconductor_facilities").delete().ilike("name", "%Melexis%").execute()
        supabase.table("semiconductor_facilities").delete().ilike("slug", "%melexis%").execute()
        print("✓ Purged old Melexis records.")
    except Exception as e:
        print(f"⚠️ Note purging old records: {e}")

    # 2. Upsert canonical Melexis record
    melexis_payload = {
        "p_name": "Melexis (Malaysia) Sdn. Bhd.",
        "p_slug": "melexis-malaysia-kuching",
        "p_parent_company": "Melexis N.V.",
        "p_ownership_type": "FOREIGN_MNC",
        "p_segment": "IC_DESIGN",
        "p_address": "1, Silicon Drive, Sama Jaya Free Industrial Zone, 93350 Kuching, Sarawak, Malaysia",
        "p_state": "Sarawak",
        "p_industrial_zone": "Sama Jaya Free Industrial Zone",
        "p_longitude": 110.4109188,
        "p_latitude": 1.5217696,
        "p_description": "Melexis premier automotive IC design center, hall-effect magnetic sensor design, and silicon validation hub in Kuching, Sarawak.",
        "p_website_url": "https://www.melexis.com",
        "p_year_established": 2013,
        "p_estimated_workforce": 220,
        "p_capabilities": ["magnetic-sensors", "automotive-ic-design", "hall-sensor-design", "silicon-validation"],
        "p_is_nss_champion": True
    }

    try:
        supabase.rpc("agent_upsert_facility", melexis_payload).execute()
        print("✓ Canonical Melexis (Malaysia) Sdn. Bhd. record upserted successfully.")
        print(f"  Address: {melexis_payload['p_address']}")
        print(f"  Coordinates: [{melexis_payload['p_longitude']}, {melexis_payload['p_latitude']}]")
    except Exception as e:
        print(f"⚠️ Error upserting Melexis: {e}")

    print("\n=========================================================")
    print("🎉 MELEXIS (MALAYSIA) SDN BHD UPDATE COMPLETE.")
    print("=========================================================")

if __name__ == "__main__":
    fix_melexis()
