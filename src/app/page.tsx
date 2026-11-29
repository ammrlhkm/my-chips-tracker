// src/app/page.tsx
// Server component: loads facilities at build time and hands them to the client tracker.
// Fully static: data only changes when the news agent commits, which triggers a rebuild.
import EcosystemTracker from '@/components/EcosystemTracker';
import { loadAgentStatus, loadFacilities, loadNssTargets } from '@/lib/data';

export default async function Home() {
  const [result, status, nssTargets] = await Promise.all([loadFacilities(), loadAgentStatus(), loadNssTargets()]);
  return (
    <EcosystemTracker
      initialFacilities={result.ok ? result.data : []}
      loadError={result.ok ? null : result.error}
      lastUpdated={status?.last_run ?? null}
      nssTargets={nssTargets}
    />
  );
}
