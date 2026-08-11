# agents/automated_pipeline.py
import os
import re
import requests
import feedparser
from pydantic import BaseModel, Field
from google import genai
from google.genai import types
from supabase import create_client, Client
from dotenv import load_dotenv
import time

load_dotenv('.env.local')

# --- ENVIRONMENT & CLIENT INITIALIZATION ---
SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing Supabase configuration in environment variables.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
ai_client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

# --- PYDANTIC SCHEMAS ---
class SemiconductorEntityAudit(BaseModel):
    is_semiconductor: bool = Field(description="True if entity is directly part of the semiconductor value chain.")
    is_malaysian_location: bool = Field(description="True ONLY if physical address is inside Malaysia.")
    name: str = Field(description="Official name of the facility/company site in Malaysia.")
    parent_company: str = Field(description="Parent entity or group name.")
    ownership_type: str = Field(description="MUST be one of: 'LOCAL_MNC', 'LOCAL_SME_STARTUP', 'FOREIGN_MNC'")
    segment: str = Field(description="MUST be one of: 'IC_DESIGN', 'WAFER_FAB', 'OSAT_ATP', 'ATE_EQUIPMENT', 'MATERIALS_CHEMICALS', 'R_AND_D_ACADEMIA', 'DATA_CENTER_AI'")
    address: str = Field(description="Exact building level address or industrial zone description in Malaysia.")
    state: str = Field(description="Malaysian state (e.g., Penang, Selangor, Kedah, Melaka, Johor, Perak).")
    industrial_zone: str = Field(description="Industrial park or Free Industrial Zone name.")
    capabilities: list[str] = Field(description="Array of technical capability tags.")
    is_nss_champion: bool = Field(description="True if company directly contributes to the NSS 5 Headline Targets (RM500B investment, 10 local champions, R&D hub, 60k engineers, RM25B fiscal).")


def agent_1_fetch_news_rss() -> list[dict]:
    """Fetches highly recent, verified news with direct source URLs using RSS/Atom feeds."""
    print("📰 [Agent 1: News Aggregator] Fetching recent semiconductor news via RSS feeds...")
    
    query = "Malaysia AND (semiconductor OR \"wafer fab\" OR \"IC design\" OR \"OSAT\" OR \"National Semiconductor Strategy\")"
    rss_url = f"https://news.google.com/rss/search?q={requests.utils.quote(query)}&hl=en-MY&gl=MY&ceid=MY:en"
    
    feed = feedparser.parse(rss_url)
    news_items = []
    
    for entry in feed.entries[:12]:
        news_items.append({
            "title": entry.title,
            "link": entry.link,
            "published": getattr(entry, 'published', 'Recent'),
            "summary": entry.title
        })
        print(f"   ✓ RSS Entry: {entry.title[:65]}...")
        
    return news_items


def agent_2_audit_entity_with_search(company_context: str) -> SemiconductorEntityAudit | None:
    """Uses Gemini 2.0 API with Google Search grounding to verify company details against the 3 Phases & 5 Headline Targets."""
    if not ai_client:
        return None

    prompt = f"""
    You are an industrial auditor for Malaysia's National Semiconductor Strategy (NSS) managed by MITI & CREST.
    Analyze this entity context: "{company_context}"
    
    Evaluate the entity strictly against the official NSS Framework:
    3 Strategic Phases:
    1. Phase 1 (Building Foundations): Modernising OSAT, advanced packaging, and trailing edge/power chips.
    2. Phase 2 (Moving to the Frontier): Cutting edge logic/memory chips and integrating local fabless companies with global fabs.
    3. Phase 3 (Innovating at the Frontier): World-class Malaysian design, equipment firms, and advanced manufacturing.
    
    5 Headline Targets:
    1. Investments: RM500 billion (DDI & FDI).
    2. Company Growth: Establish 10 local champions (RM1B-RM4.7B revenue) and 100 related companies.
    3. R&D: Develop Malaysia as a global R&D hub.
    4. Talent: Train and upskill 60,000 high-skilled engineers.
    5. Fiscal: RM25 billion in targeted government incentives.

    Extract the company details into the schema.
    Set 'is_nss_champion' to true ONLY if they actively contribute to one of the 5 Headline Targets or 3 Phases above.
    """
    
    try:
        response = ai_client.models.generate_content(
            model='gemini-2.0-flash',
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=SemiconductorEntityAudit,
                temperature=0.1,
                tools=[{"google_search": {}}]
            ),
        )
        parsed_data = SemiconductorEntityAudit.model_validate_json(response.text)
        
        if not parsed_data.is_malaysian_location or not parsed_data.is_semiconductor:
            return None
            
        return parsed_data
    except Exception as e:
        print(f"   ⚠️ LLM Audit Error: {e}")
        return None


def agent_3_geocode_address(address: str, state: str) -> tuple[float, float]:
    """Dynamically geocodes physical addresses using OpenStreetMap Nominatim API."""
    query = f"{address}, {state}, Malaysia"
    url = f"https://nominatim.openstreetmap.org/search?q={requests.utils.quote(query)}&format=json&limit=1"
    headers = {"User-Agent": "NSS-Data-Pipeline/1.0 (Contact: admin@mychipstracker.my)"}
    
    try:
        time.sleep(1) # Respect OpenStreetMap Nominatim rate limits
        response = requests.get(url, headers=headers, timeout=6).json()
        if response and len(response) > 0:
            return float(response[0]["lon"]), float(response[0]["lat"])
    except Exception as e:
        print(f"   ⚠️ Nominatim dynamic geocode note for {query}: {e}")
    
    return 100.2860, 5.2940 # Fallback: Penang Island center


def run_pipeline():
    print("=========================================================")
    print("🚀 STARTING NSS PIPELINE (3 PHASES & 5 HEADLINE TARGETS)")
    print("=========================================================\n")

    news_items = agent_1_fetch_news_rss()
    success_count = 0

    print("\n🏭 [Agent 2: Entity Auditor] Auditing & Grounding Entities via Gemini 2.0...")
    for item in news_items:
        audit_result = agent_2_audit_entity_with_search(item["title"])
        
        if not audit_result:
            continue

        lng, lat = agent_3_geocode_address(audit_result.address, audit_result.state)
        slug = re.sub(r'[\W_]+', '-', audit_result.name.lower()).strip('-')
        
        payload = {
            "p_name": audit_result.name,
            "p_slug": slug,
            "p_parent_company": audit_result.parent_company,
            "p_ownership_type": audit_result.ownership_type,
            "p_segment": audit_result.segment,
            "p_address": audit_result.address,
            "p_state": audit_result.state,
            "p_industrial_zone": audit_result.industrial_zone,
            "p_longitude": lng,
            "p_latitude": lat,
            "p_description": f"Extracted via NSS Pipeline from news: {item['title']}",
            "p_website_url": item["link"],
            "p_capabilities": audit_result.capabilities,
            "p_is_nss_champion": audit_result.is_nss_champion
        }

        try:
            supabase.rpc("agent_upsert_facility", payload).execute()
            success_count += 1
            print(f"   ✓ Upserted: {audit_result.name} ({audit_result.state})")
        except Exception as e:
            print(f"   ⚠️ Database RPC Error for {audit_result.name}: {e}")

    print(f"\n=========================================================")
    print(f"🎉 PIPELINE EXECUTION COMPLETE: {success_count} Facilities Mapped.")
    print("=========================================================")

if __name__ == "__main__":
    run_pipeline()