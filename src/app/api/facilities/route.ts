// src/app/api/facilities/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  try {
    // 1. Call our PostGIS RPC function
    const { data: facilities, error } = await supabase.rpc('get_facilities_geojson');

    if (error) {
      console.error('Supabase RPC error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!facilities) {
      return NextResponse.json({ type: 'FeatureCollection', features: [] });
    }

    // 2. Map directly to GeoJSON Features with dynamic Google Maps navigation URLs
    const features = facilities.map((facility: any) => {
      const { geojson, ...properties } = facility;

      const lng = geojson?.coordinates ? geojson.coordinates[0] : properties.longitude;
      const lat = geojson?.coordinates ? geojson.coordinates[1] : properties.latitude;

      const google_maps_url = properties.google_maps_url || (
        lat && lng && lat !== 0 && lng !== 0
          ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((properties.address || properties.name) + ', Malaysia')}`
      );

      return {
        type: 'Feature',
        geometry: geojson, // {"type":"Point","coordinates":[lng, lat]}
        properties: {
          ...properties,
          google_maps_url,
        },
      };
    });

    return NextResponse.json({
      type: 'FeatureCollection',
      features,
    });
  } catch (err) {
    console.error('API Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
