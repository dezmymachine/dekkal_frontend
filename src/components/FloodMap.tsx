import { useEffect, useRef, useCallback, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useStore } from '../store';
import { DAKAR_CENTER, DAKAR_BOUNDS, RISK_COLORS, RISK_LABELS } from '../types';
import { generateHeatmapData, reverseGeocode, generateMockScore } from '../services/api';

async function fetchStyle(url: string): Promise<maplibregl.StyleSpecification> {
  const res = await fetch(url);
  const style = await res.json();
  if (!style.projection) style.projection = { type: 'mercator' };
  return style;
}

const STYLE_URLS = {
  map: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
  hybrid: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
};

export default function FloodMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const hoverPopupRef = useRef<maplibregl.Popup | null>(null);
  const circleClickedRef = useRef(false);
  const [mapReady, setMapReady] = useState(false);

  const mapStyle = useStore((s) => s.mapStyle);
  const viewOptions = useStore((s) => s.viewOptions);
  const selectedLocation = useStore((s) => s.selectedLocation);
  const setSelectedLocation = useStore((s) => s.setSelectedLocation);
  const score = useStore((s) => s.score);
  const setScore = useStore((s) => s.setScore);
  const setForecasts = useStore((s) => s.setForecasts);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;
    let cancelled = false;

    (window as unknown as Record<string, unknown>).__dekkalViewDetails = (lat: number, lon: number) => {
      const geo = reverseGeocode(lat, lon);
      const store = useStore.getState();
      store.setSelectedLocation({
        name: geo.quartier ? `${geo.quartier}, ${geo.commune}` : geo.commune,
        quartier: geo.quartier,
        commune: geo.commune,
        region: geo.region,
        lat,
        lon,
      });
      store.setScore(null);
      store.setForecasts([]);
      store.setSidebarCollapsed(false);
      popupRef.current?.remove();
    };

    fetchStyle(STYLE_URLS[mapStyle]).then((style) => {
      if (cancelled || !mapContainer.current) return;

      const map = new maplibregl.Map({
        container: mapContainer.current,
        style,
        center: DAKAR_CENTER,
        zoom: 11,
        minZoom: 9,
        maxZoom: 18,
        maxBounds: [
          DAKAR_BOUNDS.west - 0.3, DAKAR_BOUNDS.south - 0.3,
          DAKAR_BOUNDS.east + 0.3, DAKAR_BOUNDS.north + 0.3,
        ],
        attributionControl: {},
      });

      map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
      map.addControl(new maplibregl.GeolocateControl({ trackUserLocation: false }), 'bottom-right');
      map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

      map.on('load', () => {
        addHeatmapLayer(map, popupRef, hoverPopupRef, circleClickedRef);
        addDakarBoundary(map);
        setMapReady(true);
      });

      mapRef.current = map;
    });

    return () => {
      cancelled = true;
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleMapClick = useCallback(
    (e: maplibregl.MapMouseEvent) => {
      if (circleClickedRef.current) return;

      const { lng, lat } = e.lngLat;
      if (
        lat < DAKAR_BOUNDS.south || lat > DAKAR_BOUNDS.north ||
        lng < DAKAR_BOUNDS.west  || lng > DAKAR_BOUNDS.east
      ) return;

      const geo = reverseGeocode(lat, lng);
      setSelectedLocation({
        name: geo.quartier ? `${geo.quartier}, ${geo.commune}` : geo.commune,
        quartier: geo.quartier,
        commune: geo.commune,
        region: geo.region,
        lat,
        lon: lng,
      });
      setScore(null);
      setForecasts([]);
      useStore.getState().setSidebarCollapsed(false);
    },
    [setSelectedLocation, setScore, setForecasts]
  );

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.on('click', handleMapClick);
    return () => { map.off('click', handleMapClick); };
  }, [handleMapClick, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markerRef.current?.remove();
    markerRef.current = null;

    if (selectedLocation) {
      const color = score ? RISK_COLORS[score.risk_level] : '#3b82f6';
      const showPulse = score && (score.risk_level === 'high' || score.risk_level === 'extreme');
      const showLabel = map.getZoom() > 10 && score;

      const el = document.createElement('div');
      el.style.position = 'relative';
      el.innerHTML = `
        ${showPulse ? `<div style="position:absolute;inset:-8px;border-radius:50%;border:2px solid ${color};animation:pulse-ring 1.5s ease-out infinite;"></div>` : ''}
        <div style="position:relative;width:24px;height:24px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;">
          ${showLabel ? `<span style="font-size:9px;font-weight:700;color:white;text-shadow:0 1px 2px rgba(0,0,0,0.3);">${score.score}</span>` : ''}
        </div>
      `;

      markerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([selectedLocation.lon, selectedLocation.lat])
        .addTo(map);

      map.flyTo({
        center: [selectedLocation.lon, selectedLocation.lat],
        zoom: Math.max(map.getZoom(), 13),
        duration: 800,
      });
    }
  }, [selectedLocation, score]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    fetchStyle(STYLE_URLS[mapStyle]).then((style) => {
      map.setStyle(style);
      map.once('style.load', () => {
        addHeatmapLayer(map, popupRef, hoverPopupRef, circleClickedRef);
        addDakarBoundary(map);
      });
    });
  }, [mapStyle]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.getLayer('flood-heatmap')) return;
    const vis = viewOptions.showFloodRisk ? 'visible' : 'none';
    map.setLayoutProperty('flood-heatmap', 'visibility', vis);
    if (map.getLayer('flood-circles')) {
      map.setLayoutProperty('flood-circles', 'visibility', vis);
    }
  }, [viewOptions.showFloodRisk]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
}

function addHeatmapLayer(
  map: maplibregl.Map,
  popupRef: React.MutableRefObject<maplibregl.Popup | null>,
  hoverPopupRef: React.MutableRefObject<maplibregl.Popup | null>,
  circleClickedRef: React.MutableRefObject<boolean>
) {
  const data = generateHeatmapData();

  if (map.getSource('flood-scores')) {
    (map.getSource('flood-scores') as maplibregl.GeoJSONSource).setData(data);
    return;
  }

  map.addSource('flood-scores', { type: 'geojson', data });

  map.addLayer({
    id: 'flood-heatmap',
    type: 'heatmap',
    source: 'flood-scores',
    maxzoom: 14,
    paint: {
      'heatmap-weight': ['interpolate', ['linear'], ['get', 'score'], 0, 0, 100, 1],
      'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 9, 0.4, 12, 1.2, 14, 2],
      'heatmap-color': [
        'interpolate', ['linear'], ['heatmap-density'],
        0, 'rgba(0,0,0,0)', 0.2, '#22c55e', 0.4, '#84cc16',
        0.5, '#eab308', 0.7, '#f97316', 0.9, '#ef4444', 1, '#991b1b',
      ],
      'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 9, 15, 12, 25, 14, 40],
      'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0.8, 14, 0.3],
    },
  });

  map.addLayer({
    id: 'flood-circles',
    type: 'circle',
    source: 'flood-scores',
    minzoom: 12,
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 12, 3, 16, 8],
      'circle-color': [
        'interpolate', ['linear'], ['get', 'score'],
        0, '#22c55e', 30, '#22c55e', 31, '#eab308',
        55, '#eab308', 56, '#f97316', 75, '#f97316',
        76, '#dc2626', 100, '#991b1b',
      ],
      'circle-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0, 13, 0.7],
      'circle-stroke-width': 0.5,
      'circle-stroke-color': 'rgba(255,255,255,0.5)',
    },
  });

  map.on('click', 'flood-circles', (e) => {
    if (!e.features?.length) return;

    circleClickedRef.current = true;
    setTimeout(() => { circleClickedRef.current = false; }, 50);

    hoverPopupRef.current?.remove();
    hoverPopupRef.current = null;

    const feature = e.features[0];
    const [lon, lat] = (feature.geometry as GeoJSON.Point).coordinates as [number, number];
    const props = feature.properties as { score?: number };
    const scoreVal = props.score ?? generateMockScore(lat, lon).score;
    const riskLevel = scoreVal <= 30 ? 'low' : scoreVal <= 55 ? 'moderate' : scoreVal <= 75 ? 'high' : 'extreme' as const;
    const color = RISK_COLORS[riskLevel];
    const label = RISK_LABELS[riskLevel];
    const geo = reverseGeocode(lat, lon);
    const locationName = geo.quartier ? `${geo.quartier}, ${geo.commune}` : geo.commune;

    popupRef.current?.remove();
    popupRef.current = new maplibregl.Popup({ closeButton: true, maxWidth: '220px', offset: 12 })
      .setLngLat([lon, lat])
      .setHTML(`
        <div style="font-family:Inter,system-ui,sans-serif;padding:2px 0;">
          <div style="font-size:12px;font-weight:600;color:#111827;margin-bottom:2px;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${locationName}</div>
          <div style="font-size:11px;color:#6b7280;margin-bottom:8px;">${geo.region}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
            <div style="width:38px;height:38px;border-radius:50%;background:${color}18;border:2.5px solid ${color};display:flex;align-items:center;justify-content:center;">
              <span style="font-size:14px;font-weight:700;color:${color};">${scoreVal}</span>
            </div>
            <div>
              <div style="font-size:10px;color:#9ca3af;">Score de risque</div>
              <div style="font-size:12px;font-weight:600;color:${color};">${label}</div>
            </div>
          </div>
          <button onclick="window.__dekkalViewDetails(${lat},${lon})"
            style="width:100%;padding:5px 10px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;">
            Voir les details →
          </button>
        </div>
      `)
      .addTo(map);
  });

  map.on('mouseenter', 'flood-circles', (e) => {
    map.getCanvas().style.cursor = 'pointer';
    if (!e.features?.length) return;

    const feature = e.features[0];
    const [lon, lat] = (feature.geometry as GeoJSON.Point).coordinates as [number, number];
    const props = feature.properties as { score?: number };
    const scoreVal = props.score ?? generateMockScore(lat, lon).score;
    const riskLevel = scoreVal <= 30 ? 'low' : scoreVal <= 55 ? 'moderate' : scoreVal <= 75 ? 'high' : 'extreme' as const;
    const color = RISK_COLORS[riskLevel];

    hoverPopupRef.current?.remove();
    hoverPopupRef.current = new maplibregl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 10,
    })
      .setLngLat([lon, lat])
      .setHTML(`
        <div style="font-family:Inter,system-ui,sans-serif;display:flex;align-items:baseline;gap:3px;padding:1px 2px;">
          <span style="font-size:18px;font-weight:700;color:${color};line-height:1;">${scoreVal}</span>
          <span style="font-size:10px;color:#9ca3af;">/100</span>
        </div>
      `)
      .addTo(map);
  });

  map.on('mouseleave', 'flood-circles', () => {
    map.getCanvas().style.cursor = '';
    hoverPopupRef.current?.remove();
    hoverPopupRef.current = null;
  });
}

function addDakarBoundary(map: maplibregl.Map) {
  if (map.getSource('dakar-boundary')) return;

  map.addSource('dakar-boundary', {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [DAKAR_BOUNDS.west, DAKAR_BOUNDS.south],
          [DAKAR_BOUNDS.east, DAKAR_BOUNDS.south],
          [DAKAR_BOUNDS.east, DAKAR_BOUNDS.north],
          [DAKAR_BOUNDS.west, DAKAR_BOUNDS.north],
          [DAKAR_BOUNDS.west, DAKAR_BOUNDS.south],
        ]],
      },
    },
  });

  map.addLayer({
    id: 'dakar-boundary-line',
    type: 'line',
    source: 'dakar-boundary',
    paint: {
      'line-color': '#3b82f6',
      'line-width': 1.5,
      'line-dasharray': [3, 2],
      'line-opacity': 0.3,
    },
  });
}
