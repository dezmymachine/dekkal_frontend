import { useStore } from '../store';
import { Z } from '../types';

const SEVERITY_LEVELS = [
  { labelFr: 'Extrême', labelEn: 'Extreme', range: '76–100', color: '#dc2626' },
  { labelFr: 'Élevé', labelEn: 'High', range: '56–75', color: '#f97316' },
  { labelFr: 'Modéré', labelEn: 'Moderate', range: '31–55', color: '#eab308' },
  { labelFr: 'Normal', labelEn: 'Normal', range: '0–30', color: '#3b82f6' },
];

export default function RightPanel() {
  const viewOptions = useStore((s) => s.viewOptions);
  const toggleViewOption = useStore((s) => s.toggleViewOption);
  const mapStyle = useStore((s) => s.mapStyle);
  const setMapStyle = useStore((s) => s.setMapStyle);
  const locale = useStore((s) => s.locale);

  return (
    <div
      className="absolute right-4 top-4 w-[160px] flex flex-col rounded-2xl overflow-hidden"
      style={{
        zIndex: Z.panel,
        animation: 'panel-in 0.3s cubic-bezier(0.32, 0.72, 0, 1) 0.05s',
      }}
    >
      {/* Map style toggle */}
      <div className="px-4 pt-4 pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <SectionLabel>{locale === 'fr' ? 'Fond de carte' : 'Map Style'}</SectionLabel>
        <div
          className="flex rounded-lg overflow-hidden mt-2.5"
          style={{ background: 'rgba(255,255,255,0.04)', padding: '2px', gap: '2px' }}
        >
          <MapStyleButton
            active={mapStyle === 'map'}
            onClick={() => setMapStyle('map')}
            label={locale === 'fr' ? 'Carte' : 'Map'}
          />
          <MapStyleButton
            active={mapStyle === 'hybrid'}
            onClick={() => setMapStyle('hybrid')}
            label={locale === 'fr' ? 'Satellite' : 'Sat.'}
          />
        </div>
      </div>

      <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <SectionLabel>
          {locale === 'fr' ? "Options d'affichage" : 'Display Options'}
        </SectionLabel>
        <div className="mt-2.5 space-y-2.5">
          <ToggleRow
            label={locale === 'fr' ? "Risque d'inondation" : 'Flood Risk'}
            checked={viewOptions.showFloodRisk}
            onChange={() => toggleViewOption('showFloodRisk')}
          />
          <ToggleRow
            label={locale === 'fr' ? 'Susceptibilité' : 'Static Risk'}
            checked={viewOptions.showStaticRisk}
            onChange={() => toggleViewOption('showStaticRisk')}
          />
          <ToggleRow
            label={locale === 'fr' ? 'Risque dynamique' : 'Dynamic Risk'}
            checked={viewOptions.showDynamicRisk}
            onChange={() => toggleViewOption('showDynamicRisk')}
          />
          <ToggleRow
            label={locale === 'fr' ? 'Inondations urbaines' : 'Urban Floods'}
            checked={viewOptions.showUrbanFlash}
            onChange={() => toggleViewOption('showUrbanFlash')}
          />
          <ToggleRow
            label={locale === 'fr' ? 'Évènements signif.' : 'Signif. Events'}
            checked={viewOptions.showSignificantEvents}
            onChange={() => toggleViewOption('showSignificantEvents')}
          />
        </div>
      </div>

      <div className="px-4 py-3">
        <SectionLabel>{locale === 'fr' ? 'Sévérité' : 'Severity'}</SectionLabel>
        <div className="mt-2.5 space-y-2">
          {SEVERITY_LEVELS.map((lvl) => (
            <div key={lvl.range} className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{
                  backgroundColor: lvl.color,
                  boxShadow: `0 0 5px ${lvl.color}55`,
                }}
              />
              <div className="flex items-center justify-between flex-1 min-w-0">
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.45)' }} className="truncate">
                  {locale === 'fr' ? lvl.labelFr : lvl.labelEn}
                </span>
                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.2)', marginLeft: '4px', flexShrink: 0 }}>
                  {lvl.range}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="font-semibold uppercase tracking-widest"
      style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.15em' }}
    >
      {children}
    </p>
  );
}

function MapStyleButton({
  active, onClick, label,
}: {
  active: boolean; onClick: () => void; label: string;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-1 py-1 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
      style={{
        fontSize: '10px',
        fontWeight: 700,
        color: active ? '#fff' : 'rgba(255,255,255,0.3)',
        background: active ? 'rgba(255,255,255,0.08)' : 'transparent',
      }}
    >
      {label}
    </button>
  );
}

function ToggleRow({
  label, checked, onChange,
}: {
  label: string; checked: boolean; onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', flex: 1, lineHeight: 1.3 }} className="leading-tight">
        {label}
      </span>
      <button
        onClick={onChange}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className="relative rounded-full transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
        style={{
          width: '28px',
          height: '16px',
          background: checked ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)',
        }}
      >
        <div
          className="absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform"
          style={{ transform: checked ? 'translateX(14px)' : 'translateX(2px)' }}
        />
      </button>
    </div>
  );
}
