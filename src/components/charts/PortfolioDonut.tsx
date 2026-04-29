import type { PortfolioSlice } from "../../data/mockData";

interface PortfolioDonutProps {
  data: PortfolioSlice[];
  locale: "fr" | "en";
}

export default function PortfolioDonut({ data, locale }: PortfolioDonutProps) {
  const size = 120;
  const cx = size / 2;
  const cy = size / 2;
  const r = 44;
  const innerR = 30;
  const gap = 2; // degrees gap between segments

  const segments = data.reduce<
    Array<PortfolioSlice & { start: number; end: number }>
  >((acc, slice) => {
    const prev = acc[acc.length - 1];
    const start = prev ? prev.end : 0;
    const end = start + slice.percentage;
    return [...acc, { ...slice, start, end }];
  }, []);

  function polarToCartesian(angle: number, radius: number) {
    const rad = ((angle - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  }

  function arcPath(startDeg: number, endDeg: number) {
    const s = startDeg + gap / 2;
    const e = endDeg - gap / 2;
    if (e - s <= 0) return "";
    const large = e - s > 180 ? 1 : 0;
    const o1 = polarToCartesian(s, r);
    const o2 = polarToCartesian(e, r);
    const i1 = polarToCartesian(e, innerR);
    const i2 = polarToCartesian(s, innerR);
    return `M${o1.x.toFixed(2)},${o1.y.toFixed(2)} A${r},${r} 0 ${large} 1 ${o2.x.toFixed(2)},${o2.y.toFixed(2)} L${i1.x.toFixed(2)},${i1.y.toFixed(2)} A${innerR},${innerR} 0 ${large} 0 ${i2.x.toFixed(2)},${i2.y.toFixed(2)} Z`;
  }

  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="flex items-center gap-6">
      {/* Donut */}
      <div className="relative shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {segments.map((seg) => (
            <path
              key={seg.labelEn}
              d={arcPath(seg.start * 3.6, seg.end * 3.6)}
              fill={seg.color}
              opacity={0.85}
            />
          ))}
          {/* Center label */}
          <text
            x={cx}
            y={cy - 4}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="white"
            fontFamily="Inter, sans-serif"
          >
            {total.toLocaleString()}
          </text>
          <text
            x={cx}
            y={cy + 9}
            textAnchor="middle"
            fontSize="7"
            fill="rgba(255,255,255,0.4)"
            fontFamily="Inter, sans-serif"
          >
            {locale === "fr" ? "polices" : "policies"}
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div className="flex-1 space-y-2.5 min-w-0">
        {data.map((slice) => (
          <div key={slice.labelEn} className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: slice.color }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-white/50 truncate">
                  {locale === "fr" ? slice.labelFr : slice.labelEn}
                </span>
                <span className="text-[11px] font-semibold tabular-nums text-white/80 shrink-0">
                  {slice.percentage}%
                </span>
              </div>
              <div
                className="h-[3px] rounded-full mt-1 overflow-hidden"
                style={{ background: "rgba(255,255,255,0.05)" }}
              >
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${slice.percentage}%`,
                    backgroundColor: slice.color,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
