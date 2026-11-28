# agents/scripts/backfill_gmaps_urls.py
import os
from pathlib import Path
import re
from urllib.parse import quote
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / ".env.local")

SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing Supabase configuration in environment variables.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def audit_and_backfill():
    print("=========================================================")
    print("🚀 STARTING DATABASE AUDIT, NXP RELOCATION & GOOGLE MAPS BACKFILL")
    print("=========================================================\n")

    # 1. Correct NXP Semiconductors Location (Fix Misplacement)
    print("📌 [1/3] Relocating NXP Semiconductors to Petaling Jaya, Selangor...")
    nxp_payload = {
        "p_name": "NXP Semiconductors Malaysia Sdn Bhd (ATKL)",
        "p_slug": "nxp-semiconductors-malaysia-atkl",
        "p_parent_company": "NXP Semiconductors N.V.",
        "p_ownership_type": "FOREIGN_MNC",
        "p_segment": "OSAT_ATP",
        "p_address": "No. 2, Jalan SS 8/2, Sungei Way Free Industrial Zone, 47300 Petaling Jaya, Selangor, Malaysia",
        "p_state": "Selangor",
        "p_industrial_zone": "Sungei Way Free Industrial Zone",
        "p_longitude": 101.6142,
        "p_latitude": 3.0886,
        "p_description": "NXP major automotive microcontroller, processor, and mixed-signal semiconductor testing and assembly site in Petaling Jaya, Selangor.",
        "p_website_url": "https://www.nxp.com",
        "p_year_established": 1972,
        "p_estimated_workforce": 2500,
        "p_capabilities": ["automotive-mcu", "microcontrollers", "mixed-signal-testing", "automotive-processors"],
        "p_is_nss_champion": True
    }
    
    try:
        supabase.rpc("agent_upsert_facility", nxp_payload).execute()
        print("   ✓ NXP Semiconductors updated to Petaling Jaya, Selangor [101.6142, 3.0886]")
    except Exception as e:
        print(f"   ⚠️ NXP RPC update note: {e}")

    # Remove any old mislocated NXP records in Seremban / Negeri Sembilan if present
    try:
        supabase.table("semiconductor_facilities").delete().eq("slug", "nxp-semiconductors-seremban").execute()
    except Exception:
        pass

    # 2. Fetch all facilities for deduplication & Google Maps link generation
    print("\n🔍 [2/3] Performing Deduplication Audit...")
    res = supabase.table("semiconductor_facilities").select("*").execute()
    facilities = res.data or []
    print(f"   Total raw facilities in database: {len(facilities)}")

    seen_slugs = set()
    duplicates_to_delete = []

    for f in facilities:
        slug = f["slug"]
        if slug in seen_slugs:
            duplicates_to_delete.append(f["id"])
        else:
            seen_slugs.add(slug)

    if duplicates_to_delete:
        print(f"   Removing {len(duplicates_to_delete)} duplicate records...")
        for dup_id in duplicates_to_delete:
            try:
                supabase.table("semiconductor_facilities").delete().eq("id", dup_id).execute()
            except Exception as e:
                print(f"   ⚠️ Failed to delete duplicate {dup_id}: {e}")

    # 3. Dynamic Google Maps Link Generation & Backfill
    print("\n🗺️ [3/3] Backfilling Google Maps Navigation URLs across all facilities...")
    updated_res = supabase.table("semiconductor_facilities").select("id, name, slug, address, location").execute()
    records = updated_res.data or []
    updated_count = 0

    for item in records:
        f_id = item["id"]
        address = item.get("address", "")
        
        # Parse GeoJSON location if available
        lat, lng = None, None
        if item.get("location"):
            loc = item["location"]
            if isinstance(loc, dict) and loc.get("coordinates"):
                lng, lat = loc["coordinates"][0], loc["coordinates"][1]

        if lat is not None and lng is not None and lat != 0 and lng != 0:
            gmaps_url = f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
        elif address:
            gmaps_url = f"https://www.google.com/maps/search/?api=1&query={quote(address)}"
        else:
            gmaps_url = f"https://www.google.com/maps/search/?api=1&query={quote(item['name'] + ', Malaysia')}"

        try:
            supabase.table("semiconductor_facilities").update({"google_maps_url": gmaps_url}).eq("id", f_id).execute()
            updated_count += 1
            print(f"   ✓ [{updated_count}/{len(records)}] {item['name']}: {gmaps_url}")
        except Exception as e:
            print(f"   ⚠️ Google Maps backfill note for {item['name']}: {e}")

    print("\n=========================================================")
    print(f"🎉 DATABASE AUDIT & BACKFILL COMPLETE: {updated_count} Facilities Updated with Google Maps Navigation Links.")
    print("=========================================================")

if __name__ == "__main__":
    audit_and_backfill()
