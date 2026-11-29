# 🇲🇾 Malaysian Semiconductor Ecosystem Tracker

**Live site: [my-chips-tracker-xday.vercel.app](https://my-chips-tracker-xday.vercel.app)**

An interactive map of Malaysia's semiconductor industry (IC design, wafer fabs, packaging and test, equipment, materials, R&D and AI data centres), tracked against the **National Semiconductor Strategy (NSS)**.

> Independent project. Not affiliated with MITI, MIDA or the NSS secretariat.

## Features

- **Map** of 100+ facilities, coloured by industry segment
- **Search and filters** by segment, ownership, state and NSS-champion status
- **Facility details**: capabilities, workforce, related news, nearby sites and a shareable link
- **NSS targets** with progress and verified press releases
- **News feed**, updated automatically from MIDA and Malaysian and trade press
- **Insights** charts and **CSV export**
- Dark and light themes, works on mobile

## How it stays up to date

Every 6 hours a GitHub Actions job (`.github/workflows/ingestion-cron.yml`) reads the latest news, links articles to facilities on the map, and commits the results to `data/`. Vercel then redeploys the site automatically. It is completely free, with no API keys required.

## Run it locally

```bash
git clone https://github.com/ammrlhkm/my-chips-tracker.git
cd my-chips-tracker
npm install
cp .env.example .env.local   # add your Mapbox public token
npm run dev                  # http://localhost:3000
```

Run the news agent by hand (optional):

```bash
pip install -r agents/requirements.txt
python agents/automated_pipeline.py --dry-run --limit 10
```

## Project layout

| Path | Contents |
| --- | --- |
| `src/` | Next.js app: pages, API routes, map and UI components |
| `data/` | Facility list and news collected by the agent (JSON) |
| `agents/` | Python news agent |
| `config/news-sources.json` | News sources the agent reads |

**Built with** Next.js, TypeScript, Tailwind CSS, Mapbox GL JS and Python.

Contributors using AI coding agents should read `CLAUDE.md`.
