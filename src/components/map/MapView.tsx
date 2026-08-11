// src/components/map/MapView.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { IndustrySegment, SemiconductorFacility } from '@/lib/types';

// Segment color mapping according to AGENTS.md
const SEGMENT_COLORS: Record<IndustrySegment, string> = {
  IC_DESIGN: '#9333ea',          // Purple
  WAFER_FAB: '#2563eb',          // Blue
  OSAT_ATP: '#059669',           // Emerald
  ATE_EQUIPMENT: '#d97706',      // Amber
  MATERIALS_CHEMICALS: '#e11d48', // Rose
  R_AND_D_ACADEMIA: '#4f46e5',   // Indigo
  DATA_CENTER_AI: '#0891b2',     // Cyan
};

interface MapViewProps {
  activeSegments?: IndustrySegment[];
  onFacilitySelect?: (facility: SemiconductorFacility) => void;
}

export default function MapView({ activeSegments, onFacilitySelect }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const onFacilitySelectRef = useRef(onFacilitySelect);

  useEffect(() => {
    onFacilitySelectRef.current = onFacilitySelect;
  }, [onFacilitySelect]);

  const [isLoaded, setIsLoaded] = useState(false);
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token) {
      setHasToken(false);
      return;
    }
    setHasToken(true);
    mapboxgl.accessToken = token;

    if (map.current || !mapContainer.current) return;

    try {
      // Centered on Peninsular Malaysia (Penang - Kulim - Klang Valley axis)
      const instance = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [101.5, 4.2],
        zoom: 6.8,
        pitch: 30,
      });

      map.current = instance;

      instance.addControl(new mapboxgl.NavigationControl(), 'top-right');

      // Catch map initialization and style/tile loading errors
      instance.on('error', (e) => {
        console.error('Mapbox error:', e);
        if (e.error?.message?.includes('Unauthorized') || (e.error as unknown as { status?: number })?.status === 401) {
          setMapError('Invalid or unauthorized Mapbox Access Token. Please check your NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN in .env.local.');
        } else if (e.error?.message) {
          setMapError(e.error.message);
        }
      });

      instance.on('load', () => {
        if (!map.current) return;

        // 1. Add GeoJSON source with clustering enabled below zoom level 9
        map.current.addSource('semiconductor-facilities', {
          type: 'geojson',
          data: '/api/facilities',
          cluster: true,
          clusterMaxZoom: 9,
          clusterRadius: 50,
        });

        // 2. Add cluster circles layer
        map.current.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'semiconductor-facilities',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': [
              'step',
              ['get', 'point_count'],
              '#3b82f6', 5,
              '#8b5cf6', 10,
              '#ec4899',
            ],
            'circle-radius': [
              'step',
              ['get', 'point_count'],
              18, 5,
              24, 10,
              30,
            ],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#ffffff',
            'circle-opacity': 0.9,
          },
        });

        // 3. Add cluster count symbol layer
        map.current.addLayer({
          id: 'cluster-count',
          type: 'symbol',
          source: 'semiconductor-facilities',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': '{point_count_abbreviated}',
            'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
            'text-size': 12,
          },
          paint: {
            'text-color': '#ffffff',
          },
        });

        // 4. Add unclustered facility points layer
        map.current.addLayer({
          id: 'facilities-layer',
          type: 'circle',
          source: 'semiconductor-facilities',
          filter: ['!', ['has', 'point_count']],
          paint: {
            'circle-color': [
              'match',
              ['get', 'segment'],
              'IC_DESIGN', SEGMENT_COLORS.IC_DESIGN,
              'WAFER_FAB', SEGMENT_COLORS.WAFER_FAB,
              'OSAT_ATP', SEGMENT_COLORS.OSAT_ATP,
              'ATE_EQUIPMENT', SEGMENT_COLORS.ATE_EQUIPMENT,
              'MATERIALS_CHEMICALS', SEGMENT_COLORS.MATERIALS_CHEMICALS,
              'R_AND_D_ACADEMIA', SEGMENT_COLORS.R_AND_D_ACADEMIA,
              'DATA_CENTER_AI', SEGMENT_COLORS.DATA_CENTER_AI,
              '#6b7280', // Default fallback slate grey
            ],
            'circle-radius': [
              'interpolate', ['linear'], ['zoom'],
              5, 6,
              10, 12,
              15, 18
            ],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#ffffff',
            'circle-opacity': 0.85,
          },
        });

        // Cluster click event: Zoom in on cluster
        map.current.on('click', 'clusters', (e) => {
          if (!map.current) return;
          const features = map.current.queryRenderedFeatures(e.point, { layers: ['clusters'] });
          if (!features.length) return;

          const clusterId = features[0].properties?.cluster_id;
          const source = map.current.getSource('semiconductor-facilities') as mapboxgl.GeoJSONSource;

          source.getClusterExpansionZoom(clusterId, (err, zoom) => {
            if (err || !map.current) return;
            const coordinates = (features[0].geometry as GeoJSON.Point).coordinates.slice() as [number, number];
            map.current.easeTo({
              center: coordinates,
              zoom: zoom ?? 9,
            });
          });
        });

        map.current.on('mouseenter', 'clusters', () => {
          if (map.current) map.current.getCanvas().style.cursor = 'pointer';
        });
        map.current.on('mouseleave', 'clusters', () => {
          if (map.current) map.current.getCanvas().style.cursor = '';
        });

        // 5. Interactive Popup & Drawer trigger on unclustered point click
        map.current.on('click', 'facilities-layer', (e: mapboxgl.MapLayerMouseEvent) => {
          if (!e.features || !e.features[0]) return;

          const feature = e.features[0];
          const coordinates = (feature.geometry as GeoJSON.Point).coordinates.slice() as [number, number];
          const props = feature.properties as Record<string, unknown>;

          if (!props) return;

          // Safely parse capabilities array if stringified
          let capabilities: string[] = [];
          if (props.capabilities) {
            if (Array.isArray(props.capabilities)) {
              capabilities = props.capabilities as string[];
            } else if (typeof props.capabilities === 'string') {
              try {
                capabilities = JSON.parse(props.capabilities);
              } catch {
                capabilities = [props.capabilities];
              }
            }
          }

          const facility: SemiconductorFacility = {
            id: String(props.id || feature.id || ''),
            name: String(props.name || ''),
            slug: String(props.slug || ''),
            parent_company: props.parent_company ? String(props.parent_company) : undefined,
            ownership_type: (props.ownership_type || props.company_ownership || 'LOCAL_MNC') as SemiconductorFacility['ownership_type'],
            segment: (props.segment || props.industry_segment || 'OSAT_ATP') as IndustrySegment,
            address: String(props.address || ''),
            state: String(props.state || ''),
            industrial_zone: props.industrial_zone ? String(props.industrial_zone) : undefined,
            longitude: coordinates[0],
            latitude: coordinates[1],
            description: props.description ? String(props.description) : undefined,
            website_url: props.website_url ? String(props.website_url) : undefined,
            year_established: props.year_established ? Number(props.year_established) : undefined,
            estimated_workforce: props.estimated_workforce ? Number(props.estimated_workforce) : undefined,
            capabilities,
            is_nss_champion: Boolean(props.is_nss_champion),
          };

          const popupContent = `
            <div style="font-family: sans-serif; padding: 4px; color: #1e293b;">
              <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: ${SEGMENT_COLORS[props.segment as IndustrySegment] || '#6b7280'}; margin-bottom: 2px;">
                ${(props.segment as string)?.replace(/_/g, ' ') || ''}
              </div>
              <h3 style="font-size: 14px; font-weight: 700; margin: 0 0 4px 0;">${props.name || ''}</h3>
              <p style="font-size: 12px; color: #64748b; margin: 0 0 6px 0;">${props.industrial_zone || props.state || ''}</p>
              ${props.is_nss_champion ? '<span style="background: #dcfce7; color: #15803d; font-size: 10px; font-weight: 600; padding: 2px 6px; border-radius: 4px;">NSS Champion</span>' : ''}
            </div>
          `;

          new mapboxgl.Popup({ offset: 15 })
            .setLngLat(coordinates)
            .setHTML(popupContent)
            .addTo(map.current!);

          // Trigger detail drawer callback if provided
          if (onFacilitySelectRef.current) {
            onFacilitySelectRef.current(facility);
          }
        });

        // Cursor changes on hover
        map.current.on('mouseenter', 'facilities-layer', () => {
          if (map.current) map.current.getCanvas().style.cursor = 'pointer';
        });

        map.current.on('mouseleave', 'facilities-layer', () => {
          if (map.current) map.current.getCanvas().style.cursor = '';
        });

        setIsLoaded(true);
      });
    } catch (err: unknown) {
      console.error('Failed to initialize Mapbox:', err);
      setMapError(err instanceof Error ? err.message : 'Failed to initialize map');
    }

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Update filter whenever activeSegments prop changes
  useEffect(() => {
    if (!map.current || !isLoaded || !map.current.getLayer('facilities-layer')) return;

    if (activeSegments && activeSegments.length > 0) {
      const segmentFilter = ['in', ['get', 'segment'], ['literal', activeSegments]];
      map.current.setFilter('facilities-layer', ['all', ['!', ['has', 'point_count']], segmentFilter]);
      map.current.setFilter('clusters', ['all', ['has', 'point_count'], segmentFilter]);
      map.current.setFilter('cluster-count', ['all', ['has', 'point_count'], segmentFilter]);
    } else if (activeSegments && activeSegments.length === 0) {
      const emptyFilter = ['==', ['get', 'segment'], ''];
      map.current.setFilter('facilities-layer', emptyFilter);
      map.current.setFilter('clusters', emptyFilter);
      map.current.setFilter('cluster-count', emptyFilter);
    } else {
      map.current.setFilter('facilities-layer', ['!', ['has', 'point_count']]);
      map.current.setFilter('clusters', ['has', 'point_count']);
      map.current.setFilter('cluster-count', ['has', 'point_count']);
    }
  }, [activeSegments, isLoaded]);

  return (
    <div className="relative w-full h-full min-h-[600px] rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      <div ref={mapContainer} className="w-full h-full" />

      {hasToken === false && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10">
          <div className="max-w-md bg-slate-900 border border-amber-500/30 rounded-lg p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-amber-400 mb-2">Mapbox Token Required</h3>
            <p className="text-sm text-slate-300">
              Please define <code className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded font-mono text-xs">NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in your <code className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded font-mono text-xs">.env.local</code> file to enable the interactive map view.
            </p>
          </div>
        </div>
      )}

      {mapError && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10">
          <div className="max-w-md bg-slate-900 border border-rose-500/30 rounded-lg p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-rose-400 mb-2">Map Loading Error</h3>
            <p className="text-sm text-slate-300">{mapError}</p>
          </div>
        </div>
      )}

      {hasToken !== false && !mapError && !isLoaded && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center text-slate-400 font-mono text-sm pointer-events-none">
          Loading Ecosystem Map...
        </div>
      )}
    </div>
  );
}
