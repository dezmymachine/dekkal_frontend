import { useStore } from '../store';
import { Z } from '../types';

export default function StatusBar() {
  const selectedLocation = useStore((s) => s.selectedLocation);
  const isLoading = useStore((s) => s.isLoading);
  const isMockData = useStore((s) => s.isMockData);
  const locale = useStore((s) => s.locale);

  const lat = selectedLocation?.lat ?? 14.7147;
  const lon = selectedLocation?.lon ?? -17.4677;
  const latStr = `${lat.toFixed(4)}°N`;
  const lonStr = `${Math.abs(lon).toFixed(4)}°W`;

  const syncLabel = isLoading
    ? locale === 'fr' ? 'CHARGEMENT' : 'LOADING'
    : isMockData
    ? 'MOCK DATA'
    : locale === 'fr' ? 'EN DIRECT' : 'LIVE';
  const syncColor = isLoading ? 'rgba(234,179,8,0.8)' : isMockData ? 'rgba(249,115,22,0.8)' : 'rgba(34,197,94,0.8)';

  return (
    <div
      className="h-8 flex items-center px-5 gap-5 shrink-0"
      style={{
        zIndex: Z.header,
        fontSize: '10px',
        fontFamily: 'monospace',
        letterSpacing: '0.04em',
      }}
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <div
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{
            backgroundColor: syncColor,
            boxShadow: `0 0 6px ${syncColor}`,
          }}
        />
        <span style={{ color: syncColor, fontWeight: 600 }}>
          {syncLabel}
        </span>
      </div>

      <div style={{ width: '1px', height: '12px', background: 'rgba(255,255,255,0.05)' }} />

      <div className="flex items-center gap-2 shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }}>
        <span style={{ color: 'rgba(255,255,255,0.15)' }}>LAT</span>
        <span>{latStr}</span>
        <span style={{ color: 'rgba(255,255,255,0.15)', marginLeft: '4px' }}>LONG</span>
        <span>{lonStr}</span>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-3 shrink-0" style={{ fontSize: '9px', color: 'rgba(255,255,255,0.15)' }}>
        <span>© DEKKAL 2026</span>
      </div>
    </div>
  );
}
