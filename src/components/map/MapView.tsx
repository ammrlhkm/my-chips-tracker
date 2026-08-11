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
  filteredFacilities?: SemiconductorFacility[];
  selectedFacility?: SemiconductorFacility | null;
  onFacilitySelect?: (facility: SemiconductorFacility) => void;
  flyToFacility?: SemiconductorFacility | null;
}

export default function MapView({
  filteredFacilities,
  selectedFacility,
  onFacilitySelect,
  flyToFacility,
}: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const hoverPopupRef = useRef<mapboxgl.Popup | null>(null);
  const onFacilitySelectRef = useRef(onFacilitySelect);

  useEffect(() => {
    onFacilitySelectRef.current = onFacilitySelect;
  }, [onFacilitySelect]);

  const [isLoaded, setIsLoaded] = useState(false);
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [geoJsonData, setGeoJsonData] = useState<GeoJSON.FeatureCollection | null>(null);

  // Fetch full GeoJSON data on component mount
  useEffect(() => {
    fetch('/api/facilities')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.type === 'FeatureCollection') {
          setGeoJsonData(data);
        }
      })
      .catch((err) => console.error('Failed to fetch GeoJSON for map:', err));
  }, []);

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
      // Centered on Peninsular & East Malaysia with locked 2D top-down orientation (no tilt, no rotation)
      const instance = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [101.5, 4.2],
        zoom: 6.2,
        pitch: 0,
        bearing: 0,
        dragRotate: false,
        touchPitch: false,
        pitchWithRotate: false,
        maxPitch: 0,
        minPitch: 0,
      });

      // Disable touch & gesture rotation handlers
      instance.touchZoomRotate.disableRotation();

      map.current = instance;

      instance.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');

      // Error handler
      instance.on('error', (e) => {
        console.error('Mapbox error:', e);
        if (e.error?.message?.includes('Unauthorized') || (e.error as unknown as { status?: number })?.status === 401) {
          setMapError('Invalid or unauthorized Mapbox Access Token. Please check NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN in .env.local.');
        } else if (e.error?.message) {
          setMapError(e.error.message);
        }
      });

      instance.on('load', () => {
        if (!map.current) return;

        // 1. Add GeoJSON source with point clustering enabled below zoom level 9
        map.current.addSource('semiconductor-facilities', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
          cluster: true,
          clusterMaxZoom: 9,
          clusterRadius: 45,
        });

        // 2. Add Cluster Circles layer
        map.current.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'semiconductor-facilities',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': [
              'step',
              ['get', 'point_count'],
              '#2563eb', 4,   // Blue for small clusters
              '#9333ea', 8,   // Purple for medium clusters
              '#e11d48',      // Rose for large clusters
            ],
            'circle-radius': [
              'step',
              ['get', 'point_count'],
              18, 4,
              24, 8,
              30,
            ],
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#ffffff',
            'circle-opacity': 0.9,
          },
        });

        // 3. Add Cluster Count Text layer
        map.current.addLayer({
          id: 'cluster-count',
          type: 'symbol',
          source: 'semiconductor-facilities',
          filter: ['has', 'point_count'],
          layout: {
            'text-field': '{point_count_abbreviated}',
            'text-font': ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'],
            'text-size': 13,
          },
          paint: {
            'text-color': '#ffffff',
          },
        });

        // 4. Add Individual Facility Circle Layer (Dynamic Zoom Scaling)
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
              '#6b7280',
            ],
            // Dynamic scaling based on zoom level
            'circle-radius': [
              'interpolate', ['linear'], ['zoom'],
              5, 6,
              8, 9,
              12, 13,
              15, 17,
            ],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#ffffff',
            'circle-opacity': 0.9,
          },
        });

        // Cluster Click: Zoom in smoothly on cluster center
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
              zoom: (zoom ?? 10) + 0.5,
              duration: 800,
            });
          });
        });

        map.current.on('mouseenter', 'clusters', () => {
          if (map.current) map.current.getCanvas().style.cursor = 'pointer';
        });
        map.current.on('mouseleave', 'clusters', () => {
          if (map.current) map.current.getCanvas().style.cursor = '';
        });

        // Hover Tooltip: mouseenter on facility point
        map.current.on('mouseenter', 'facilities-layer', (e: mapboxgl.MapLayerMouseEvent) => {
          if (!map.current || !e.features || !e.features[0]) return;
          map.current.getCanvas().style.cursor = 'pointer';

          const feature = e.features[0];
          const coordinates = (feature.geometry as GeoJSON.Point).coordinates.slice() as [number, number];
          const props = feature.properties as Record<string, unknown>;

          if (!props) return;

          const name = String(props.name || '');
          const parentCompany = props.parent_company ? String(props.parent_company) : '';
          const segment = (props.segment || 'OSAT_ATP') as IndustrySegment;
          const zoneOrState = String(props.industrial_zone || props.state || '');
          const isNSS = Boolean(props.is_nss_champion);
          const segmentColor = SEGMENT_COLORS[segment] || '#6b7280';
          const segmentLabel = segment.replace(/_/g, ' ');

          // Remove any existing hover popup
          if (hoverPopupRef.current) {
            hoverPopupRef.current.remove();
          }

          const tooltipHtml = `
            <div style="font-family: system-ui, -apple-system, sans-serif; padding: 6px 10px; background: #0f172a; border: 1px solid #334155; border-radius: 8px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.6); max-width: 240px;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 3px;">
                <span style="font-size: 9px; font-weight: 800; text-transform: uppercase; color: ${segmentColor}; tracking: 0.5px;">${segmentLabel}</span>
                ${isNSS ? '<span style="font-size: 8px; font-weight: 700; background: #059669; color: #ffffff; padding: 1px 5px; border-radius: 4px;">NSS</span>' : ''}
              </div>
              <div style="font-size: 13px; font-weight: 700; color: #f8fafc; line-height: 1.2;">${name}</div>
              ${parentCompany && parentCompany !== name ? `<div style="font-size: 11px; color: #94a3b8; margin-top: 2px;">${parentCompany}</div>` : ''}
              <div style="font-size: 10px; color: #64748b; margin-top: 4px; display: flex; align-items: center; gap: 3px;">
                <span>📍</span>
                <span>${zoneOrState}</span>
              </div>
            </div>
          `;

          hoverPopupRef.current = new mapboxgl.Popup({
            closeButton: false,
            closeOnClick: false,
            offset: 12,
            className: 'custom-hover-tooltip',
          })
            .setLngLat(coordinates)
            .setHTML(tooltipHtml)
            .addTo(map.current);
        });

        // Mouseleave facility point: Immediately remove hover tooltip
        map.current.on('mouseleave', 'facilities-layer', () => {
          if (map.current) map.current.getCanvas().style.cursor = '';
          if (hoverPopupRef.current) {
            hoverPopupRef.current.remove();
            hoverPopupRef.current = null;
          }
        });

        // Click facility point: Open Right Detail Drawer
        map.current.on('click', 'facilities-layer', (e: mapboxgl.MapLayerMouseEvent) => {
          if (!e.features || !e.features[0]) return;

          const feature = e.features[0];
          const coordinates = (feature.geometry as GeoJSON.Point).coordinates.slice() as [number, number];
          const props = feature.properties as Record<string, unknown>;

          if (!props) return;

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

          if (onFacilitySelectRef.current) {
            onFacilitySelectRef.current(facility);
          }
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

  // Update Mapbox GeoJSON source data dynamically whenever filteredFacilities or geoJsonData updates
  useEffect(() => {
    if (!map.current || !isLoaded) return;
    const source = map.current.getSource('semiconductor-facilities') as mapboxgl.GeoJSONSource;
    if (!source) return;

    if (geoJsonData && filteredFacilities) {
      const allowedSlugs = new Set(filteredFacilities.map((f) => f.slug));
      const filteredFeatures = geoJsonData.features.filter((feat) => {
        const slug = feat.properties?.slug;
        return slug && allowedSlugs.has(slug);
      });

      source.setData({
        type: 'FeatureCollection',
        features: filteredFeatures,
      });
    } else if (geoJsonData) {
      source.setData(geoJsonData);
    }
  }, [filteredFacilities, geoJsonData, isLoaded]);

  // Smoothly trigger map.resize() whenever container dimensions change (e.g. sidebar collapse/expand)
  useEffect(() => {
    if (!mapContainer.current || !isLoaded) return;

    let animFrame: number;
    let startTime: number | null = null;

    const handleResize = () => {
      if (map.current) {
        map.current.resize();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
      startTime = null;
      const loop = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        if (timestamp - startTime < 350) {
          handleResize();
          animFrame = requestAnimationFrame(loop);
        }
      };
      animFrame = requestAnimationFrame(loop);
    });

    resizeObserver.observe(mapContainer.current);

    return () => {
      resizeObserver.disconnect();
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, [isLoaded]);

  // Smoothly fly map view to target facility coordinates when triggered from LeftSidebar
  useEffect(() => {
    if (!map.current || !flyToFacility || !isLoaded) return;
    if (flyToFacility.longitude && flyToFacility.latitude) {
      map.current.flyTo({
        center: [flyToFacility.longitude, flyToFacility.latitude],
        zoom: 14,
        pitch: 0,
        essential: true,
        speed: 1.2,
      });
    }
  }, [flyToFacility, isLoaded]);

  return (
    <div className="relative w-full h-full min-h-[600px] rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      <div ref={mapContainer} className="w-full h-full" />

      {hasToken === false && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10">
          <div className="max-w-md bg-slate-900 border border-amber-500/30 rounded-lg p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-amber-400 mb-2">Mapbox Token Required</h3>
            <p className="text-sm text-slate-300">
              Please define <code className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded font-mono text-xs">NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in your <code className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded font-mono text-xs">.env.local</code> file to enable interactive map view.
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
