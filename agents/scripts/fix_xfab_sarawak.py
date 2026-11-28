# agents/scripts/fix_xfab_sarawak.py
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

def fix_xfab():
    print("=========================================================")
    print("🚀 CONSOLIDATING X-FAB SARAWAK TO SINGLE CANONICAL SITE")
    print("=========================================================\n")

    # 1. Delete all existing X-FAB entries to ensure no duplicate remnants exist
    try:
        supabase.table("semiconductor_facilities").delete().ilike("name", "%X-FAB%").execute()
        supabase.table("semiconductor_facilities").delete().ilike("slug", "%xfab%").execute()
        print("✓ Purged old/duplicate X-FAB records.")
    except Exception as e:
        print(f"⚠️ Note purging old records: {e}")

    # 2. Upsert single canonical X-FAB Sarawak record with exact coordinates
    xfab_payload = {
        "p_name": "X-FAB Sarawak",
        "p_slug": "xfab-sarawak",
        "p_parent_company": "X-FAB Silicon Foundries SE",
        "p_ownership_type": "FOREIGN_MNC",
        "p_segment": "WAFER_FAB",
        "p_address": "1, Persiaran Silicon, Sama Jaya Free Industrial Zone, 93350 Kuching, Sarawak, Malaysia",
        "p_state": "Sarawak",
        "p_industrial_zone": "Sama Jaya Free Industrial Zone",
        "p_longitude": 110.4149582,
        "p_latitude": 1.5214367,
        "p_description": "X-FAB premier 200mm analog/mixed-signal, MEMS, and high-voltage CMOS wafer foundry plant in Kuching, Sarawak.",
        "p_website_url": "https://www.xfab.com",
        "p_year_established": 1999,
        "p_estimated_workforce": 1400,
        "p_capabilities": ["200mm-wafer-fab", "analog-mixed-signal", "high-voltage-cmos", "mems-foundry"],
        "p_is_nss_champion": True
    }

    try:
        supabase.rpc("agent_upsert_facility", xfab_payload).execute()
        print("✓ Single canonical X-FAB Sarawak record upserted successfully.")
        print(f"  Address: {xfab_payload['p_address']}")
        print(f"  Coordinates: [{xfab_payload['p_longitude']}, {xfab_payload['p_latitude']}]")
    except Exception as e:
        print(f"⚠️ Error upserting X-FAB Sarawak: {e}")

    print("\n=========================================================")
    print("🎉 X-FAB SARAWAK CONSOLIDATION COMPLETE.")
    print("=========================================================")

if __name__ == "__main__":
    fix_xfab()
