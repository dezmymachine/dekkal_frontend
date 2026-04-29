import { create } from "zustand";
import type {
  FloodScore,
  ForecastPoint,
  MapStyle,
  ViewOptions,
  ToastItem,
} from "./types";

interface AppState {
  mapStyle: MapStyle;
  setMapStyle: (style: MapStyle) => void;

  viewOptions: ViewOptions;
  toggleViewOption: (key: keyof ViewOptions) => void;

  selectedLocation: {
    name: string;
    quartier?: string;
    commune?: string;
    region?: string;
    lat: number;
    lon: number;
  } | null;
  setSelectedLocation: (loc: AppState["selectedLocation"]) => void;

  score: FloodScore | null;
  setScore: (s: FloodScore | null) => void;
  forecasts: ForecastPoint[];
  setForecasts: (f: ForecastPoint[]) => void;

  isMockData: boolean;
  setIsMockData: (mock: boolean) => void;
  error: string | null;
  setError: (err: string | null) => void;

  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  viewOptionsOpen: boolean;
  setViewOptionsOpen: (open: boolean) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;

  theme: "light" | "dark" | "system";
  setTheme: (theme: "light" | "dark" | "system") => void;

  locale: "fr" | "en";
  setLocale: (locale: "fr" | "en") => void;

  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, "id">) => void;
  removeToast: (id: string) => void;

  shortcutsHelpOpen: boolean;
  setShortcutsHelpOpen: (open: boolean) => void;

  activeNavItem: string;
  setActiveNavItem: (item: string) => void;

  activeView:
    | "overview"
    | "map"
    | "analytics"
    | "portfolio"
    | "reports"
    | "alerts"
    | "settings";
  setActiveView: (view: AppState["activeView"]) => void;
}

export const useStore = create<AppState>((set) => ({
  mapStyle: "map",
  setMapStyle: (style) => set({ mapStyle: style }),

  viewOptions: {
    showFloodRisk: true,
    showStaticRisk: true,
    showDynamicRisk: true,
    showUrbanFlash: false,
    showInundation: false,
    showSignificantEvents: true,
  },
  toggleViewOption: (key) =>
    set((state) => ({
      viewOptions: { ...state.viewOptions, [key]: !state.viewOptions[key] },
    })),

  selectedLocation: null,
  setSelectedLocation: (loc) => set({ selectedLocation: loc }),

  score: null,
  setScore: (s) => set({ score: s }),
  forecasts: [],
  setForecasts: (f) => set({ forecasts: f }),

  isMockData: false,
  setIsMockData: (mock) => set({ isMockData: mock }),
  error: null,
  setError: (err) => set({ error: err }),

  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  sidebarCollapsed: false,
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
  viewOptionsOpen: false,
  setViewOptionsOpen: (open) => set({ viewOptionsOpen: open }),
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  theme:
    (localStorage.getItem("theme") as "light" | "dark" | "system") || "light",
  setTheme: (theme) => {
    localStorage.setItem("theme", theme);
    set({ theme });
  },

  locale: (localStorage.getItem("locale") as "fr" | "en") || "fr",
  setLocale: (locale) => {
    localStorage.setItem("locale", locale);
    set({ locale });
  },

  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: crypto.randomUUID() }],
    })),
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  shortcutsHelpOpen: false,
  setShortcutsHelpOpen: (open) => set({ shortcutsHelpOpen: open }),

  activeNavItem: "dashboard",
  setActiveNavItem: (item) => set({ activeNavItem: item }),

  activeView: "overview",
  setActiveView: (view) => set({ activeView: view }),
}));
