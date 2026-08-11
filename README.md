# 🇲🇾 Malaysian Semiconductor Ecosystem Tracker

An interactive spatial intelligence platform mapping the value chain of Malaysia's semiconductor ecosystem—inspired by the EU Chips Ecosystem Tracker and aligned with strategic targets under Malaysia's **National Semiconductor Strategy (NSS)** and **New Industrial Master Plan (NIMP) 2030**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat&logo=typescript)
![Mapbox](https://img.shields.io/badge/Mapbox_GL_JS-3.0-000000?style=flat&logo=mapbox)
![Supabase](https://img.shields.io/badge/Supabase-PostGIS-3FCF8E?style=flat&logo=supabase)

---

## ⚡ Key Features

- **Spatial Value-Chain Mapping:** Color-coded vector mapping for IC Design, Wafer Fabrication, OSAT/Packaging, ATE Equipment, Materials & Chemicals, R&D & Academia, and Data Center AI.
- **77+ High-Precision Domestic Facilities:** Tracking multi-site facilities down to building/unit level across Penang, Kulim (Kedah), Selangor, Melaka, Negeri Sembilan, Johor, Perak, Sarawak, and Kuala Lumpur.
- **Strict Malaysian Geofencing Engine:** Automated pipeline filters out non-domestic entities to preserve dataset integrity.
- **Multi-Site Corporate Tracking:** Supports multiple distinct physical sites per corporate parent (e.g., SkyeChip Penang @ Suntech vs SkyeChip Selangor @ PFCC Tower 4; Intel Bayan Lepas vs Intel Batu Kawan vs Intel Kulim).
- **Executive Analytics Bar (`StatsBar`):** Real-time KPI summary displaying visible facilities count, Domestic vs. Foreign MNC ownership ratio, and National Semiconductor Strategy (NSS) Champion alignment.
- **Interactive Facility Detail Drawer (`FacilityDetailDrawer`):** Dark glassmorphism slide-over panel displaying plant capabilities, workforce estimates, address details, and official links.
- **CSV Data Exporter:** One-click structured export of active map datasets for market analysis and policy research.
- **PostGIS Engine:** Native PostGIS spatial queries (`ST_SetSRID`, `ST_AsGeoJSON`) via Supabase RPC functions (`agent_upsert_facility`).

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, Lucide Icons.
- **Mapping:** Mapbox GL JS (`mapbox-gl`).
- **Database Layer:** Supabase (PostgreSQL with PostGIS extension enabled).
- **Data Ingestion Swarm:** Python pipeline (`agents/automated_pipeline.py`) using BeautifulSoup directory crawlers, `pydantic` validation, `google-genai` (Gemini API), and PostGIS RPC functions.

---

## 🏗️ System Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP ROUTER (UI)                      │
│  MapView Canvas  │  StatsBar  │  FilterPanel  │  DetailDrawer   │
└────────────────────────────────┬────────────────────────────────┘
                                 │ GeoJSON / REST API
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                 NEXT.JS ROUTE HANDLER (/api/facilities)         │
│               Executes PostGIS RPC Function via Supabase         │
└────────────────────────────────┬────────────────────────────────┘
                                 │ SQL Query
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                  SUPABASE POSTGRESQL + POSTGIS                  │
│   semiconductor_facilities Table (GEOGRAPHY POINT 4326)         │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started Locally

1. **Clone repository & install dependencies:**
   ```bash
   git clone https://github.com/ammrlhkm/my-chips-tracker.git
   cd my-chips-tracker
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-supabase-id>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1...
   ```

3. **Run local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Verify TypeScript compilation & production build:**
   ```bash
   npx tsc --noEmit && npm run build
   ```
