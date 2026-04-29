import { useState } from 'react';
import { LayoutDashboard, BarChart2, FileText, Radio, Settings, AlertTriangle } from 'lucide-react';
import { useStore } from '../store';
import { Z } from '../types';

const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, labelFr: 'Carte', labelEn: 'Map' },
  { id: 'analytics', icon: BarChart2, labelFr: 'Analytiques', labelEn: 'Analytics' },
  { id: 'reports', icon: FileText, labelFr: 'Rapports', labelEn: 'Reports' },
  { id: 'sensors', icon: Radio, labelFr: 'Capteurs IoT', labelEn: 'IoT Sensors' },
  { id: 'settings', icon: Settings, labelFr: 'Paramètres', labelEn: 'Settings' },
];

export default function IconNav() {
  const [expanded, setExpanded] = useState(false);
  const activeNavItem = useStore((s) => s.activeNavItem);
  const setActiveNavItem = useStore((s) => s.setActiveNavItem);
  const locale = useStore((s) => s.locale);

  return (
    <div
      className="h-full flex flex-col py-3 px-1.5 shrink-0"
      style={{
        width: expanded ? '160px' : '56px',
        transition: 'width 220ms cubic-bezier(0.32, 0.72, 0, 1)',
        zIndex: Z.sidebar,
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      {NAV_ITEMS.map(({ id, icon: Icon, labelFr, labelEn }) => {
        const isActive = activeNavItem === id;
        const label = locale === 'fr' ? labelFr : labelEn;
        return (
          <button
            key={id}
            onClick={() => setActiveNavItem(id)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 focus-visible:outline-none"
            style={{
              minWidth: '40px',
              background: isActive ? 'rgba(255,255,255,0.08)' : 'transparent',
              color: isActive ? '#fff' : 'rgba(255,255,255,0.35)',
            }}
            onMouseEnter={(e) => {
              if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
              if (!isActive) e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
            }}
            onMouseLeave={(e) => {
              if (!isActive) e.currentTarget.style.background = 'transparent';
              if (!isActive) e.currentTarget.style.color = 'rgba(255,255,255,0.35)';
            }}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon
              className="w-[18px] h-[18px] shrink-0"
              strokeWidth={isActive ? 2 : 1.5}
              style={{ opacity: isActive ? 1 : 0.7 }}
            />
            <span
              className="text-[12px] font-medium whitespace-nowrap overflow-hidden"
              style={{
                opacity: expanded ? 1 : 0,
                maxWidth: expanded ? '100px' : '0',
                transition: 'opacity 150ms ease, max-width 200ms ease',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
              }}
            >
              {label}
            </span>
          </button>
        );
      })}

      <div className="flex-1" />

      <button
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 focus-visible:outline-none"
        style={{
          minWidth: '40px',
          background: 'rgba(220,38,38,0.06)',
          color: 'rgba(220,38,38,0.6)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(220,38,38,0.1)';
          e.currentTarget.style.color = 'rgba(220,38,38,0.9)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(220,38,38,0.06)';
          e.currentTarget.style.color = 'rgba(220,38,38,0.6)';
        }}
        aria-label={locale === 'fr' ? 'Alerte urgente' : 'Emergency Alert'}
      >
        <AlertTriangle className="w-[18px] h-[18px] shrink-0" strokeWidth={1.5} />
        <span
          className="text-[12px] font-semibold whitespace-nowrap overflow-hidden"
          style={{
            opacity: expanded ? 1 : 0,
            maxWidth: expanded ? '110px' : '0',
            transition: 'opacity 150ms ease, max-width 200ms ease',
          }}
        >
          {locale === 'fr' ? 'Alerte urgente' : 'Emergency Alert'}
        </span>
      </button>
    </div>
  );
}
