---
name: careers-roadmap
description: The /careers page (career roadmap and salary statistics for IC design, wafer fab, packaging & test, equipment and data centres in Malaysia). Use when updating salary figures, adding a track/stage/role, or changing the roadmap UI.
---

# Careers roadmap

## Files
- `src/data/careers.ts`: `SOURCES`, `BENCHMARKS` (official context tiles), `TRACKS` (segments, tagline, education, specialisations, `jobKeywords`, stages with skills and `roles[]`, optional `pathways`). `stageRange()` = min–max of the stage's role figures.
- `src/components/careers/CareerRoadmap.tsx` (client): tabs, `SalaryChart`, stage cards, `Openings` (from `/api/jobs`, company must have a site in the track's segments AND title must match `jobKeywords`), sources list with `[n]` citations.
- `src/app/careers/page.tsx` (static server page): metadata, counts by segment, domain → segments map.

## Salary rules (strict)
- **Every RM figure must be a published statistic with a source in `SOURCES`.** Never estimate, average or interpolate. A stage range is only the spread of its listed roles.
- Role figures = JobStreet "typical monthly salary" (`my.jobstreet.com/career-advice/role/<slug>/salary`), based on employer-disclosed ranges in job ads, all industries. The headline number is JS-rendered on each role's own page; the reliable text source is the "Typical monthly salary" shown in other pages' related-career boxes. Record the slug.
- No public statistic exists for specific IC-design titles (RTL / verification / physical design): JobStreet 404s those slugs; Hays and Michael Page guides are behind sign-up; Robert Walters 403, Randstad 404. Use the closest published role with `proxy: true` (shown as "closest published role").
- Official context: DOSM Salaries & Wages Survey (MASCO major groups and MSIC sections only; no division 26 or engineer sub-groups), DOSM formal wages (`electrical_electronic` sub-sector, includes bonuses), MIDA (MRI3 graduates > RM4,000).
- When refreshing: update figures and every `asOf`, keep the sources list accurate, re-check that each slug still resolves.

## Changelog
- 2026-11-29: Created with 5 tracks (IC design first), JobStreet Nov 2026 figures, DOSM 2025 / June 2026 benchmarks and MIDA sources.
