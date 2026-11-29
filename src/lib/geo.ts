// src/lib/geo.ts
import type { SemiconductorFacility } from './types';

/** Great-circle distance in kilometres. */
export function haversineKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number {
  const rad = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * rad;
  const dLng = (b.longitude - a.longitude) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function nearbyFacilities(
  all: SemiconductorFacility[],
  origin: SemiconductorFacility,
  radiusKm = 10,
  limit = 6,
): { facility: SemiconductorFacility; km: number }[] {
  return all
    .filter((f) => f.slug !== origin.slug)
    .map((f) => ({ facility: f, km: haversineKm(origin, f) }))
    .filter((x) => x.km <= radiusKm)
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}
