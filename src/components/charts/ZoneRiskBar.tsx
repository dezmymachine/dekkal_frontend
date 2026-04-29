import { useEffect, useRef, useState } from 'react';
import type { ZoneData } from '../../data/mockData';
import { RISK_COLORS } from '../../types';

interface ZoneRiskBarProps {
  data: ZoneData[];
  locale: 'fr' | 'en';
}

export default function ZoneRiskBar({ data, locale }: ZoneRiskBarProps) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisible(true);
    }, { threshold: 0.2 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="space-y-2.5">
      {data.map((zone, i) => {
        const color = RISK_COLORS[zone.risk];
        const delay = i * 60;
        return (
          <div key={zone.name} className="group">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] text-white/60 truncate max-w-[130px] group-hover:text-white/90 transition-colors">
                {zone.name}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className="text-[10px] font-medium"
                  style={{ color: zone.change >= 0 ? '#f97316' : '#22c55e' }}
                >
                  {zone.change >= 0 ? '▲' : '▼'} {Math.abs(zone.change).toFixed(1)}%
                </span>
                <span className="text-[12px] font-bold tabular-nums" style={{ color }}>
                  {zone.score}
                </span>
              </div>
            </div>
            <div className="h-[5px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: visible ? `${zone.score}%` : '0%',
                  backgroundColor: color,
                  boxShadow: `0 0 8px ${color}60`,
                  transition: `width 600ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
                }}
              />
            </div>
            <div className="mt-0.5 text-[9px] text-white/25">
              {zone.policies} {locale === 'fr' ? 'polices' : 'policies'}
            </div>
          </div>
        );
      })}
    </div>
  );
}
