import type { RiskLevel } from '../types';

// ── KPI Sparklines (last 8 weeks) ──────────────────────────────
export const KPI_SPARKLINES = {
  assessments: [210, 245, 238, 267, 291, 318, 334, 362],
  exposure: [1.82, 1.95, 1.88, 2.04, 2.18, 2.31, 2.41, 2.47],
  highRisk: [18.2, 17.8, 19.1, 20.3, 21.0, 22.1, 22.8, 23.2],
  confidence: [84.1, 85.2, 84.8, 86.3, 86.9, 87.1, 87.0, 87.3],
};

// ── Zone Risk Data ─────────────────────────────────────────────
export interface ZoneData {
  name: string;
  score: number;
  risk: RiskLevel;
  policies: number;
  change: number;
}

export const ZONE_DATA: ZoneData[] = [
  { name: 'Pikine',              score: 74, risk: 'high',     policies: 489, change: +3.2 },
  { name: 'Guédiawaye',         score: 71, risk: 'high',     policies: 342, change: +1.8 },
  { name: 'Keur Massar',        score: 65, risk: 'high',     policies: 267, change: +5.1 },
  { name: 'Parcelles Assainies',score: 55, risk: 'moderate', policies: 384, change: -0.4 },
  { name: 'Dakar Centre',       score: 48, risk: 'moderate', policies: 521, change: +0.9 },
  { name: 'Ouakam',             score: 35, risk: 'moderate', policies: 298, change: -1.2 },
  { name: 'Yoff',               score: 31, risk: 'low',      policies: 243, change: -2.1 },
  { name: 'Almadies',           score: 22, risk: 'low',      policies: 303, change: -0.8 },
];

// ── Monthly Seasonal Flood Probability ────────────────────────
export interface MonthlyData {
  monthFr: string;
  monthEn: string;
  short: string;
  risk: number;
  precip: number;
}

export const MONTHLY_DATA: MonthlyData[] = [
  { monthFr: 'Janvier',   monthEn: 'January',   short: 'Jan', risk: 2,  precip: 0   },
  { monthFr: 'Février',   monthEn: 'February',  short: 'Feb', risk: 2,  precip: 0   },
  { monthFr: 'Mars',      monthEn: 'March',      short: 'Mar', risk: 3,  precip: 1   },
  { monthFr: 'Avril',     monthEn: 'April',      short: 'Apr', risk: 4,  precip: 3   },
  { monthFr: 'Mai',       monthEn: 'May',        short: 'May', risk: 8,  precip: 12  },
  { monthFr: 'Juin',      monthEn: 'June',       short: 'Jun', risk: 22, precip: 45  },
  { monthFr: 'Juillet',   monthEn: 'July',       short: 'Jul', risk: 68, precip: 132 },
  { monthFr: 'Août',      monthEn: 'August',     short: 'Aug', risk: 85, precip: 187 },
  { monthFr: 'Septembre', monthEn: 'September',  short: 'Sep', risk: 72, precip: 148 },
  { monthFr: 'Octobre',   monthEn: 'October',    short: 'Oct', risk: 38, precip: 62  },
  { monthFr: 'Novembre',  monthEn: 'November',   short: 'Nov', risk: 12, precip: 8   },
  { monthFr: 'Décembre',  monthEn: 'December',   short: 'Dec', risk: 4,  precip: 1   },
];

// ── Portfolio Breakdown ────────────────────────────────────────
export interface PortfolioSlice {
  labelFr: string;
  labelEn: string;
  level: RiskLevel;
  percentage: number;
  count: number;
  color: string;
}

export const PORTFOLIO_DATA: PortfolioSlice[] = [
  { labelFr: 'Faible (0–30)',   labelEn: 'Low (0–30)',      level: 'low',      percentage: 44.8, count: 1275, color: '#3b82f6' },
  { labelFr: 'Modéré (31–55)', labelEn: 'Moderate (31–55)',level: 'moderate', percentage: 32.1, count: 913,  color: '#eab308' },
  { labelFr: 'Élevé (56–75)',  labelEn: 'High (56–75)',    level: 'high',     percentage: 14.9, count: 424,  color: '#f97316' },
  { labelFr: 'Extrême (76+)',  labelEn: 'Extreme (76+)',   level: 'extreme',  percentage: 8.2,  count: 233,  color: '#dc2626' },
];

// ── Historical Annual Data ─────────────────────────────────────
export interface AnnualData {
  year: number;
  floodEvent: boolean;
  avgScore: number;
  claimsXOF: number; // in billions XOF
}

export const ANNUAL_DATA: AnnualData[] = [
  { year: 2015, floodEvent: false, avgScore: 28, claimsXOF: 2.1 },
  { year: 2016, floodEvent: true,  avgScore: 64, claimsXOF: 8.7 },
  { year: 2017, floodEvent: true,  avgScore: 52, claimsXOF: 6.2 },
  { year: 2018, floodEvent: true,  avgScore: 58, claimsXOF: 7.8 },
  { year: 2019, floodEvent: true,  avgScore: 61, claimsXOF: 9.1 },
  { year: 2020, floodEvent: true,  avgScore: 55, claimsXOF: 7.4 },
  { year: 2021, floodEvent: false, avgScore: 32, claimsXOF: 2.8 },
  { year: 2022, floodEvent: false, avgScore: 38, claimsXOF: 3.5 },
  { year: 2023, floodEvent: false, avgScore: 41, claimsXOF: 4.2 },
  { year: 2024, floodEvent: false, avgScore: 44, claimsXOF: 4.9 },
];

// ── Recent Assessments (Portfolio Table) ──────────────────────
export interface Assessment {
  id: string;
  address: string;
  zone: string;
  score: number;
  risk: RiskLevel;
  confidence: number;
  date: string;
  actionFr: string;
  actionEn: string;
  premium_adj: string;
}

export const RECENT_ASSESSMENTS: Assessment[] = [
  { id: 'DK-2847', address: 'Av. Bourguiba, Pikine',          zone: 'Pikine',              score: 82, risk: 'extreme',  confidence: 0.91, date: '15 Jan 2025', actionFr: 'Décision humaine requise',      actionEn: 'Human decision required',         premium_adj: '+45%' },
  { id: 'DK-2846', address: 'Rue 10, Guédiawaye',             zone: 'Guédiawaye',          score: 74, risk: 'high',     confidence: 0.88, date: '15 Jan 2025', actionFr: 'Vérification terrain',          actionEn: 'Field verification',              premium_adj: '+28%' },
  { id: 'DK-2845', address: 'VDN, Parcelles Assainies',       zone: 'Parcelles Assainies', score: 71, risk: 'high',     confidence: 0.85, date: '14 Jan 2025', actionFr: 'Vérification terrain',          actionEn: 'Field verification',              premium_adj: '+24%' },
  { id: 'DK-2844', address: 'Keur Massar Centre',             zone: 'Keur Massar',         score: 68, risk: 'high',     confidence: 0.79, date: '14 Jan 2025', actionFr: 'Revue du dossier',              actionEn: 'File review',                     premium_adj: '+18%' },
  { id: 'DK-2843', address: 'Sacré-Cœur III, Dakar',          zone: 'Dakar Centre',        score: 48, risk: 'moderate', confidence: 0.92, date: '13 Jan 2025', actionFr: 'Revue du dossier',              actionEn: 'File review',                     premium_adj: '+8%'  },
  { id: 'DK-2842', address: 'Mermoz, Dakar',                  zone: 'Dakar Centre',        score: 41, risk: 'moderate', confidence: 0.94, date: '13 Jan 2025', actionFr: 'Revue du dossier',              actionEn: 'File review',                     premium_adj: '+5%'  },
  { id: 'DK-2841', address: 'Route des Almadies, Dakar',      zone: 'Almadies',            score: 23, risk: 'low',      confidence: 0.96, date: '12 Jan 2025', actionFr: 'Souscription standard',         actionEn: 'Standard underwriting',           premium_adj: 'Std'  },
  { id: 'DK-2840', address: 'Yoff Village, Dakar',            zone: 'Yoff',                score: 31, risk: 'low',      confidence: 0.89, date: '12 Jan 2025', actionFr: 'Souscription standard',         actionEn: 'Standard underwriting',           premium_adj: 'Std'  },
  { id: 'DK-2839', address: 'Cambérène, Dakar',               zone: 'Pikine',              score: 77, risk: 'extreme',  confidence: 0.82, date: '11 Jan 2025', actionFr: 'Décision humaine requise',      actionEn: 'Human decision required',         premium_adj: '+38%' },
  { id: 'DK-2838', address: 'Ouakam, Rue 5',                  zone: 'Ouakam',              score: 35, risk: 'moderate', confidence: 0.87, date: '11 Jan 2025', actionFr: 'Revue du dossier',              actionEn: 'File review',                     premium_adj: '+3%'  },
  { id: 'DK-2837', address: 'Grand-Yoff, Dakar',              zone: 'Dakar Centre',        score: 54, risk: 'moderate', confidence: 0.83, date: '10 Jan 2025', actionFr: 'Revue du dossier',              actionEn: 'File review',                     premium_adj: '+11%' },
  { id: 'DK-2836', address: 'Thiaroye sur Mer',               zone: 'Pikine',              score: 79, risk: 'extreme',  confidence: 0.76, date: '10 Jan 2025', actionFr: 'Décision humaine requise',      actionEn: 'Human decision required',         premium_adj: '+42%' },
];
