import type { FloodScore, ForecastPoint } from "../types";
import { DAKAR_BOUNDS, FLOOD_ZONES } from "../types";

const API_BASE = import.meta.env.VITE_API_URL || "";

function dist(lat1: number, lon1: number, lat2: number, lon2: number): number {
  return Math.sqrt((lat1 - lat2) ** 2 + (lon1 - lon2) ** 2);
}

export function generateMockScore(lat: number, lon: number): FloodScore {
  let maxInfluence = 5;

  for (const zone of FLOOD_ZONES) {
    const d = dist(lat, lon, zone.center[1], zone.center[0]);
    if (d < zone.radius * 2.5) {
      const influence =
        zone.riskBase * Math.max(0, 1 - d / (zone.radius * 2.5));
      maxInfluence = Math.max(maxInfluence, influence);
    }
  }

  const noise = Math.sin(lat * 500) * 8 + Math.cos(lon * 500) * 8;
  const historicalRisk = Math.max(0, Math.min(100, maxInfluence * 0.6 + noise));
  const structuralVuln = Math.max(
    0,
    Math.min(100, maxInfluence * 0.85 + noise * 0.7),
  );
  const extremeScenario = Math.max(
    0,
    Math.min(100, maxInfluence * 0.9 + noise * 1.1),
  );

  const composite = Math.round(
    0.25 * historicalRisk + 0.35 * structuralVuln + 0.4 * extremeScenario,
  );
  const score = Math.max(0, Math.min(100, composite));

  const risk_level =
    score <= 30
      ? "low"
      : score <= 55
        ? "moderate"
        : score <= 75
          ? "high"
          : "extreme";

  const explanations = generateMockExplanations(lat, lon, score);

  return {
    score,
    historical_risk: Math.round(historicalRisk * 10) / 10,
    structural_vulnerability: Math.round(structuralVuln * 10) / 10,
    extreme_scenario_risk: Math.round(extremeScenario * 10) / 10,
    risk_level: risk_level as FloodScore["risk_level"],
    lat,
    lon,
    updated_at: new Date().toISOString(),
    confidence: 0.75,
    explanations,
    decision_support: {
      action:
        score <= 30
          ? "standard_underwriting"
          : score <= 55
            ? "file_review"
            : score <= 75
              ? "field_verification_recommended"
              : "mandatory_human_decision",
      label:
        score <= 30
          ? "Standard underwriting"
          : score <= 55
            ? "File review recommended"
            : score <= 75
              ? "Field verification advised"
              : "Mandatory human decision required",
    },
  };
}

function generateMockExplanations(
  _lat: number,
  _lon: number,
  score: number,
): FloodScore["explanations"] {
  const factors: FloodScore["explanations"] = [];

  if (score > 55) {
    factors.push({
      factor: "Low elevation — water accumulation zone",
      impact: "High",
    });
  } else if (score > 30) {
    factors.push({
      factor: "Moderate elevation — partial drainage",
      impact: "Medium",
    });
  }

  if (score > 40) {
    factors.push({
      factor: "Flat terrain — slow water runoff",
      impact: score > 60 ? "High" : "Medium",
    });
  }

  if (score > 70) {
    factors.push({
      factor: "High clay content — impermeable soil",
      impact: "High",
    });
  }

  if (factors.length === 0) {
    factors.push({ factor: "No major risk factors detected", impact: "Low" });
  }

  return factors.slice(0, 3);
}

function generateMockForecast(score: number): ForecastPoint[] {
  const now = Date.now();
  return [
    {
      horizon: "3h",
      score: Math.min(100, Math.round(score * 1.1)),
      timestamp: new Date(now + 3 * 3600000).toISOString(),
    },
    {
      horizon: "6h",
      score: Math.min(100, Math.round(score * 1.05)),
      timestamp: new Date(now + 6 * 3600000).toISOString(),
    },
    {
      horizon: "12h",
      score: Math.max(0, Math.round(score * 0.9)),
      timestamp: new Date(now + 12 * 3600000).toISOString(),
    },
  ];
}

const SENEGAL_MONTHLY_MULTIPLIERS = [
  0.08, 0.06, 0.05, 0.06, 0.12, 0.28, 0.55, 0.9, 0.85, 0.42, 0.18, 0.1,
];

export interface AnnualForecastPoint {
  month: number;
  score: number;
  multiplier: number;
}

export function generateAnnualForecast(
  lat: number,
  lon: number,
): AnnualForecastPoint[] {
  let baseRisk = 5;
  for (const zone of FLOOD_ZONES) {
    const d = Math.sqrt(
      (lat - zone.center[1]) ** 2 + (lon - zone.center[0]) ** 2,
    );
    if (d < zone.radius * 2.5) {
      const influence =
        zone.riskBase * Math.max(0, 1 - d / (zone.radius * 2.5));
      baseRisk = Math.max(baseRisk, influence);
    }
  }
  const noise = Math.sin(lat * 300) * 3 + Math.cos(lon * 300) * 3;
  const effectiveBase = Math.max(5, Math.min(100, baseRisk + noise));

  return SENEGAL_MONTHLY_MULTIPLIERS.map((mult, month) => ({
    month,
    score: Math.min(100, Math.round(effectiveBase * mult)),
    multiplier: mult,
  }));
}

export interface ScoreResult {
  data: FloodScore;
  isMock: boolean;
}

export interface ForecastResult {
  data: ForecastPoint[];
  isMock: boolean;
}

export async function fetchScore(
  lat: number,
  lon: number,
): Promise<ScoreResult> {
  try {
    const res = await fetch(`${API_BASE}/v1/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lat, lon }),
    });
    if (!res.ok) throw new Error(`API ${res.status}`);
    const raw = await res.json();

    const riskLevel = normalizeRiskLevel(raw.risk_level);

    return {
      data: {
        score: raw.score,
        historical_risk: raw.components?.historical_risk ?? 0,
        structural_vulnerability: raw.components?.structural_vulnerability ?? 0,
        extreme_scenario_risk: raw.components?.extreme_scenario_risk ?? 0,
        risk_level: riskLevel,
        lat: raw.location?.lat ?? lat,
        lon: raw.location?.lon ?? lon,
        updated_at: raw.meta?.data_freshness ?? new Date().toISOString(),
        address_normalized: raw.location?.address_normalized,
        confidence: raw.confidence ?? 0,
        explanations: (raw.explanations ?? []).map(
          (e: { factor: string; impact: string }) => ({
            factor: e.factor,
            impact: e.impact as "High" | "Medium" | "Low",
          }),
        ),
        decision_support: raw.decision_support ?? {
          action: "standard_underwriting",
          label: "Standard underwriting",
        },
        warning: raw.warning,
      },
      isMock: false,
    };
  } catch {
    return { data: generateMockScore(lat, lon), isMock: true };
  }
}

export async function fetchForecast(
  lat: number,
  lon: number,
): Promise<ForecastResult> {
  try {
    const res = await fetch(
      `${API_BASE}/v1/forecast?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}&horizon=12h`,
    );
    if (!res.ok) throw new Error(`API ${res.status}`);
    const data = await res.json();
    return {
      data: (data.forecasts || []).map(
        (f: { horizon: string; score: number; timestamp: string }) => ({
          horizon: f.horizon,
          score: f.score,
          timestamp: f.timestamp,
        }),
      ),
      isMock: false,
    };
  } catch {
    const mock = generateMockScore(lat, lon);
    return { data: generateMockForecast(mock.score), isMock: true };
  }
}

function normalizeRiskLevel(raw: string): FloodScore["risk_level"] {
  const lower = raw.toLowerCase();
  if (lower === "extreme") return "extreme";
  if (lower === "high") return "high";
  if (lower === "moderate" || lower === "warning") return "moderate";
  if (lower === "low" || lower === "normal") return "low";
  return "moderate";
}

export function generateHeatmapData(): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = [];

  for (const zone of FLOOD_ZONES) {
    const [cLon, cLat] = zone.center;
    const r = zone.radius;
    const step = r / 5;

    for (let lat = cLat - r; lat <= cLat + r; lat += step) {
      for (let lon = cLon - r; lon <= cLon + r; lon += step) {
        const d = dist(lat, lon, cLat, cLon);
        if (d > r) continue;

        const falloff = 1 - d / r;
        const noise = Math.sin(lat * 500) * 8 + Math.cos(lon * 500) * 8;
        const score = Math.max(
          0,
          Math.min(100, zone.riskBase * falloff + noise),
        );

        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [lon, lat] },
          properties: {
            score: Math.round(score),
            zone: zone.name,
            risk_level:
              score <= 30
                ? "low"
                : score <= 55
                  ? "moderate"
                  : score <= 75
                    ? "high"
                    : "extreme",
          },
        });
      }
    }
  }

  return { type: "FeatureCollection", features };
}

const DAKAR_PLACES: Array<{
  name: string;
  quartier?: string;
  commune: string;
  region: string;
  lat: number;
  lon: number;
}> = [
  {
    name: "Plateau",
    quartier: "Plateau",
    commune: "Dakar-Plateau",
    region: "Dakar",
    lat: 14.6694,
    lon: -17.4389,
  },
  {
    name: "Medina",
    quartier: "Medina",
    commune: "Medina",
    region: "Dakar",
    lat: 14.6833,
    lon: -17.45,
  },
  {
    name: "Fann",
    quartier: "Fann",
    commune: "Fann-Point E-Amitie",
    region: "Dakar",
    lat: 14.6936,
    lon: -17.4694,
  },
  {
    name: "Ouakam",
    quartier: "Ouakam",
    commune: "Ouakam",
    region: "Dakar",
    lat: 14.7167,
    lon: -17.4833,
  },
  {
    name: "Ngor",
    quartier: "Ngor",
    commune: "Ngor",
    region: "Dakar",
    lat: 14.7481,
    lon: -17.5153,
  },
  {
    name: "Yoff",
    quartier: "Yoff",
    commune: "Yoff",
    region: "Dakar",
    lat: 14.7461,
    lon: -17.4903,
  },
  {
    name: "Mermoz",
    quartier: "Mermoz",
    commune: "Mermoz-Sacre-Coeur",
    region: "Dakar",
    lat: 14.7089,
    lon: -17.475,
  },
  {
    name: "Grand Dakar",
    quartier: "Grand Dakar",
    commune: "Grand Dakar",
    region: "Dakar",
    lat: 14.6944,
    lon: -17.4417,
  },
  {
    name: "HLM",
    quartier: "HLM",
    commune: "HLM",
    region: "Dakar",
    lat: 14.6986,
    lon: -17.4361,
  },
  {
    name: "Colobane",
    quartier: "Colobane",
    commune: "Medina",
    region: "Dakar",
    lat: 14.6917,
    lon: -17.4417,
  },
  {
    name: "Liberte 6",
    quartier: "Liberte 6",
    commune: "Liberte",
    region: "Dakar",
    lat: 14.7194,
    lon: -17.4611,
  },
  {
    name: "Parcelles Assainies",
    quartier: "Parcelles Assainies",
    commune: "Parcelles Assainies",
    region: "Dakar",
    lat: 14.7636,
    lon: -17.4306,
  },
  {
    name: "Pikine",
    quartier: "Pikine Centre",
    commune: "Pikine",
    region: "Dakar",
    lat: 14.7569,
    lon: -17.3903,
  },
  {
    name: "Pikine Irregulier Sud",
    quartier: "Pikine Irregulier Sud",
    commune: "Pikine",
    region: "Dakar",
    lat: 14.75,
    lon: -17.385,
  },
  {
    name: "Guediawaye",
    quartier: "Guediawaye Centre",
    commune: "Guediawaye",
    region: "Dakar",
    lat: 14.7725,
    lon: -17.3939,
  },
  {
    name: "Sam Notaire",
    quartier: "Sam Notaire",
    commune: "Guediawaye",
    region: "Dakar",
    lat: 14.77,
    lon: -17.4,
  },
  {
    name: "Golf Sud",
    quartier: "Golf Sud",
    commune: "Guediawaye",
    region: "Dakar",
    lat: 14.765,
    lon: -17.405,
  },
  {
    name: "Keur Massar Centre",
    quartier: "Keur Massar Centre",
    commune: "Keur Massar",
    region: "Dakar",
    lat: 14.7833,
    lon: -17.3167,
  },
  {
    name: "Keur Massar Nord",
    quartier: "Keur Massar Nord",
    commune: "Keur Massar",
    region: "Dakar",
    lat: 14.795,
    lon: -17.31,
  },
  {
    name: "Keur Massar Sud",
    quartier: "Keur Massar Sud",
    commune: "Keur Massar",
    region: "Dakar",
    lat: 14.77,
    lon: -17.32,
  },
  {
    name: "Guinaw Rails",
    quartier: "Guinaw Rails",
    commune: "Keur Massar",
    region: "Dakar",
    lat: 14.788,
    lon: -17.34,
  },
  {
    name: "Wakhinane Nimzatt",
    quartier: "Wakhinane Nimzatt",
    commune: "Keur Massar",
    region: "Dakar",
    lat: 14.795,
    lon: -17.36,
  },
  {
    name: "Boune",
    quartier: "Boune",
    commune: "Keur Massar",
    region: "Dakar",
    lat: 14.772,
    lon: -17.305,
  },
  {
    name: "Jaxaay",
    quartier: "Jaxaay",
    commune: "Keur Massar",
    region: "Dakar",
    lat: 14.775,
    lon: -17.335,
  },
  {
    name: "Pikine Dagoudane",
    quartier: "Pikine Dagoudane",
    commune: "Pikine",
    region: "Dakar",
    lat: 14.75,
    lon: -17.395,
  },
  {
    name: "Pikine Industriel",
    quartier: "Pikine Industriel",
    commune: "Pikine",
    region: "Dakar",
    lat: 14.74,
    lon: -17.4,
  },
  {
    name: "Diamaguene",
    quartier: "Diamaguene",
    commune: "Pikine",
    region: "Dakar",
    lat: 14.7572,
    lon: -17.4028,
  },
  {
    name: "Dalifort",
    quartier: "Dalifort",
    commune: "Pikine",
    region: "Dakar",
    lat: 14.71,
    lon: -17.4,
  },
  {
    name: "Keur Mbaye Fall",
    quartier: "Keur Mbaye Fall",
    commune: "Pikine",
    region: "Dakar",
    lat: 14.765,
    lon: -17.33,
  },
  {
    name: "Thiaroye sur Mer",
    quartier: "Thiaroye sur Mer",
    commune: "Thiaroye",
    region: "Dakar",
    lat: 14.735,
    lon: -17.35,
  },
  {
    name: "Thiaroye Gare",
    quartier: "Thiaroye Gare",
    commune: "Thiaroye",
    region: "Dakar",
    lat: 14.7486,
    lon: -17.3736,
  },
  {
    name: "Thiaroye Malika",
    quartier: "Thiaroye Malika",
    commune: "Thiaroye",
    region: "Dakar",
    lat: 14.755,
    lon: -17.35,
  },
  {
    name: "Yeumbeul Nord",
    quartier: "Yeumbeul Nord",
    commune: "Yeumbeul",
    region: "Dakar",
    lat: 14.775,
    lon: -17.35,
  },
  {
    name: "Yeumbeul Sud",
    quartier: "Yeumbeul Sud",
    commune: "Yeumbeul",
    region: "Dakar",
    lat: 14.765,
    lon: -17.35,
  },
  {
    name: "Malika",
    quartier: "Malika",
    commune: "Malika",
    region: "Dakar",
    lat: 14.785,
    lon: -17.33,
  },
  {
    name: "Golf Nord",
    quartier: "Golf Nord",
    commune: "Guediawaye",
    region: "Dakar",
    lat: 14.78,
    lon: -17.41,
  },
  {
    name: "Medina Gounass",
    quartier: "Medina Gounass",
    commune: "Guediawaye",
    region: "Dakar",
    lat: 14.782,
    lon: -17.405,
  },
  {
    name: "Ndiareme Limamoulaye",
    quartier: "Ndiareme Limamoulaye",
    commune: "Guediawaye",
    region: "Dakar",
    lat: 14.785,
    lon: -17.42,
  },
  {
    name: "Wakhinane II",
    quartier: "Wakhinane II",
    commune: "Guediawaye",
    region: "Dakar",
    lat: 14.77,
    lon: -17.405,
  },
  {
    name: "Parcelles Unite 10",
    quartier: "Unite 10",
    commune: "Parcelles Assainies",
    region: "Dakar",
    lat: 14.77,
    lon: -17.435,
  },
  {
    name: "Parcelles Unite 15",
    quartier: "Unite 15",
    commune: "Parcelles Assainies",
    region: "Dakar",
    lat: 14.765,
    lon: -17.43,
  },
  {
    name: "Parcelles Unite 17",
    quartier: "Unite 17",
    commune: "Parcelles Assainies",
    region: "Dakar",
    lat: 14.76,
    lon: -17.435,
  },
  {
    name: "Parcelles Unite 26",
    quartier: "Unite 26",
    commune: "Parcelles Assainies",
    region: "Dakar",
    lat: 14.755,
    lon: -17.44,
  },
  {
    name: "Hann",
    quartier: "Hann",
    commune: "Hann Bel-Air",
    region: "Dakar",
    lat: 14.695,
    lon: -17.415,
  },
  {
    name: "Hann Bel-Air",
    quartier: "Hann Bel-Air",
    commune: "Hann Bel-Air",
    region: "Dakar",
    lat: 14.705,
    lon: -17.405,
  },
  {
    name: "Mbao",
    quartier: "Mbao",
    commune: "Mbao",
    region: "Dakar",
    lat: 14.735,
    lon: -17.32,
  },
  {
    name: "Rufisque",
    quartier: "Rufisque Centre",
    commune: "Rufisque",
    region: "Dakar",
    lat: 14.7167,
    lon: -17.2667,
  },
  {
    name: "Bargny",
    quartier: "Bargny",
    commune: "Bargny",
    region: "Dakar",
    lat: 14.6967,
    lon: -17.2283,
  },
  {
    name: "Diamniadio",
    quartier: "Diamniadio",
    commune: "Diamniadio",
    region: "Dakar",
    lat: 14.7,
    lon: -17.1833,
  },
];

export function reverseGeocode(
  lat: number,
  lon: number,
): {
  quartier?: string;
  commune: string;
  region: string;
} {
  let nearest = DAKAR_PLACES[0];
  let minDist = Infinity;

  for (const place of DAKAR_PLACES) {
    const d = dist(lat, lon, place.lat, place.lon);
    if (d < minDist) {
      minDist = d;
      nearest = place;
    }
  }

  if (minDist > 0.5) {
    return { commune: "Dakar", region: "Dakar" };
  }

  return {
    quartier: nearest.quartier,
    commune: nearest.commune,
    region: nearest.region,
  };
}

export async function geocodeSearch(query: string): Promise<
  Array<{
    name: string;
    quartier?: string;
    commune?: string;
    region?: string;
    lat: number;
    lon: number;
  }>
> {
  const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || "";

  if (!MAPBOX_TOKEN) {
    const q = query
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return DAKAR_PLACES.filter((p) => {
      const pName = p.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      const pCommune = p.commune
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      const pRegion = p.region
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      const pQuartier = (p.quartier || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return (
        pName.includes(q) ||
        pCommune.includes(q) ||
        pRegion.includes(q) ||
        pQuartier.includes(q)
      );
    })
      .slice(0, 8)
      .map((p) => ({
        name: `${p.name}, ${p.region}`,
        quartier: p.quartier,
        commune: p.commune,
        region: p.region,
        lat: p.lat,
        lon: p.lon,
      }));
  }

  const bbox = `${DAKAR_BOUNDS.west},${DAKAR_BOUNDS.south},${DAKAR_BOUNDS.east},${DAKAR_BOUNDS.north}`;
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&bbox=${bbox}&limit=6&language=fr&country=SN`;
  const res = await fetch(url);
  const data = await res.json();

  return (data.features || []).map(
    (f: {
      place_name: string;
      center: [number, number];
      context?: Array<{ id: string; text: string }>;
    }) => {
      const geo = reverseGeocode(f.center[1], f.center[0]);
      return {
        name: f.place_name,
        quartier: geo.quartier,
        commune:
          f.context?.find((c: { id: string }) => c.id.startsWith("locality"))
            ?.text || geo.commune,
        region:
          f.context?.find((c: { id: string }) => c.id.startsWith("region"))
            ?.text || geo.region,
        lat: f.center[1],
        lon: f.center[0],
      };
    },
  );
}
