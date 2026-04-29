import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Map,
  BarChart2,
  Building2,
  FileText,
  Crosshair,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  Info,
  Menu,
} from 'lucide-react';
import { useStore } from '../store';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { Button } from './ui/button';

// ─── Types ────────────────────────────────────────────────────────────────────

type ActiveView =
  | 'overview'
  | 'map'
  | 'analytics'
  | 'portfolio'
  | 'reports'
  | 'alerts'
  | 'settings';

interface NavItemDef {
  id: string;
  icon: LucideIcon;
  labelFr: string;
  labelEn: string;
  view: ActiveView;
  badge?: string;
}

interface NavGroupDef {
  sectionFr: string;
  sectionEn: string;
  items: NavItemDef[];
}

// ─── Navigation data ──────────────────────────────────────────────────────────

const NAV_GROUPS: NavGroupDef[] = [
  {
    sectionFr: 'RISQUE INTELLIGENCE',
    sectionEn: 'RISK INTELLIGENCE',
    items: [
      {
        id: 'overview',
        icon: LayoutDashboard,
        labelFr: 'Vue globale',
        labelEn: 'Overview',
        view: 'overview',
      },
      {
        id: 'map',
        icon: Map,
        labelFr: 'Carte',
        labelEn: 'Map View',
        view: 'map',
      },
    ],
  },
  {
    sectionFr: 'PORTEFEUILLE',
    sectionEn: 'PORTFOLIO',
    items: [
      {
        id: 'analytics',
        icon: BarChart2,
        labelFr: 'Analytiques',
        labelEn: 'Analytics',
        view: 'analytics',
      },
      {
        id: 'portfolio',
        icon: Building2,
        labelFr: 'Propriétés',
        labelEn: 'Properties',
        view: 'portfolio',
      },
    ],
  },
  {
    sectionFr: 'OUTILS',
    sectionEn: 'TOOLS',
    items: [
      {
        id: 'reports',
        icon: FileText,
        labelFr: 'Rapports',
        labelEn: 'Reports',
        view: 'reports',
      },
      {
        id: 'ai-scoring',
        icon: Crosshair,
        labelFr: 'Évaluation IA',
        labelEn: 'AI Scoring',
        view: 'map',
      },
    ],
  },
  {
    sectionFr: 'SURVEILLER',
    sectionEn: 'MONITOR',
    items: [
      {
        id: 'alerts',
        icon: Bell,
        labelFr: 'Alertes',
        labelEn: 'Alerts',
        view: 'alerts',
        badge: 'Alpha',
      },
      {
        id: 'settings',
        icon: Settings,
        labelFr: 'Paramètres',
        labelEn: 'Settings',
        view: 'settings',
      },
    ],
  },
];

// ─── NavButton ─────────────────────────────────────────────────────────────────

interface NavButtonProps {
  icon: LucideIcon;
  label: string;
  isActive: boolean;
  expanded: boolean;
  badge?: string;
  onClick: () => void;
}

function NavButton({
  icon: Icon,
  label,
  isActive,
  expanded,
  badge,
  onClick,
}: NavButtonProps) {
  return (
    <Button
      variant={isActive ? 'default' : 'ghost'}
      size="sm"
      onClick={onClick}
      className={`w-full justify-start gap-2 px-2 ${!isActive ? 'text-white/40 hover:text-white hover:bg-white/10' : ''}`}
      style={{ background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent' }}
    >
      <Icon className="w-3.5 h-3.5" style={{ opacity: isActive ? 1 : 0.7 }} />
      <span
        className="flex-1 text-left text-xs font-medium"
        style={{ opacity: expanded ? 1 : 0, maxWidth: expanded ? '100%' : '0' }}
      >
        {label}
      </span>
      {badge && expanded && (
        <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-400/70 border border-yellow-500/20">
          {badge}
        </span>
      )}
    </Button>
  );
}

// ─── Sidebar ───────────────────────────────────────────────────────────────────

export default function Sidebar() {
  const activeView = useStore((s) => s.activeView);
  const setActiveView = useStore((s) => s.setActiveView);
  const sidebarCollapsed = useStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useStore((s) => s.setSidebarCollapsed);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const setSidebarOpen = useStore((s) => s.setSidebarOpen);
  const locale = useStore((s) => s.locale);

  const isDesktop = useMediaQuery('(min-width: 768px)');

  // On desktop: expanded = not collapsed. On mobile: always expanded when visible.
  const expanded = isDesktop ? !sidebarCollapsed : true;

  const handleNavClick = (view: ActiveView) => {
    setActiveView(view);
    if (!isDesktop) setSidebarOpen(false);
  };

  return (
    <>
      {/* ── Mobile backdrop ──────────────────────────────────────────────── */}
      {!isDesktop && sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            zIndex: 199,
          }}
        />
      )}

      {/* ── Mobile hamburger (only when sidebar is closed) ───────────────── */}
      {!isDesktop && !sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          aria-label={
            locale === 'fr' ? 'Ouvrir la navigation' : 'Open navigation'
          }
          style={{
            position: 'fixed',
            top: '12px',
            left: '12px',
            zIndex: 150,
            width: '34px',
            height: '34px',
            borderRadius: '8px',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: 'rgba(255,255,255,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Menu style={{ width: '15px', height: '15px' }} />
        </button>
      )}

      {/* ── Sidebar shell ────────────────────────────────────────────────── */}
      <aside
        style={{
          position: isDesktop ? 'relative' : 'fixed',
          top: 0,
          left: 0,
          height: '100%',
          width: isDesktop ? (sidebarCollapsed ? '56px' : '224px') : '224px',
          background: '#150f23',
          borderRight: '1px solid #362d59',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          zIndex: isDesktop ? 20 : 200,
          overflow: 'hidden',
          transition: isDesktop
            ? 'width 220ms cubic-bezier(0.32,0.72,0,1)'
            : 'transform 220ms cubic-bezier(0.32,0.72,0,1)',
          transform: !isDesktop
            ? sidebarOpen
              ? 'translateX(0)'
              : 'translateX(-100%)'
            : 'none',
        }}
      >
        {/* ── Logo row ─────────────────────────────────────────────────── */}
        <div
          style={{
            height: '56px',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            gap: '10px',
            borderBottom: '1px solid #362d59',
            flexShrink: 0,
          }}
        >
          <img
            src="/logo_white.png"
            alt="dëkkal"
            style={{ height: '22px', width: 'auto', flexShrink: 0 }}
          />

          <span
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: 'rgba(255,255,255,0.9)',
              letterSpacing: '-0.02em',
              opacity: expanded ? 1 : 0,
              maxWidth: expanded ? '120px' : '0',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              flex: 1,
              transition:
                'opacity 150ms ease, max-width 220ms cubic-bezier(0.32,0.72,0,1)',
            }}
          >
            Dëkkal
          </span>

          {/* Close button – mobile only */}
          {!isDesktop && (
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              style={{
                marginLeft: 'auto',
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.3)',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <X style={{ width: '14px', height: '14px' }} />
            </button>
          )}
        </div>

        {/* ── User section ─────────────────────────────────────────────── */}
        <div
          style={{
            padding: '10px 10px 8px',
            borderBottom: '1px solid #362d59',
            flexShrink: 0,
          }}
        >
          {/* Avatar + name */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 6px',
              borderRadius: '7px',
              overflow: 'hidden',
            }}
          >
            {/* Teal avatar with initials */}
            <div
              style={{
                width: '27px',
                height: '27px',
                borderRadius: '50%',
                background: 'rgba(13,148,136,0.14)',
                border: '1px solid rgba(13,148,136,0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9px',
                fontWeight: 800,
                color: '#2dd4bf',
                flexShrink: 0,
                letterSpacing: '0.04em',
              }}
            >
              AS
            </div>

            {/* Name + organisation */}
            <div
              style={{
                overflow: 'hidden',
                opacity: expanded ? 1 : 0,
                maxWidth: expanded ? '160px' : '0',
                transition:
                  'opacity 150ms ease, max-width 220ms cubic-bezier(0.32,0.72,0,1)',
                whiteSpace: 'nowrap',
              }}
            >
              <div
                style={{
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: 'rgba(255,255,255,0.82)',
                  lineHeight: 1.25,
                }}
              >
                Aminata Sall
              </div>
              <div
                style={{
                  fontSize: '10px',
                  color: 'rgba(255,255,255,0.28)',
                  marginTop: '1px',
                  lineHeight: 1.2,
                }}
              >
                IARD Sénégal
              </div>
            </div>
          </div>

          {/* CMD+K search hint */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '6px',
              padding: '5px 9px',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.025)',
              border: '1px solid rgba(255,255,255,0.055)',
              cursor: 'pointer',
              opacity: expanded ? 1 : 0,
              maxHeight: expanded ? '32px' : '0',
              overflow: 'hidden',
              transition:
                'opacity 150ms ease, max-height 220ms cubic-bezier(0.32,0.72,0,1)',
            }}
          >
            <span
              style={{
                fontSize: '10px',
                color: 'rgba(255,255,255,0.2)',
                flex: 1,
                whiteSpace: 'nowrap',
              }}
            >
              {locale === 'fr' ? 'Rechercher...' : 'Search...'}
            </span>
            <kbd
              style={{
                fontSize: '9px',
                padding: '1px 4px',
                borderRadius: '3px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'rgba(255,255,255,0.2)',
                fontFamily: 'inherit',
                letterSpacing: '0.01em',
                lineHeight: '14px',
              }}
            >
              ⌘K
            </kbd>
          </div>
        </div>

        {/* ── Navigation groups ─────────────────────────────────────────── */}
        <nav
          style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '6px 8px 4px',
            /* hide scrollbar */
            scrollbarWidth: 'none',
          } as React.CSSProperties}
        >
          {NAV_GROUPS.map((group, gi) => {
            const sectionLabel =
              locale === 'fr' ? group.sectionFr : group.sectionEn;
            return (
              <div
                key={group.sectionFr}
                style={{ marginBottom: gi < NAV_GROUPS.length - 1 ? '2px' : 0 }}
              >
                {/* Section label */}
                <div
                  style={{
                    padding: '10px 8px 3px',
                    fontSize: '9px',
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.22)',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    opacity: expanded ? 1 : 0,
                    maxHeight: expanded ? '28px' : '0',
                    transition:
                      'opacity 150ms ease, max-height 220ms cubic-bezier(0.32,0.72,0,1)',
                  }}
                >
                  {sectionLabel}
                </div>

                {/* Items */}
                {group.items.map((item) => (
                  <NavButton
                    key={item.id}
                    icon={item.icon}
                    label={
                      locale === 'fr' ? item.labelFr : item.labelEn
                    }
                    isActive={activeView === item.view}
                    expanded={expanded}
                    badge={item.badge}
                    onClick={() => handleNavClick(item.view)}
                  />
                ))}
              </div>
            );
          })}
        </nav>

        {/* ── Collapse toggle (desktop only) ───────────────────────────── */}
        {isDesktop && (
          <div
            style={{
              padding: '4px 8px',
              borderTop: '1px solid rgba(255,255,255,0.04)',
              flexShrink: 0,
            }}
          >
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={
                sidebarCollapsed
                  ? locale === 'fr'
                    ? 'Développer la barre latérale'
                    : 'Expand sidebar'
                  : locale === 'fr'
                    ? 'Réduire la barre latérale'
                    : 'Collapse sidebar'
              }
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                e.currentTarget.style.color = 'rgba(255,255,255,0.45)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'rgba(255,255,255,0.18)';
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: expanded ? 'flex-end' : 'center',
                padding: '5px 6px',
                borderRadius: '6px',
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.18)',
                cursor: 'pointer',
                transition: 'background 120ms ease, color 120ms ease',
              }}
            >
              {sidebarCollapsed ? (
                <ChevronRight
                  style={{ width: '13px', height: '13px' }}
                  strokeWidth={2.5}
                />
              ) : (
                <ChevronLeft
                  style={{ width: '13px', height: '13px' }}
                  strokeWidth={2.5}
                />
              )}
            </button>
          </div>
        )}

        {/* ── Bottom section ────────────────────────────────────────────── */}
        <div
          style={{
            padding: '8px',
            borderTop: '1px solid rgba(255,255,255,0.04)',
            flexShrink: 0,
          }}
        >
          {/* Pilot Plan badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 8px',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
              marginBottom: '5px',
              opacity: expanded ? 1 : 0,
              maxHeight: expanded ? '32px' : '0',
              overflow: 'hidden',
              transition:
                'opacity 150ms ease, max-height 220ms cubic-bezier(0.32,0.72,0,1)',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.35)',
                flex: 1,
                whiteSpace: 'nowrap',
              }}
            >
              Pilot Plan
            </span>
            <Info
              style={{
                width: '11px',
                height: '11px',
                color: 'rgba(255,255,255,0.18)',
                flexShrink: 0,
              }}
            />
          </div>

          {/* Upgrade to Production button */}
          <Button
            variant="accent"
            size="sm"
            className="w-full justify-center gap-1.5"
          >
            <Zap className="w-3 h-3" strokeWidth={2.5} />
            <span className={expanded ? 'inline' : 'hidden'}>
              → Production
            </span>
          </Button>
        </div>
      </aside>
    </>
  );
}
