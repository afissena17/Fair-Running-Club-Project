'use client';

export interface WeeklyTrendPoint {
  weekStart: string;
  weekLabel: string;
  totalDistanceKm: number;
  totalDurationMin: number;
  avgPace: number | null;
  activityCount: number;
}

interface ProgressTrendChartProps {
  data: WeeklyTrendPoint[];
  title?: string;
  subtitle?: string;
}

export function ProgressTrendChart({
  data,
  title = 'Tren Jarak & Pace Mingguan (8 Minggu)',
  subtitle = 'Dihitung eksklusif dari catatan aktivitas resmi.',
}: ProgressTrendChartProps) {
  const maxDist = Math.max(10, ...data.map((d) => d.totalDistanceKm));
  const paceVals = data.map((d) => d.avgPace).filter((v): v is number => v !== null && v > 0);
  const minPace = paceVals.length > 0 ? Math.max(2, Math.floor(Math.min(...paceVals) - 0.5)) : 4;
  const maxPace = paceVals.length > 0 ? Math.ceil(Math.max(...paceVals) + 0.5) : 9;
  const paceRange = Math.max(1, maxPace - minPace);

  const W = 680;
  const H = 220;
  const padL = 44;
  const padR = 44;
  const padT = 22;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const stepX = data.length > 0 ? innerW / data.length : innerW;
  const barW = Math.min(40, stepX * 0.56);

  const linePoints = data
    .map((d, idx) => {
      if (d.avgPace === null || d.avgPace <= 0) return null;
      const cx = padL + stepX * idx + stepX / 2;
      // Faster pace (lower number) renders higher
      const norm = (maxPace - d.avgPace) / paceRange;
      const cy = padT + innerH - norm * innerH;
      return { cx, cy, pace: d.avgPace, label: d.weekLabel };
    })
    .filter((p): p is { cx: number; cy: number; pace: number; label: string } => p !== null);

  const polyline = linePoints.map((p) => `${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(' ');
  const totalDist = data.reduce((s, d) => s + d.totalDistanceKm, 0);
  const totalCount = data.reduce((s, d) => s + d.activityCount, 0);

  return (
    <section className="frc-card p-5 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E4E1D8] pb-3">
        <div>
          <h2 className="font-display text-xl font-bold uppercase text-[#111315]">{title}</h2>
          <p className="text-xs text-[#525860] mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#111315] font-semibold">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#111315]" aria-hidden="true" />
            Jarak ({totalDist.toFixed(1)} km)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#9A280A] font-semibold">
            <span className="h-1 w-4 rounded bg-[#C83812]" aria-hidden="true" />
            Pace ({totalCount} sesi)
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${title}: total ${totalDist.toFixed(1)} km dalam ${totalCount} sesi`}
          className="w-full min-w-[520px] h-auto block"
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = padT + innerH - t * innerH;
            const kmVal = Math.round(maxDist * t);
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#E4E1D8" strokeWidth="1" />
                <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#525860">
                  {kmVal}
                </text>
              </g>
            );
          })}

          {/* Distance Bars */}
          {data.map((d, idx) => {
            const x = padL + stepX * idx + (stepX - barW) / 2;
            const barH = Math.max(d.totalDistanceKm > 0 ? 4 : 0, (d.totalDistanceKm / maxDist) * innerH);
            const y = padT + innerH - barH;
            const isLatest = idx === data.length - 1;
            return (
              <g key={d.weekStart}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx="3"
                  fill={isLatest ? '#C83812' : '#111315'}
                >
                  <title>
                    Minggu {d.weekLabel}: {d.totalDistanceKm} km ({d.activityCount} sesi
                    {d.avgPace !== null ? `, pace ${d.avgPace} mnt/km` : ''})
                  </title>
                </rect>
                {d.totalDistanceKm > 0 && (
                  <text
                    x={x + barW / 2}
                    y={y - 5}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="700"
                    fill="#111315"
                  >
                    {d.totalDistanceKm}
                  </text>
                )}
                <text
                  x={padL + stepX * idx + stepX / 2}
                  y={H - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#525860"
                >
                  {d.weekLabel}
                </text>
              </g>
            );
          })}

          {/* Pace Trend Line */}
          {linePoints.length >= 2 && (
            <polyline
              fill="none"
              stroke="#C83812"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polyline}
            />
          )}
          {linePoints.map((p) => (
            <circle key={`${p.cx}-${p.cy}`} cx={p.cx} cy={p.cy} r="3.5" fill="#FFFFFF" stroke="#C83812" strokeWidth="2">
              <title>Minggu {p.label}: avg pace {p.pace} mnt/km</title>
            </circle>
          ))}

          {/* Right axis labels for pace */}
          {paceVals.length > 0 && (
            <>
              <text x={W - padR + 8} y={padT + 4} fontSize="9" fill="#9A280A">
                {minPace} mnt
              </text>
              <text x={W - padR + 8} y={padT + innerH + 4} fontSize="9" fill="#9A280A">
                {maxPace} mnt
              </text>
            </>
          )}
        </svg>
      </div>
    </section>
  );
}
