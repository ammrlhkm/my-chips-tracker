// src/app/api/facilities/route.ts
// GET /api/facilities → GeoJSON FeatureCollection of all mapped facilities.
import { NextResponse } from 'next/server';
import { loadFacilities } from '@/lib/data';
import { toFeatureCollection } from '@/lib/facilities';
import type { ApiError, FacilityFeatureCollection } from '@/lib/types';

// Static: generated at build time (data changes only via a commit + redeploy).
export const dynamic = 'force-static';

export async function GET(): Promise<NextResponse<FacilityFeatureCollection | ApiError>> {
  try {
    const result = await loadFacilities();
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(toFeatureCollection(result.data));
  } catch (err) {
    console.error('[GET /api/facilities]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
