// src/components/careers/CareerRoadmap.tsx
// /careers: sector tracks (IC design first) → stages with skills, published salary
// figures per role, a salary-range chart, live openings and sources.
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Briefcase, ExternalLink, GraduationCap, Info, MapPin } from 'lucide-react';
import { cn } from '@/lib/cn';
import { SEGMENTS } from '@/lib/segments';
import { fetchJobs, postedLabel } from '@/lib/jobs';
import { BENCHMARKS, jobstreetUrl, SOURCES, stageRange, TRACKS, type CareerTrack, type SourceId } from '@/data/careers';
import type { JobPosting } from '@/lib/types';

interface CareerRoadmapProps {
  countBySegment: Record<string, number>;
  segmentsByDomain: Record<string, string[]>;
}

const AXIS_MAX = 12000;
const TICKS = [0, 3000, 6000, 9000, 12000];
const PROFESSIONALS_MEDIAN = BENCHMARKS[0].value;
const rm = (n: number) => `RM${n.toLocaleString('en-MY')}`;
const pct = (n: number) => `${(Math.min(n, AXIS_MAX) / AXIS_MAX) * 100}%`;

function Cite({ id }: { id: SourceId }) {
  return (
    <a href={`#src-${id}`} className="align-super text-[10px] text-accent hover:underline" aria-label={`Source: ${SOURCES[id].name}`}>
      [{Object.keys(SOURCES).indexOf(id) + 1}]
    </a>
  );
}

/** One range bar per stage on a shared RM axis; dots are the published role figures. */
function SalaryChart({ track }: { track: CareerTrack }) {
  return (
    <figure className="glass rounded-2xl p-4 sm:p-5">
      <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">Typical monthly salary by stage</span>
        <span className="text-[11px] text-subtle">
          Bar = range of the roles’ typical salaries · dot = one role · dashed line = all professionals’ median
        </span>
      </figcaption>
      <div className="space-y-4">
        {track.stages.map((stage) => {
          const [lo, hi] = stageRange(stage);
          return (
            <div key={stage.title} className="grid grid-cols-1 gap-1 sm:grid-cols-[11rem_1fr_9.5rem] sm:items-center sm:gap-3">
              <div className="text-xs font-medium text-fg">{stage.title}</div>
              <div className="relative h-6" role="img" aria-label={`${stage.title}: ${rm(lo)} to ${rm(hi)} per month`}>
                <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-line" />
                <div
                  className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full bg-accent/35"
                  style={{ left: pct(lo), width: `max(10px, calc(${pct(hi)} - ${pct(lo)}))` }}
                />
                {stage.roles.map((role) => (
                  <span
                    key={role.role}
                    title={`${role.role}: ${rm(role.rm)}${role.proxy ? ' (closest published role)' : ''}`}
                    className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-app bg-accent"
                    style={{ left: pct(role.rm) }}
                  />
                ))}
                <span className="absolute inset-y-0 border-l border-dashed border-muted/60" style={{ left: pct(PROFESSIONALS_MEDIAN) }} aria-hidden="true" />
              </div>
              <div className="font-mono text-xs tabular-nums text-muted sm:text-right">
                {lo === hi ? rm(lo) : `${rm(lo)}–${rm(hi)}`}
              </div>
            </div>
          );
        })}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[11rem_1fr_9.5rem]">
          <span className="hidden sm:block" />
          <div className="relative h-4 text-[10px] text-subtle">
            {TICKS.map((t) => (
              <span key={t} className="absolute -translate-x-1/2 tabular-nums" style={{ left: pct(t) }}>
                {t === 0 ? 'RM0' : `${t / 1000}k`}
              </span>
            ))}
          </div>
          <span className="hidden sm:block" />
        </div>
      </div>
    </figure>
  );
}

function Openings({ track, segmentsByDomain }: { track: CareerTrack; segmentsByDomain: Record<string, string[]> }) {
  const [jobs, setJobs] = useState<(JobPosting & { company: string })[] | null>(null);

  useEffect(() => {
    fetchJobs()
      .then((data) =>
        setJobs(
          Object.values(data.companies).flatMap((c) =>
            c.domains.some((d) => (segmentsByDomain[d] ?? []).some((s) => track.segments.includes(s as never)))
              ? c.jobs.filter((j) => track.jobKeywords.test(j.title)).map((j) => ({ ...j, company: c.name }))
              : [],
          ),
        ),
      )
      .catch(() => setJobs([]));
  }, [track, segmentsByDomain]);

  if (!jobs) return null;
  const newest = [...jobs].sort((a, b) => (b.posted ?? '').localeCompare(a.posted ?? '')).slice(0, 6);
  return (
    <section className="glass rounded-2xl p-4 sm:p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Briefcase size={16} className="text-accent" /> Openings now
        <span className="text-xs font-normal text-subtle">
          {jobs.length} {track.name} role{jobs.length === 1 ? '' : 's'} at mapped companies’ own job boards
        </span>
      </h3>
      {newest.length === 0 ? (
        <p className="text-xs text-subtle">No matching openings listed today.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {newest.map((j) => (
            <li key={j.url}>
              <a href={j.url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-line px-3 py-2 hover:bg-panel-2">
                <span className="line-clamp-1 text-xs font-medium text-fg">{j.title}</span>
                <span className="mt-0.5 block truncate text-[11px] text-subtle">
                  {j.company} · {j.location}
                  {postedLabel(j.posted) && ` · ${postedLabel(j.posted)}`}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <Link href="/" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
        All openings in the Jobs tab on the map
      </Link>
    </section>
  );
}

export default function CareerRoadmap({ countBySegment, segmentsByDomain }: CareerRoadmapProps) {
  const [trackId, setTrackId] = useState(TRACKS[0].id);
  const track = TRACKS.find((t) => t.id === trackId) ?? TRACKS[0];

  // Deep link: /careers#wafer-fab
  useEffect(() => {
    const sync = () => {
      const fromHash = window.location.hash.slice(1);
      if (TRACKS.some((t) => t.id === fromHash)) setTrackId(fromHash);
    };
    // Sync from the URL (external system) on load and on hash changes.
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const choose = (id: string) => {
    setTrackId(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  const companies = useMemo(() => track.segments.reduce((n, s) => n + (countBySegment[s] ?? 0), 0), [track, countBySegment]);

  return (
    <div className="min-h-dvh overflow-y-auto bg-app text-fg">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:py-10">
        <header className="space-y-3">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent">
            <ArrowLeft size={14} /> Back to the map
          </Link>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl">
            <GraduationCap className="text-accent" /> Semiconductor career roadmap
          </h1>
          <p className="max-w-3xl text-sm text-muted">
            How careers progress in Malaysia’s chip industry, what each stage involves, and what the published statistics say about pay. Salaries are
            monthly, in ringgit, and every figure links to its source.
          </p>
        </header>

        <section aria-label="Official wage benchmarks" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {BENCHMARKS.map((b) => (
            <div key={b.label} className="glass rounded-xl p-3">
              <div className="font-mono text-lg font-semibold tabular-nums text-accent">
                {rm(b.value)}
                <Cite id={b.source} />
              </div>
              <div className="text-xs font-medium text-fg">{b.label}</div>
              <div className="text-[11px] text-subtle">{b.note}</div>
            </div>
          ))}
        </section>

        <nav className="flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label="Career tracks">
          {TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === track.id}
              onClick={() => choose(t.id)}
              className={cn(
                '-mb-px shrink-0 border-b-2 px-3 pb-2 text-sm font-medium',
                t.id === track.id ? 'border-accent text-accent' : 'border-transparent text-subtle hover:text-fg',
              )}
            >
              {t.name}
            </button>
          ))}
        </nav>

        <section className="space-y-4" role="tabpanel" aria-label={track.name}>
          <div className="glass rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              {track.segments.map((s) => (
                <span key={s} className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-[11px] text-muted">
                  <span className="h-2 w-2 rounded-full" style={{ background: SEGMENTS[s].color }} /> {SEGMENTS[s].label}
                </span>
              ))}
              <Link href="/" className="flex items-center gap-1 text-[11px] text-accent hover:underline">
                <MapPin size={12} /> {companies} sites on the map
              </Link>
            </div>
            <p className="mt-3 text-sm text-fg">{track.tagline}</p>
            <p className="mt-2 text-xs text-muted">
              <strong className="font-semibold text-fg">Education:</strong> {track.education}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {track.specialisations.map((s) => (
                <span key={s} className="rounded-md bg-panel-2 px-2 py-1 text-[11px] text-muted">
                  {s}
                </span>
              ))}
            </div>
          </div>

          <SalaryChart track={track} />

          <ol className="space-y-3">
            {track.stages.map((stage, i) => {
              const [lo, hi] = stageRange(stage);
              return (
                <li key={stage.title} className="glass relative rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-fg">{i + 1}</span>
                      {stage.title}
                      <span className="text-xs font-normal text-subtle">{stage.years}</span>
                    </h3>
                    <span className="font-mono text-sm tabular-nums text-accent">
                      {lo === hi ? rm(lo) : `${rm(lo)} – ${rm(hi)}`}
                      <span className="text-[11px] text-subtle"> /month</span>
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted">{stage.what}</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-subtle">Skills</div>
                      <ul className="flex flex-wrap gap-1">
                        {stage.skills.map((s) => (
                          <li key={s} className="rounded bg-panel-2 px-1.5 py-0.5 text-[11px] text-muted">
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-subtle">Published typical salary</div>
                      <ul className="divide-y divide-line rounded-lg border border-line">
                        {stage.roles.map((role) => (
                          <li key={role.role} className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs">
                            <a href={jobstreetUrl(role.slug)} target="_blank" rel="noopener noreferrer" className="text-fg hover:text-accent hover:underline">
                              {role.role}
                              {role.proxy && <span className="ml-1 text-[10px] text-subtle">(closest published role)</span>}
                            </a>
                            <span className="shrink-0 font-mono tabular-nums text-muted">
                              {rm(role.rm)}
                              <Cite id="jobstreet" />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {stage.note && (
                    <p className="mt-2 text-[11px] text-subtle">
                      {stage.note.text}
                      <Cite id={stage.note.source} />
                    </p>
                  )}
                </li>
              );
            })}
          </ol>

          {track.pathways && (
            <section className="glass rounded-2xl p-4 sm:p-5">
              <h3 className="mb-2 text-sm font-semibold">Ways in</h3>
              <ul className="list-disc space-y-1 pl-5 text-xs text-muted">
                {track.pathways.map((p) => (
                  <li key={p.text}>
                    {p.text}
                    <Cite id={p.source} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Openings track={track} segmentsByDomain={segmentsByDomain} />
        </section>

        <section className="space-y-2 border-t border-line pt-5 text-xs text-muted" aria-labelledby="sources">
          <h2 id="sources" className="flex items-center gap-1.5 text-sm font-semibold text-fg">
            <Info size={15} className="text-accent" /> Sources and how to read the figures
          </h2>
          <ol className="list-decimal space-y-2 pl-5">
            {Object.values(SOURCES).map((s) => (
              <li key={s.id} id={`src-${s.id}`}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-fg hover:text-accent hover:underline">
                  {s.name} <ExternalLink size={11} className="inline" />
                </a>{' '}
                ({s.asOf}). {s.detail}
              </li>
            ))}
          </ol>
          <p>
            Stage ranges are the lowest and highest typical salary among the roles listed for that stage, not a survey of each stage. No public
            Malaysian statistic exists for specific IC-design titles (RTL, verification, physical design); those stages use the closest published
            roles, marked “closest published role”. Recruiter salary guides (Hays, Michael Page) require sign-up and are not used. Actual pay varies
            with company, location, experience and bonuses.
          </p>
        </section>
      </div>
    </div>
  );
}
