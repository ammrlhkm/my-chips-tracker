// src/app/page.tsx
// Server component: loads facilities once (ISR) and hands them to the client tracker.
import EcosystemTracker from '@/components/EcosystemTracker';
import { loadFacilities } from '@/lib/data';

export const revalidate = 300;

export default async function Home() {
  const result = await loadFacilities();
  return (
    <EcosystemTracker
      initialFacilities={result.ok ? result.data : []}
      loadError={result.ok ? null : result.error}
    />
  );
}
