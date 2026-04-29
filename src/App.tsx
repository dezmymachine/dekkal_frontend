import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import { useEffect, lazy, Suspense } from "react";
import Homepage from "./pages/Homepage";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import ScorePanel from "./components/ScorePanel";
import RightPanel from "./components/RightPanel";
import FloodMap from "./components/FloodMap";
import StatusBar from "./components/StatusBar";
import ToastContainer from "./components/Toast";
import KeyboardShortcutsHelp from "./components/KeyboardShortcutsHelp";
import OnboardingTour from "./components/OnboardingTour";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { useStore } from "./store";

// Lazy load heavy pages
const DashboardOverview = lazy(() => import("./pages/DashboardOverview"));
const AnalyticsPage = lazy(() => import("./pages/AnalyticsPage"));
const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));
const ReportsPage = lazy(() => import("./pages/ReportsPage"));
const AlertsPage = lazy(() => import("./pages/AlertsPage"));

function PageSkeleton() {
  return (
    <div className="flex flex-col gap-5 p-6 h-full animate-pulse">
      <div
        className="h-8 w-48 rounded-lg"
        style={{ background: "rgba(255,255,255,0.05)" }}
      />
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-36 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 flex-1">
        <div
          className="rounded-xl"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        />
        <div
          className="rounded-xl"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        />
      </div>
    </div>
  );
}

// ── Map view — the existing full-screen map with floating panels ──────────────
function MapView() {
  useKeyboardShortcuts();
  return (
    <div
      className="flex flex-col h-full w-full overflow-hidden"
      style={{ background: "#000" }}
    >
      <Header />
      <SearchBar />
      <div className="flex flex-1 overflow-hidden relative">
        <div className="flex-1 relative min-w-0">
          <FloodMap />
          <ScorePanel />
          <RightPanel />
        </div>
      </div>
      <StatusBar />
    </div>
  );
}

// ── Settings stub ──────────────────────────────────────────────────────────────
function SettingsPage() {
  const locale = useStore((s) => s.locale);
  const setLocale = useStore((s) => s.setLocale);
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);

  return (
    <div className="flex flex-col gap-6 p-5 md:p-7 overflow-y-auto h-full">
      <div>
        <h1 className="text-xl font-semibold text-white">
          {locale === "fr" ? "Paramètres" : "Settings"}
        </h1>
        <p
          className="text-[13px] mt-1"
          style={{ color: "rgba(255,255,255,0.4)" }}
        >
          {locale === "fr"
            ? "Gérez vos préférences"
            : "Manage your preferences"}
        </p>
      </div>

      <div
        className="rounded-xl p-5 space-y-5 max-w-lg"
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <h2 className="text-[13px] font-medium text-white/70">
          {locale === "fr" ? "Langue" : "Language"}
        </h2>
        <div className="flex gap-2">
          {(["fr", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLocale(l)}
              className="px-4 py-2 rounded-lg text-[13px] font-medium transition-all"
              style={{
                background:
                  locale === l
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(255,255,255,0.04)",
                color: locale === l ? "#fff" : "rgba(255,255,255,0.4)",
                border: `1px solid ${locale === l ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.06)"}`,
              }}
            >
              {l === "fr" ? "Français" : "English"}
            </button>
          ))}
        </div>
      </div>

      <div
        className="rounded-xl p-5 space-y-5 max-w-lg"
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <h2 className="text-[13px] font-medium text-white/70">
          {locale === "fr" ? "Thème" : "Theme"}
        </h2>
        <div className="flex gap-2">
          {(["dark", "light", "system"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className="px-4 py-2 rounded-lg text-[13px] font-medium transition-all capitalize"
              style={{
                background:
                  theme === t
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(255,255,255,0.04)",
                color: theme === t ? "#fff" : "rgba(255,255,255,0.4)",
                border: `1px solid ${theme === t ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.06)"}`,
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div
        className="rounded-xl p-5 max-w-lg"
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <p className="text-[11px] text-white/30">
          Dëkkal Flood Risk Platform · v1.0 · Pilot
        </p>
        <p className="text-[11px] text-white/20 mt-1">
          © 2025 Dëkkal · Dakar, Sénégal
        </p>
      </div>
    </div>
  );
}

// ── Dashboard shell — sidebar + active view ────────────────────────────────────
function Dashboard() {
  const activeView = useStore((s) => s.activeView);
  const theme = useStore((s) => s.theme);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === "dark") {
      html.classList.add("dark");
    } else if (theme === "light") {
      html.classList.remove("dark");
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      html.classList.toggle("dark", prefersDark);
      const mql = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = (e: MediaQueryListEvent) =>
        html.classList.toggle("dark", e.matches);
      mql.addEventListener("change", handler);
      return () => mql.removeEventListener("change", handler);
    }
  }, [theme]);

  const showMap = activeView === "map";

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ background: "#080808" }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        {showMap ? (
          <MapView />
        ) : (
          <Suspense fallback={<PageSkeleton />}>
            {activeView === "overview" && <DashboardOverview />}
            {activeView === "analytics" && <AnalyticsPage />}
            {activeView === "portfolio" && <PortfolioPage />}
            {activeView === "reports" && <ReportsPage />}
            {activeView === "alerts" && <AlertsPage />}
            {activeView === "settings" && <SettingsPage />}
          </Suspense>
        )}
      </div>

      <ToastContainer />
      <KeyboardShortcutsHelp />
      <OnboardingTour />
    </div>
  );
}

// ── Static marketing pages ─────────────────────────────────────────────────────
function NavBar() {
  return (
    <nav
      style={{
        padding: "24px clamp(24px,6vw,64px)",
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
      }}
    >
      <div
        className="liquid-glass flex items-center justify-between rounded-xl px-4 py-2"
        style={{ maxWidth: "1200px", margin: "0 auto" }}
      >
        <Link to="/">
          <img
            src="/logo_white.png"
            alt="dëkkal"
            style={{ height: "28px", width: "auto" }}
          />
        </Link>
        <div className="flex gap-6">
          <Link
            to="/story"
            className="text-white/70 hover:text-white text-[14px] transition-colors no-underline"
          >
            {navigator.language.startsWith("fr") ? "Histoire" : "Story"}
          </Link>
          <Link
            to="/data"
            className="text-white/70 hover:text-white text-[14px] transition-colors no-underline"
          >
            {navigator.language.startsWith("fr") ? "Nos Données" : "Our Data"}
          </Link>
        </div>
        <Link
          to="/dashboard"
          className="btn-primary text-[13px] px-5 py-2 rounded-lg font-medium no-underline"
          style={{ padding: "8px 20px" }}
        >
          Get Started
        </Link>
      </div>
    </nav>
  );
}

function Story() {
  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        backgroundColor: "#000",
        color: "#fff",
        paddingTop: "80px",
        position: "relative",
      }}
    >
      <NavBar />
      <div
        style={{ padding: "80px clamp(24px,6vw,64px) 64px", maxWidth: "800px" }}
      >
        <h1
          style={{
            fontSize: "clamp(36px,6vw,64px)",
            fontWeight: 600,
            marginBottom: "24px",
            letterSpacing: "-0.03em",
          }}
        >
          Notre Histoire
        </h1>
        <p
          style={{
            fontSize: "18px",
            color: "rgba(255,255,255,0.6)",
            lineHeight: 1.7,
            marginBottom: "24px",
          }}
        >
          Dëkkal est né d'un constat simple : les assureurs au Sénégal subissent
          des pertes considérables liées aux inondations — plus de 67 millions
          de dollars par an — sans outils précis pour évaluer le risque à
          l'adresse.
        </p>
        <p
          style={{
            fontSize: "18px",
            color: "rgba(255,255,255,0.6)",
            lineHeight: 1.7,
          }}
        >
          Notre plateforme combine imagerie satellite, données topographiques,
          climatiques et historiques pour produire un score de risque fiable
          pour chaque adresse précise à Dakar.
        </p>
      </div>
    </div>
  );
}

function DataPage() {
  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        backgroundColor: "#000",
        color: "#fff",
        paddingTop: "80px",
        position: "relative",
      }}
    >
      <NavBar />
      <div
        style={{ padding: "80px clamp(24px,6vw,64px) 64px", maxWidth: "800px" }}
      >
        <h1
          style={{
            fontSize: "clamp(36px,6vw,64px)",
            fontWeight: 600,
            marginBottom: "24px",
            letterSpacing: "-0.03em",
          }}
        >
          Nos Données
        </h1>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "16px",
            marginTop: "32px",
          }}
        >
          {[
            {
              label: "Sentinel-1 SAR",
              desc: "Détection des zones inondées par satellite radar",
            },
            {
              label: "SRTM 30m",
              desc: "Modèle numérique de terrain haute résolution",
            },
            {
              label: "CHIRPS + GPM",
              desc: "Précipitations historiques et en temps réel",
            },
            {
              label: "ERA5-Land",
              desc: "Réanalyse météorologique ECMWF 1940–2024",
            },
            {
              label: "SoilGrids ISRIC",
              desc: "Propriétés du sol : argile, sable, humidité",
            },
            {
              label: "OSM Drainage",
              desc: "Réseau de drainage urbain OpenStreetMap",
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "12px",
                padding: "20px",
              }}
            >
              <div
                style={{ fontWeight: 600, marginBottom: "8px", color: "#fff" }}
              >
                {item.label}
              </div>
              <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>
                {item.desc}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Root App ───────────────────────────────────────────────────────────────────
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/story" element={<Story />} />
        <Route path="/data" element={<DataPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
