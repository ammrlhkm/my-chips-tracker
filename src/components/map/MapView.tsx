// src/components/map/MapView.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { IndustrySegment, SemiconductorFacility } from '@/lib/types';

// Color-code map markers strictly by industry segment according to AGENTS.md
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
      // Professional light monochrome vector map style
      const instance = new mapboxgl.Map({
        container: mapContainer.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center: [109.5, 4.1],
        zoom: 5.3,
        pitch: 0,
        bearing: 0,
        dragRotate: false,
        touchPitch: false,
        pitchWithRotate: false,
        maxPitch: 0,
        minPitch: 0,
      });

      // Fit initial map bounds directly to Malaysia bounding box
      instance.fitBounds([[99.6, 0.8], [119.3, 7.5]], { padding: 40, duration: 0 });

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

        // 2a. Add Cluster Density Halo Ring Layer (Subtle density halo rings for regional clusters)
        map.current.addLayer({
          id: 'clusters-halo',
          type: 'circle',
          source: 'semiconductor-facilities',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': 'rgba(30, 58, 138, 0.2)',
            'circle-radius': [
              'step',
              ['get', 'point_count'],
              26, 4,
              34, 8,
              42,
            ],
            'circle-stroke-width': 0,
          },
        });

        // 2b. Add Cluster Circles layer (Semi-transparent corporate blue fills with 1.5px white borders)
        map.current.addLayer({
          id: 'clusters',
          type: 'circle',
          source: 'semiconductor-facilities',
          filter: ['has', 'point_count'],
          paint: {
            'circle-color': 'rgba(30, 58, 138, 0.85)',
            'circle-radius': [
              'step',
              ['get', 'point_count'],
              16, 4,
              22, 8,
              28,
            ],
            'circle-stroke-width': 1.5,
            'circle-stroke-color': '#FFFFFF',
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
            'text-color': '#FFFFFF',
          },
        });

        // 4. Add Individual Facility Circle Layer (Dynamic Zoom Scaling, Crisp Flat Circles with Subtle Strokes)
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
              '#64748b',
            ],
            // Dynamic scaling based on zoom level
            'circle-radius': [
              'interpolate', ['linear'], ['zoom'],
              5, 6,
              8, 8.5,
              12, 12,
              15, 16,
            ],
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FFFFFF',
            'circle-opacity': 0.95,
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

        // Hover Tooltip: mouseenter on facility point (Enterprise Light Editorial Card)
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
          const segmentColor = SEGMENT_COLORS[segment] || '#64748b';
          const segmentLabel = segment.replace(/_/g, ' ');

          // Remove any existing hover popup
          if (hoverPopupRef.current) {
            hoverPopupRef.current.remove();
          }

          const tooltipHtml = `
            <div style="font-family: system-ui, -apple-system, sans-serif; padding: 8px 12px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08); max-width: 250px;">
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 4px;">
                <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: ${segmentColor}; letter-spacing: 0.5px;">${segmentLabel}</span>
                ${isNSS ? '<span style="font-size: 9px; font-weight: 600; background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; padding: 1px 5px; border-radius: 3px;">NSS</span>' : ''}
              </div>
              <div style="font-size: 13px; font-weight: 600; color: #0f172a; line-height: 1.2;">${name}</div>
              ${parentCompany && parentCompany !== name ? `<div style="font-size: 11px; color: #475569; margin-top: 2px;">${parentCompany}</div>` : ''}
              <div style="font-size: 11px; color: #64748b; margin-top: 6px; display: flex; align-items: center; gap: 4px; border-top: 1px solid #f1f5f9; padding-top: 4px;">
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
            google_maps_url: props.google_maps_url ? String(props.google_maps_url) : `https://www.google.com/maps/search/?api=1&query=${coordinates[1]},${coordinates[0]}`,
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

  // Fly to selected facility if flyToFacility is provided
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

  const handleResetView = () => {
    if (map.current) {
      map.current.fitBounds([[99.6, 0.8], [119.3, 7.5]], { padding: 40, duration: 1000 });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[600px] rounded-md overflow-hidden border border-slate-200 shadow-2xs bg-white font-sans">
      <div ref={mapContainer} className="w-full h-full" />

      {/* Top-Right Control Bar Integration: Reset Map View Button */}
      {isLoaded && (
        <button
          onClick={handleResetView}
          className="absolute top-2.5 right-12 z-10 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 border border-slate-300 rounded-md px-2.5 py-1.5 shadow-2xs font-medium text-xs flex items-center gap-1.5 cursor-pointer transition-all"
          title="Reset map view to whole Malaysia"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600"><circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z"/></svg>
          <span>Fit View</span>
        </button>
      )}

      {hasToken === false && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10">
          <div className="max-w-md bg-white border border-amber-300 rounded-md p-6 shadow-md">
            <h3 className="text-lg font-semibold text-amber-800 mb-2">Mapbox Token Required</h3>
            <p className="text-sm text-slate-600">
              Please define <code className="bg-slate-100 text-amber-900 px-1.5 py-0.5 rounded font-mono text-xs">NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in your <code className="bg-slate-100 text-amber-900 px-1.5 py-0.5 rounded font-mono text-xs">.env.local</code> file to enable interactive map view.
            </p>
          </div>
        </div>
      )}

      {mapError && (
        <div className="absolute inset-0 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-10">
          <div className="max-w-md bg-white border border-rose-300 rounded-md p-6 shadow-md">
            <h3 className="text-lg font-semibold text-rose-800 mb-2">Map Loading Error</h3>
            <p className="text-sm text-slate-600">{mapError}</p>
          </div>
        </div>
      )}

      {hasToken !== false && !mapError && !isLoaded && (
        <div className="absolute inset-0 bg-slate-50/80 backdrop-blur-xs flex items-center justify-center text-slate-500 text-sm font-medium pointer-events-none">
          Loading Ecosystem Map...
        </div>
      )}
    </div>
  );
}
