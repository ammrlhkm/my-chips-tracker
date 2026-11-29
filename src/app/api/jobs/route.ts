// src/app/api/jobs/route.ts
// GET /api/jobs → JobsData (careers pages + Malaysian openings). Static per deploy;
// the client loads it on demand (drawer / Jobs tab) so pages stay light.
import { NextResponse } from 'next/server';
import { loadJobs } from '@/lib/data';

export const dynamic = 'force-static';

export async function GET() {
  return NextResponse.json(await loadJobs());
}
