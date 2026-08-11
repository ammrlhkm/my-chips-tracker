# agents/automated_pipeline.py
import os
import re
import time
import requests
import feedparser
from urllib.parse import urlparse
from bs4 import BeautifulSoup
from pydantic import BaseModel, Field
from google import genai
from google.genai import types
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv('.env.local')

# --- ENVIRONMENT & CLIENT INITIALIZATION ---
SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
SERPER_API_KEY = os.environ.get("SERPER_API_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing Supabase configuration in environment variables.")

if not SERPER_API_KEY:
    print("⚠️ WARNING: 'SERPER_API_KEY' is missing in environment variables. Serper.dev API news search will fall back to Google News RSS feeds.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
ai_client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

# --- QUERY MATRIX COVERING 5 NSS TARGETS ---
NSS_QUERY_MATRIX = {
    "INVESTMENT_RM500B": [
        "Malaysia wafer fab investment",
        "Kulim Hi-Tech Park chip expansion",
        "Bayan Lepas semiconductor investment"
    ],
    "LOCAL_CHAMPIONS_10": [
        "Malaysia IC design company",
        "Selangor IC Design Park Puchong",
        "Oppstar Technology Malaysia",
        "SkyeChip semiconductor"
    ],
    "GLOBAL_RD_HUB": [
        "Malaysia semiconductor R&D hub",
        "CREST semiconductor research",
        "MIMOS semiconductor development"
    ],
    "TALENT_60K_ENGINEERS": [
        "Malaysia semiconductor talent training",
        "Academy in Industry MIMOS chips",
        "Penang Skills Development Centre chips"
    ],
    "FISCAL_INCENTIVE_RM25B": [
        "Malaysia semiconductor fiscal incentives",
        "MITI semiconductor grant Malaysia",
        "MIDA semiconductor tax incentive"
    ]
}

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


def resolve_canonical_url(raw_url: str) -> str | None:
    """
    Follows HTTP redirects and parses HTML to extract exact article permalinks (<link rel="canonical"> or <meta property="og:url">).
    Rejects generic root domains, category index paths, or non-article landing pages.
    """
    if not raw_url or not raw_url.startswith("http"):
        return None

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9"
    }

    final_url = raw_url
    try:
        res = requests.get(raw_url, headers=headers, allow_redirects=True, timeout=8)
        if res.status_code < 400:
            final_url = res.url
            soup = BeautifulSoup(res.text, "html.parser")
            
            # 1. Check <link rel="canonical" href="...">
            canonical_tag = soup.find("link", rel=lambda r: r and "canonical" in r.lower())
            if canonical_tag and canonical_tag.get("href"):
                c_href = canonical_tag.get("href").strip()
                if c_href.startswith("http"):
                    final_url = c_href

            # 2. Check <meta property="og:url" content="...">
            og_tag = soup.find("meta", property=lambda p: p and p.lower() in ["og:url", "twitter:url"])
            if (not canonical_tag or not canonical_tag.get("href")) and og_tag and og_tag.get("content"):
                og_href = og_tag.get("content").strip()
                if og_href.startswith("http"):
                    final_url = og_href
    except Exception as e:
        print(f"      ⚠️ Canonical resolution note for {raw_url[:50]}: {e}")

    # Validate against generic root domains or category index paths
    parsed = urlparse(final_url)
    path_segments = [seg for seg in parsed.path.strip("/").split("/") if seg]

    # Reject root domains (e.g. https://www.mida.gov.my)
    if len(path_segments) == 0:
        print(f"      ⚠️ Discarded generic root domain: {final_url}")
        return None

    # Reject generic index directory paths
    last_seg = path_segments[-1].lower()
    generic_indices = ["mida-news", "media-release", "news", "articles", "press-release", "category", "index.html", "index.php"]
    if len(path_segments) <= 1 and last_seg in generic_indices:
        print(f"      ⚠️ Discarded generic category index URL: {final_url}")
        return None

    return final_url


def agent_1_fetch_news_search_api() -> list[dict]:
    """
    Fetches high-volume historical & recent news articles using Serper.dev News Search API across the 5 NSS Headline Targets.
    Resolves redirects and canonical URLs to guarantee direct article permalinks.
    Falls back to Google News RSS feeds if SERPER_API_KEY is not configured.
    """
    print("🔍 [Agent 1: News Search API] Querying Serper.dev News API across 5 NSS Headline Targets...")
    seen_links = set()
    news_items = []

    if not SERPER_API_KEY:
        print("   ⚠️ SERPER_API_KEY not present. Using Google News RSS fallback...")
        query = "Malaysia AND (semiconductor OR \"wafer fab\" OR \"IC design\" OR \"OSAT\" OR \"National Semiconductor Strategy\")"
        rss_url = f"https://news.google.com/rss/search?q={requests.utils.quote(query)}&hl=en-MY&gl=MY&ceid=MY:en"
        feed = feedparser.parse(rss_url)
        for entry in feed.entries[:20]:
            raw_link = getattr(entry, 'link', '')
            if not raw_link:
                continue
            canonical_link = resolve_canonical_url(raw_link)
            if canonical_link and canonical_link not in seen_links:
                seen_links.add(canonical_link)
                news_items.append({
                    "title": entry.title,
                    "link": canonical_link,
                    "snippet": entry.title,
                    "source": "Google News RSS",
                    "date": getattr(entry, 'published', 'Recent'),
                    "nss_target": "GENERAL"
                })
        return news_items

    serper_url = "https://google.serper.dev/news"
    headers = {
        "X-API-KEY": SERPER_API_KEY,
        "Content-Type": "application/json"
    }

    for nss_target, queries in NSS_QUERY_MATRIX.items():
        print(f"\n   📍 Target Matrix [{nss_target}] -> {len(queries)} Queries")
        for q in queries:
            payload = {
                "q": q,
                "gl": "my",
                "hl": "en",
                "num": 30
            }
            try:
                res = requests.post(serper_url, json=payload, headers=headers, timeout=10)
                if res.status_code == 200:
                    data = res.json()
                    articles = data.get("news", [])
                    added_count = 0
                    for article in articles:
                        raw_link = article.get("link")
                        if not raw_link:
                            continue
                        
                        canonical_link = resolve_canonical_url(raw_link)
                        if canonical_link and canonical_link not in seen_links:
                            seen_links.add(canonical_link)
                            news_items.append({
                                "title": article.get("title", ""),
                                "link": canonical_link,
                                "snippet": article.get("snippet", ""),
                                "source": article.get("source", "Serper News API"),
                                "date": article.get("date", "Recent"),
                                "nss_target": nss_target
                            })
                            added_count += 1
                    print(f"      ✓ Query: '{q}' -> {added_count} canonical article permalinks extracted")
                elif res.status_code == 429:
                    print(f"      ⚠️ Serper.dev API Rate Limit reached for '{q}'")
                    time.sleep(2)
                else:
                    print(f"      ⚠️ Serper API Error {res.status_code} for '{q}': {res.text[:100]}")
            except Exception as e:
                print(f"      ⚠️ Request error for query '{q}': {e}")
            
            time.sleep(0.3)

    print(f"\n   ✅ Total Unique Canonical Article Links Collected: {len(news_items)}")
    return news_items


def agent_2_audit_entity_with_search(company_context: str, snippet: str = "") -> SemiconductorEntityAudit | None:
    """
    Uses Gemini 2.5 API with Google Search grounding to verify company details against the 3 Phases & 5 Headline Targets.
    Includes strict 60-second backoff window and 4 retry attempts.
    """
    if not ai_client:
        return None

    full_context = f"Headline: {company_context}. Snippet: {snippet}" if snippet else company_context

    prompt = f"""
    You are an industrial auditor for Malaysia's National Semiconductor Strategy (NSS) managed by MITI & CREST.
    Analyze this entity context: "{full_context}"
    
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
    
    for attempt in range(4):
        try:
            response = ai_client.models.generate_content(
                model='gemini-2.5-flash',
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
            err_msg = str(e)
            if "429" in err_msg or "RESOURCE_EXHAUSTED" in err_msg or "Quota" in err_msg or "rate limit" in err_msg.lower():
                print(f"   ⚠️ Rate limit hit. Waiting 60 seconds for quota bucket to reset (Attempt {attempt + 1}/4)...")
                time.sleep(60)
            else:
                print(f"   ⚠️ LLM Audit Error: {e}")
                return None

    print("🚨 CRITICAL: Daily Gemini API Quota (RPD) likely exhausted. Please wait until midnight PT or upgrade to Pay-As-You-Go.")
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
    print("🚀 STARTING NSS PIPELINE (STRICT 9 RPM PACING & 60s RETRY)")
    print("=========================================================\n")

    news_items = agent_1_fetch_news_search_api()
    success_count = 0

    print("\n🏭 [Agent 2: Entity Auditor] Auditing & Grounding Extracted News via Gemini 2.5...")
    for idx, item in enumerate(news_items, 1):
        print(f"\n[{idx}/{len(news_items)}] Processing Article: {item['title'][:60]}...")
        audit_result = agent_2_audit_entity_with_search(item["title"], item.get("snippet", ""))
        
        if audit_result:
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
                "p_description": f"Extracted via NSS Pipeline [{item.get('nss_target', 'NSS')}]: {item['title']}",
                "p_website_url": item["link"],
                "p_capabilities": audit_result.capabilities,
                "p_is_nss_champion": audit_result.is_nss_champion
            }

            try:
                supabase.rpc("agent_upsert_facility", payload).execute()
                success_count += 1
                print(f"   ✓ Upserted Facility: {audit_result.name} ({audit_result.state})")
            except Exception as e:
                print(f"   ⚠️ Database RPC Error for {audit_result.name}: {e}")

            # Ingest news article into nss_news_updates table in Supabase with canonical link
            try:
                news_row = {
                    "nss_target": item.get("nss_target", "INVESTMENT_RM500B"),
                    "date": item.get("date", "Recent"),
                    "title": item.get("title", ""),
                    "summary": item.get("snippet", item.get("title", "")),
                    "source_name": item.get("source", "Serper.dev News API"),
                    "source_url": item.get("link", ""),
                    "entity_linked": audit_result.name if audit_result else "Malaysian Semiconductor Industry",
                    "facility_slug": slug if audit_result else None
                }
                supabase.table("nss_news_updates").upsert(news_row, on_conflict="source_url").execute()
                print(f"   ✓ Ingested Canonical News Article to Supabase: {item['title'][:50]}...")
            except Exception as e:
                pass

        # Strict Pacing Delay: 6.5s delay at the very end of EVERY iteration guarantees max ~9 RPM (below 10 RPM ceiling)
        time.sleep(6.5)

    print(f"\n=========================================================")
    print(f"🎉 PIPELINE EXECUTION COMPLETE: {success_count} Facilities Mapped.")
    print("=========================================================")

if __name__ == "__main__":
    run_pipeline()