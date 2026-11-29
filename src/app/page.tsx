// src/app/page.tsx
// Server component: loads facilities once (ISR) and hands them to the client tracker.
import EcosystemTracker from '@/components/EcosystemTracker';
import { loadAgentStatus, loadFacilities } from '@/lib/data';

export const revalidate = 300;

export default async function Home() {
  const [result, status] = await Promise.all([loadFacilities(), loadAgentStatus()]);
  return (
    <EcosystemTracker
      initialFacilities={result.ok ? result.data : []}
      loadError={result.ok ? null : result.error}
      lastUpdated={status?.last_run ?? null}
    />
  );
}
