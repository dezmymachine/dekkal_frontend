export type RiskLevel = 'low' | 'moderate' | 'high' | 'extreme';

export type MapStyle = 'map' | 'hybrid';

export interface Explanation {
  factor: string;
  impact: 'High' | 'Medium' | 'Low';
}

export interface DecisionSupport {
  action: string;
  label: string;
}

export interface FloodScore {
  score: number;
  historical_risk: number;
  structural_vulnerability: number;
  extreme_scenario_risk: number;
  risk_level: RiskLevel;
  lat: number;
  lon: number;
  updated_at: string;
  address_normalized?: string;
  confidence: number;
  explanations: Explanation[];
  decision_support: DecisionSupport;
  warning?: string;
}

export interface ForecastPoint {
  horizon: string;
  score: number;
  timestamp: string;
}

export interface ViewOptions {
  showFloodRisk: boolean;
  showStaticRisk: boolean;
  showDynamicRisk: boolean;
  showUrbanFlash: boolean;
  showInundation: boolean;
  showSignificantEvents: boolean;
}

export interface LocationInfo {
  name: string;
  commune?: string;
  lat: number;
  lon: number;
  score?: FloodScore;
  forecasts?: ForecastPoint[];
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  low: '#3b82f6',
  moderate: '#eab308',
  high: '#f97316',
  extreme: '#dc2626',
};

export const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Normal',
  moderate: 'Warning',
  high: 'Danger',
  extreme: 'Extreme',
};

export const SCORE_RANGES = [
  { min: 0, max: 30, level: 'low' as RiskLevel, label: 'Normal', color: '#3b82f6' },
  { min: 31, max: 55, level: 'moderate' as RiskLevel, label: 'Warning', color: '#eab308' },
  { min: 56, max: 75, level: 'high' as RiskLevel, label: 'Danger', color: '#f97316' },
  { min: 76, max: 100, level: 'extreme' as RiskLevel, label: 'Extreme', color: '#dc2626' },
];

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

export const Z = {
  map: 0,
  mapOverlay: 10,
  sidebar: 20,
  panel: 30,
  header: 40,
  dropdown: 50,
  tooltip: 60,
  toast: 70,
  modal: 80,
} as const;

export const DAKAR_BOUNDS = {
  north: 14.95,
  south: 14.6,
  west: -17.6,
  east: -17.1,
};

export const DAKAR_CENTER: [number, number] = [-17.35, 14.75];

export const FLOOD_ZONES = [
  { name: 'Dakar Plateau', center: [-17.44, 14.68] as [number, number], radius: 0.06, riskBase: 22 },
  { name: 'Parcelles Assainies', center: [-17.43, 14.76] as [number, number], radius: 0.05, riskBase: 50 },
  { name: 'Pikine', center: [-17.38, 14.74] as [number, number], radius: 0.08, riskBase: 72 },
  { name: 'Guediawaye', center: [-17.40, 14.77] as [number, number], radius: 0.07, riskBase: 68 },
  { name: 'Keur Massar', center: [-17.33, 14.77] as [number, number], radius: 0.08, riskBase: 75 },
];
