// src/components/map/MapView.tsx
// All Mapbox GL canvas work lives here (see CLAUDE.md). Rendered client-only.
'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Maximize } from 'lucide-react';
import { toFeatureCollection } from '@/lib/facilities';
import { FALLBACK_SEGMENT_COLOR, MALAYSIA_BOUNDS, SEGMENTS } from '@/lib/segments';
import { INDUSTRY_SEGMENTS, type IndustrySegment, type SemiconductorFacility } from '@/lib/types';

interface MapViewProps {
  facilities: SemiconductorFacility[];
  selectedSlug: string | null;
  /** Changing `nonce` re-triggers the fly-to even for the same slug. */
  flyTo: { slug: string; nonce: number } | null;
  onSelect: (slug: string) => void;
}

const SOURCE_ID = 'facilities';
const FIT_OPTIONS: mapboxgl.FitBoundsOptions = { padding: 40 };

const SEGMENT_COLOR_EXPRESSION: mapboxgl.ExpressionSpecification = [
  'match',
  ['get', 'segment'],
  ...INDUSTRY_SEGMENTS.flatMap((s) => [s, SEGMENTS[s].color]),
  FALLBACK_SEGMENT_COLOR,
] as unknown as mapboxgl.ExpressionSpecification;

function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function tooltipHtml(f: SemiconductorFacility): string {
  const seg = SEGMENTS[f.segment as IndustrySegment];
  const color = seg?.color ?? FALLBACK_SEGMENT_COLOR;
  const place = [f.industrial_zone, f.state].filter(Boolean).join(', ');
  return `
    <div style="font-family:var(--font-sans),system-ui,sans-serif;padding:8px 12px;background:#fff;border:1px solid #e2e8f0;border-radius:6px;box-shadow:0 4px 12px rgba(15,23,42,.1);max-width:260px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
        <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:${color}">${escapeHtml(seg?.label ?? f.segment)}</span>
        ${f.is_nss_champion ? '<span style="font-size:9px;font-weight:600;background:#f0fdf4;color:#166534;border:1px solid #bbf7d0;padding:1px 5px;border-radius:3px">NSS</span>' : ''}
      </div>
      <div style="font-size:13px;font-weight:600;color:#0f172a;line-height:1.25">${escapeHtml(f.name)}</div>
      ${f.parent_company && f.parent_company !== f.name ? `<div style="font-size:11px;color:#475569;margin-top:2px">${escapeHtml(f.parent_company)}</div>` : ''}
      <div style="font-size:11px;color:#64748b;margin-top:6px;border-top:1px solid #f1f5f9;padding-top:4px">${escapeHtml(place)}</div>
    </div>`;
}

export default function MapView({ facilities, selectedSlug, flyTo, onSelect }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const bySlugRef = useRef(new Map<string, SemiconductorFacility>());
  const onSelectRef = useRef(onSelect);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    bySlugRef.current = new Map(facilities.map((f) => [f.slug, f]));
  }, [facilities]);

  // Initialise the map once.
  useEffect(() => {
    if (!token || !containerRef.current || mapRef.current) return;
    mapboxgl.accessToken = token;

    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: 'mapbox://styles/mapbox/light-v11',
        bounds: MALAYSIA_BOUNDS,
        fitBoundsOptions: FIT_OPTIONS,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        maxPitch: 0,
        cooperativeGestures: false,
      });
    } catch (err) {
      // Mapbox constructor throws synchronously (e.g. no WebGL); surface it once.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(err instanceof Error ? err.message : 'Failed to initialise the map.');
      return;
    }
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new mapboxgl.ScaleControl({ unit: 'metric' }), 'bottom-right');

    map.on('error', (e) => {
      const status = (e.error as unknown as { status?: number })?.status;
      if (status === 401 || e.error?.message?.includes('Unauthorized')) {
        setError('Invalid Mapbox access token. Check NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN.');
      } else {
        console.error('[MapView]', e.error);
      }
    });

    map.on('load', () => {
      map.addSource(SOURCE_ID, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
        cluster: true,
        clusterMaxZoom: 9,
        clusterRadius: 45,
        promoteId: 'slug',
      });

      map.addLayer({
        id: 'clusters',
        type: 'circle',
        source: SOURCE_ID,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': 'rgba(30, 58, 138, 0.85)',
          'circle-radius': ['step', ['get', 'point_count'], 15, 5, 20, 15, 26],
          'circle-stroke-width': 6,
          'circle-stroke-color': 'rgba(30, 58, 138, 0.18)',
        },
      });

      map.addLayer({
        id: 'cluster-count',
        type: 'symbol',
        source: SOURCE_ID,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
          'text-size': 12,
        },
        paint: { 'text-color': '#ffffff' },
      });

      map.addLayer({
        id: 'facility-selected',
        type: 'circle',
        source: SOURCE_ID,
        filter: ['==', ['get', 'slug'], ''],
        paint: {
          'circle-color': 'transparent',
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 11, 12, 18, 15, 24],
          'circle-stroke-width': 3,
          'circle-stroke-color': '#0f172a',
        },
      });

      map.addLayer({
        id: 'facility-points',
        type: 'circle',
        source: SOURCE_ID,
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': SEGMENT_COLOR_EXPRESSION,
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 5.5, 8, 7.5, 12, 11, 15, 15],
          'circle-stroke-width': ['case', ['boolean', ['feature-state', 'hover'], false], 3, 1.5],
          'circle-stroke-color': '#ffffff',
        },
      });

      map.on('click', 'clusters', (e) => {
        const feature = e.features?.[0];
        if (!feature) return;
        const source = map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource;
        source.getClusterExpansionZoom(feature.properties?.cluster_id, (err, zoom) => {
          if (err) return;
          map.easeTo({
            center: (feature.geometry as GeoJSON.Point).coordinates as [number, number],
            zoom: (zoom ?? 10) + 0.5,
            duration: 700,
          });
        });
      });

      let hoveredSlug: string | null = null;
      const clearHover = () => {
        if (hoveredSlug) map.setFeatureState({ source: SOURCE_ID, id: hoveredSlug }, { hover: false });
        hoveredSlug = null;
        popupRef.current?.remove();
        popupRef.current = null;
        map.getCanvas().style.cursor = '';
      };

      map.on('mousemove', 'facility-points', (e) => {
        const slug = e.features?.[0]?.properties?.slug as string | undefined;
        const facility = slug ? bySlugRef.current.get(slug) : undefined;
        if (!slug || !facility || slug === hoveredSlug) return;
        clearHover();
        hoveredSlug = slug;
        map.setFeatureState({ source: SOURCE_ID, id: slug }, { hover: true });
        map.getCanvas().style.cursor = 'pointer';
        popupRef.current = new mapboxgl.Popup({ closeButton: false, closeOnClick: false, offset: 12, className: 'facility-tooltip' })
          .setLngLat([facility.longitude, facility.latitude])
          .setHTML(tooltipHtml(facility))
          .addTo(map);
      });
      map.on('mouseleave', 'facility-points', clearHover);

      map.on('click', 'facility-points', (e) => {
        const slug = e.features?.[0]?.properties?.slug as string | undefined;
        if (slug) onSelectRef.current(slug);
      });

      for (const layer of ['clusters']) {
        map.on('mouseenter', layer, () => (map.getCanvas().style.cursor = 'pointer'));
        map.on('mouseleave', layer, () => (map.getCanvas().style.cursor = ''));
      }

      setLoaded(true);
    });

    // Keep the canvas sized to its container (sidebar collapse, window resize).
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
      setLoaded(false);
    };
  }, [token]);

  // Push filtered data into the source.
  useEffect(() => {
    if (!loaded) return;
    const source = mapRef.current?.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource | undefined;
    source?.setData(toFeatureCollection(facilities));
  }, [facilities, loaded]);

  // Highlight ring for the selected facility.
  useEffect(() => {
    if (!loaded) return;
    mapRef.current?.setFilter('facility-selected', [
      'all',
      ['!', ['has', 'point_count']],
      ['==', ['get', 'slug'], selectedSlug ?? ''],
    ]);
  }, [selectedSlug, loaded]);

  useEffect(() => {
    if (!loaded || !flyTo) return;
    const f = bySlugRef.current.get(flyTo.slug);
    if (f) mapRef.current?.flyTo({ center: [f.longitude, f.latitude], zoom: 13, speed: 1.4, essential: true });
  }, [flyTo, loaded]);

  if (!token) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-lg border border-amber-300 bg-amber-50 p-5">
          <h3 className="mb-1 font-semibold text-amber-900">Mapbox token required</h3>
          <p className="text-sm text-slate-700">
            Set <code className="rounded bg-white px-1 font-mono text-xs">NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in{' '}
            <code className="rounded bg-white px-1 font-mono text-xs">.env.local</code> to enable the map.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" aria-label="Map of semiconductor facilities in Malaysia" />

      {loaded && (
        <button
          type="button"
          onClick={() => mapRef.current?.fitBounds(MALAYSIA_BOUNDS, { ...FIT_OPTIONS, duration: 900 })}
          className="absolute right-12 top-2.5 flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs hover:bg-slate-50"
          title="Fit all of Malaysia"
        >
          <Maximize size={13} />
          <span>Fit Malaysia</span>
        </button>
      )}

      {loaded && facilities.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-center">
          <div className="rounded-md border border-slate-200 bg-white/95 px-3 py-2 text-xs text-slate-600 shadow-sm">
            No facilities match the current filters.
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 p-6 text-center backdrop-blur-sm">
          <div role="alert" className="max-w-md rounded-lg border border-rose-300 bg-white p-5 shadow-md">
            <h3 className="mb-1 font-semibold text-rose-800">Map failed to load</h3>
            <p className="text-sm text-slate-600">{error}</p>
          </div>
        </div>
      )}

      {!loaded && !error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-50/70 text-sm text-slate-500">
          Loading ecosystem map…
        </div>
      )}
    </div>
  );
}
