// src/components/map/MapView.tsx
// All Mapbox GL canvas work lives here (see CLAUDE.md). Rendered client-only.
'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Globe2, Maximize } from 'lucide-react';
import { toFeatureCollection } from '@/lib/facilities';
import { FALLBACK_SEGMENT_COLOR, MALAYSIA_BOUNDS, SEGMENTS } from '@/lib/segments';
import type { Theme } from '@/lib/theme';
import { INDUSTRY_SEGMENTS, type IndustrySegment, type SemiconductorFacility } from '@/lib/types';

interface MapViewProps {
  facilities: SemiconductorFacility[];
  selectedSlug: string | null;
  /** Changing `nonce` re-triggers the fly-to even for the same slug. */
  flyTo: { slug: string; nonce: number } | null;
  onSelect: (slug: string) => void;
  theme: Theme;
  /** Screen-space padding (px) covered by floating panels, so fits/fly-tos land in the visible area. */
  padding: { top: number; bottom: number; left: number; right: number };
}

const SOURCE_ID = 'facilities';
const STYLES: Record<Theme, string> = {
  dark: 'mapbox://styles/mapbox/dark-v11',
  light: 'mapbox://styles/mapbox/light-v11',
};
/** Most facilities are on the peninsula; open there, "Malaysia" shows Sabah/Sarawak too. */
const PENINSULA_BOUNDS: [[number, number], [number, number]] = [
  [99.6, 1.2],
  [104.4, 6.6],
];

const SEGMENT_COLOR_EXPRESSION = [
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
    <div style="font-family:var(--font-sans),system-ui,sans-serif;padding:10px 12px;background:var(--glass);backdrop-filter:blur(14px);border:1px solid var(--line);border-left:3px solid ${color};border-radius:10px;box-shadow:var(--shadow);max-width:260px;color:var(--fg)">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">
        <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)">${escapeHtml(seg?.label ?? f.segment)}</span>
        ${f.is_nss_champion ? '<span style="font-size:9px;font-weight:700;color:var(--good);border:1px solid currentColor;padding:0 5px;border-radius:999px">NSS</span>' : ''}
      </div>
      <div style="font-size:13px;font-weight:600;line-height:1.3">${escapeHtml(f.name)}</div>
      <div style="font-size:11px;color:var(--muted);margin-top:4px">${escapeHtml(place)}</div>
    </div>`;
}

function addLayers(map: mapboxgl.Map, theme: Theme): void {
  const dark = theme === 'dark';
  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] },
    cluster: true,
    clusterMaxZoom: 9,
    clusterRadius: 42,
    promoteId: 'slug',
  });

  // Cluster: soft gold halo + glass disc + count.
  map.addLayer({
    id: 'cluster-halo',
    type: 'circle',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': dark ? '#fbbf24' : '#d97706',
      'circle-opacity': dark ? 0.16 : 0.14,
      'circle-blur': 0.6,
      'circle-radius': ['step', ['get', 'point_count'], 26, 5, 32, 15, 40, 40, 48],
    },
  });
  map.addLayer({
    id: 'clusters',
    type: 'circle',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': dark ? '#0c1220' : '#ffffff',
      'circle-opacity': 0.92,
      'circle-radius': ['step', ['get', 'point_count'], 15, 5, 19, 15, 24, 40, 29],
      'circle-stroke-width': 2,
      'circle-stroke-color': dark ? '#fbbf24' : '#d97706',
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
      'text-size': 13,
      'text-allow-overlap': true,
    },
    paint: { 'text-color': dark ? '#fde68a' : '#92400e' },
  });

  // Facility: coloured glow underneath a crisp dot.
  map.addLayer({
    id: 'facility-glow',
    type: 'circle',
    source: SOURCE_ID,
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': SEGMENT_COLOR_EXPRESSION,
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 12, 10, 18, 15, 30],
      'circle-blur': 1,
      'circle-opacity': dark ? 0.55 : 0.3,
    },
  });
  map.addLayer({
    id: 'facility-selected',
    type: 'circle',
    source: SOURCE_ID,
    filter: ['==', ['get', 'slug'], ''],
    paint: {
      'circle-color': 'transparent',
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 12, 12, 19, 15, 25],
      'circle-stroke-width': 2.5,
      'circle-stroke-color': dark ? '#ffffff' : '#0f172a',
    },
  });
  map.addLayer({
    id: 'facility-points',
    type: 'circle',
    source: SOURCE_ID,
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': SEGMENT_COLOR_EXPRESSION,
      // `zoom` must be the top-level input, so the hover scale lives inside each stop.
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        ...[[5, 5], [8, 6.5], [12, 9.5], [15, 13]].flatMap(([z, r]) => [
          z,
          ['case', ['boolean', ['feature-state', 'hover'], false], r * 1.35, r],
        ]),
      ] as unknown as mapboxgl.ExpressionSpecification,
      'circle-stroke-width': 1.5,
      'circle-stroke-color': dark ? 'rgba(255,255,255,0.85)' : '#ffffff',
    },
  });
}

export default function MapView({ facilities, selectedSlug, flyTo, onSelect, theme, padding }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const bySlugRef = useRef(new Map<string, SemiconductorFacility>());
  const facilitiesRef = useRef(facilities);
  const selectedRef = useRef(selectedSlug);
  const onSelectRef = useRef(onSelect);
  const paddingRef = useRef(padding);
  const themeRef = useRef(theme);
  const [ready, setReady] = useState(false); // style + layers present
  const [error, setError] = useState<string | null>(null);
  const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

  useEffect(() => {
    onSelectRef.current = onSelect;
    paddingRef.current = padding;
  }, [onSelect, padding]);

  useEffect(() => {
    facilitiesRef.current = facilities;
    bySlugRef.current = new Map(facilities.map((f) => [f.slug, f]));
  }, [facilities]);

  useEffect(() => {
    selectedRef.current = selectedSlug;
  }, [selectedSlug]);

  // Initialise once.
  useEffect(() => {
    if (!token || !containerRef.current || mapRef.current) return;
    mapboxgl.accessToken = token;

    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: STYLES[themeRef.current],
        bounds: PENINSULA_BOUNDS,
        fitBoundsOptions: { padding: paddingRef.current },
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        maxPitch: 0,
        attributionControl: false,
      });
    } catch (err) {
      // Mapbox throws synchronously (e.g. no WebGL); surface it once.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(err instanceof Error ? err.message : 'Failed to initialise the map.');
      return;
    }
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    map.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right');
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'bottom-right');

    map.on('error', (e) => {
      const status = (e.error as unknown as { status?: number })?.status;
      if (status === 401 || e.error?.message?.includes('Unauthorized')) {
        setError('Invalid Mapbox access token. Check NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN.');
      } else {
        console.error('[MapView]', e.error);
      }
    });

    // (Re)build layers every time a style loads (initial load and theme switches).
    map.on('style.load', () => {
      addLayers(map, themeRef.current);
      (map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource).setData(toFeatureCollection(facilitiesRef.current));
      map.setFilter('facility-selected', ['all', ['!', ['has', 'point_count']], ['==', ['get', 'slug'], selectedRef.current ?? '']]);
      setReady(true);
    });

    map.on('click', 'clusters', (e) => {
      const feature = e.features?.[0];
      if (!feature) return;
      (map.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource).getClusterExpansionZoom(feature.properties?.cluster_id, (err, zoom) => {
        if (err) return;
        map.easeTo({
          center: (feature.geometry as GeoJSON.Point).coordinates as [number, number],
          zoom: (zoom ?? 10) + 0.5,
          duration: 700,
          padding: paddingRef.current,
        });
      });
    });

    let hoveredSlug: string | null = null;
    const clearHover = () => {
      if (hoveredSlug && map.getSource(SOURCE_ID)) map.setFeatureState({ source: SOURCE_ID, id: hoveredSlug }, { hover: false });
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
      popupRef.current = new mapboxgl.Popup({ closeButton: false, closeOnClick: false, offset: 14, className: 'facility-tooltip' })
        .setLngLat([facility.longitude, facility.latitude])
        .setHTML(tooltipHtml(facility))
        .addTo(map);
    });
    map.on('mouseleave', 'facility-points', clearHover);
    map.on('click', 'facility-points', (e) => {
      const slug = e.features?.[0]?.properties?.slug as string | undefined;
      if (slug) onSelectRef.current(slug);
    });
    map.on('mouseenter', 'clusters', () => (map.getCanvas().style.cursor = 'pointer'));
    map.on('mouseleave', 'clusters', () => (map.getCanvas().style.cursor = ''));

    const observer = new ResizeObserver(() => map.resize());
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, [token]);

  // Theme switch → swap basemap; layers are re-added on 'style.load'.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || themeRef.current === theme) return;
    themeRef.current = theme;
    map.setStyle(STYLES[theme]);
  }, [theme]);

  useEffect(() => {
    if (!ready) return;
    (mapRef.current?.getSource(SOURCE_ID) as mapboxgl.GeoJSONSource | undefined)?.setData(toFeatureCollection(facilities));
  }, [facilities, ready]);

  useEffect(() => {
    if (!ready || !mapRef.current?.getLayer('facility-selected')) return;
    mapRef.current.setFilter('facility-selected', ['all', ['!', ['has', 'point_count']], ['==', ['get', 'slug'], selectedSlug ?? '']]);
  }, [selectedSlug, ready]);

  useEffect(() => {
    if (!ready || !flyTo) return;
    const f = bySlugRef.current.get(flyTo.slug);
    if (f) mapRef.current?.flyTo({ center: [f.longitude, f.latitude], zoom: 13, speed: 1.4, essential: true, padding: paddingRef.current });
  }, [flyTo, ready]);

  if (!token) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center">
        <div className="glass max-w-md rounded-2xl p-5">
          <h3 className="mb-1 font-semibold text-accent">Mapbox token required</h3>
          <p className="text-sm text-muted">
            Set <code className="rounded bg-panel-2 px-1 font-mono text-xs">NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in{' '}
            <code className="rounded bg-panel-2 px-1 font-mono text-xs">.env.local</code> to enable the map.
          </p>
        </div>
      </div>
    );
  }

  const fit = (bounds: [[number, number], [number, number]]) =>
    mapRef.current?.fitBounds(bounds, { padding: paddingRef.current, duration: 900 });

  return (
    <div className="absolute inset-0">
      <div ref={containerRef} className="h-full w-full" aria-label="Map of semiconductor facilities in Malaysia" />

      {ready && (
        <div className="absolute flex flex-col gap-1.5" style={{ right: 10, bottom: 128 }}>
          <button type="button" onClick={() => fit(PENINSULA_BOUNDS)} className="glass flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-fg" title="Fit Peninsular Malaysia" aria-label="Fit Peninsular Malaysia">
            <Maximize size={15} />
          </button>
          <button type="button" onClick={() => fit(MALAYSIA_BOUNDS)} className="glass flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:text-fg" title="Show all of Malaysia (incl. Sabah & Sarawak)" aria-label="Show all of Malaysia">
            <Globe2 size={15} />
          </button>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-app/80 p-6 text-center backdrop-blur-sm">
          <div role="alert" className="glass max-w-md rounded-2xl p-5">
            <h3 className="mb-1 font-semibold text-rose-400">Map failed to load</h3>
            <p className="text-sm text-muted">{error}</p>
          </div>
        </div>
      )}

      {!ready && !error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-accent" aria-label="Loading map" />
        </div>
      )}
    </div>
  );
}
