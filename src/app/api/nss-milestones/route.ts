// src/app/api/nss-milestones/route.ts
// GET /api/nss-milestones → NSS headline targets with merged news updates.
import { NextResponse } from 'next/server';
import { loadNssTargets } from '@/lib/data';
import type { ApiError, NSSHeadlineTarget } from '@/lib/types';

export const revalidate = 600;

export async function GET(): Promise<NextResponse<NSSHeadlineTarget[] | ApiError>> {
  try {
    const targets = await loadNssTargets();
    return NextResponse.json(targets, {
      headers: { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' },
    });
  } catch (err) {
    console.error('[GET /api/nss-milestones]', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
