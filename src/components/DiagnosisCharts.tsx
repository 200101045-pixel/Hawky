import { useState } from 'react';

interface TrendPoint {
  label: string;
  web: number;
  rto: number;
}

export function ReturnsTrendChart({
  data,
  target,
}: {
  data: TrendPoint[];
  target: number;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 760;
  const h = 230;
  const pad = { top: 18, right: 20, bottom: 30, left: 40 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const maxY = 30;

  const x = (i: number) => pad.left + (i / (data.length - 1)) * innerW;
  const y = (val: number) => pad.top + innerH - (val / maxY) * innerH;

  const webPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.web).toFixed(1)}`)
    .join(' ');
  const rtoPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.rto).toFixed(1)}`)
    .join(' ');

  const hovered = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="space-y-3">
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Web returns vs RTO vs 12% target"
        >
          {[0, 10, 20, 30].map((tick) => (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={w - pad.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke="#EAE8E2"
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={y(tick) + 4}
                textAnchor="end"
                className="fill-[#84817A] text-[11px] font-mono"
              >
                {tick}%
              </text>
            </g>
          ))}

          {/* Flat 12% target line */}
          <line
            x1={pad.left}
            x2={w - pad.right}
            y1={y(target)}
            y2={y(target)}
            stroke="#1D6B43"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* RTO line */}
          <path
            d={rtoPath}
            fill="none"
            stroke="#C84B31"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Web customer returns line */}
          <path
            d={webPath}
            fill="none"
            stroke="#2457A6"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* X labels */}
          {data.map((d, i) =>
            i % 2 === 0 || i === data.length - 1 ? (
              <text
                key={d.label}
                x={x(i)}
                y={h - 6}
                textAnchor="middle"
                className="fill-[#84817A] text-[11px] font-sans"
              >
                {d.label}
              </text>
            ) : null,
          )}

          {/* Hover vertical line & points */}
          {hoverIdx !== null && (
            <g>
              <line
                x1={x(hoverIdx)}
                x2={x(hoverIdx)}
                y1={pad.top}
                y2={h - pad.bottom}
                stroke="#D4D1C8"
                strokeWidth="1"
              />
              <circle
                cx={x(hoverIdx)}
                cy={y(data[hoverIdx].web)}
                r="4"
                fill="#2457A6"
              />
              <circle
                cx={x(hoverIdx)}
                cy={y(data[hoverIdx].rto)}
                r="4"
                fill="#C84B31"
              />
            </g>
          )}

          {/* Invisible hit targets */}
          {data.map((d, i) => (
            <rect
              key={`hit-${d.label}`}
              x={x(i) - innerW / (data.length * 2)}
              y={pad.top}
              width={innerW / data.length}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          ))}
        </svg>

        {hovered && hoverIdx !== null && (
          <div className="absolute top-1 right-2 bg-surface border border-line rounded-lg px-3 py-1.5 text-[12px] font-mono tabular-nums pointer-events-none flex items-center gap-3">
            <span className="text-ink-muted font-sans">{hovered.label}</span>
            <span className="text-[#2457A6]">Web {hovered.web}%</span>
            <span className="text-attention">RTO {hovered.rto}%</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-5 text-[12px] text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-0.5 bg-[#2457A6] inline-block" />
          Web customer returns
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-0.5 bg-attention inline-block" />
          RTO (COD orders)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-0.5 border-t border-dashed border-positive inline-block" />
          Target (12%)
        </span>
      </div>
    </div>
  );
}

export function VendorOverlayChart({
  data,
}: {
  data: { month: string; withoutClaim: number; withClaim: number | null }[];
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 720;
  const h = 220;
  const pad = { top: 18, right: 24, bottom: 30, left: 40 };
  const innerW = w - pad.left - pad.right;
  const innerH = h - pad.top - pad.bottom;
  const maxY = 45;

  const x = (i: number) => pad.left + (i / (data.length - 1)) * innerW;
  const y = (val: number) => pad.top + innerH - (val / maxY) * innerH;

  const withoutPath = data
    .map(
      (d, i) =>
        `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.withoutClaim).toFixed(1)}`,
    )
    .join(' ');

  const withPoints = data
    .map((d, i) => (d.withClaim !== null ? { i, v: d.withClaim } : null))
    .filter((p): p is { i: number; v: number } => p !== null);

  const withPath = withPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`)
    .join(' ');

  const hovered = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="space-y-3">
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Returns jumped only on ads with the 16-inch claim"
        >
          {[0, 10, 20, 30, 40].map((tick) => (
            <g key={tick}>
              <line
                x1={pad.left}
                x2={w - pad.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke="#EAE8E2"
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={y(tick) + 4}
                textAnchor="end"
                className="fill-[#84817A] text-[11px] font-mono"
              >
                {tick}%
              </text>
            </g>
          ))}

          {/* Vendor switch vertical marker */}
          <line
            x1={x(2)}
            x2={x(2)}
            y1={pad.top}
            y2={h - pad.bottom}
            stroke="#D4D1C8"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <text
            x={x(2) + 6}
            y={pad.top + 10}
            className="fill-[#84817A] text-[10px] font-sans"
          >
            Mar · Overlay + vendor change
          </text>

          <path
            d={withoutPath}
            fill="none"
            stroke="#595751"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d={withPath}
            fill="none"
            stroke="#2457A6"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {withPoints.map((p) => (
            <circle key={p.i} cx={x(p.i)} cy={y(p.v)} r="3.2" fill="#2457A6" />
          ))}

          {data.map((d, i) => (
            <text
              key={d.month}
              x={x(i)}
              y={h - 6}
              textAnchor="middle"
              className="fill-[#84817A] text-[11px] font-sans"
            >
              {d.month}
            </text>
          ))}

          {data.map((d, i) => (
            <rect
              key={`vhit-${d.month}`}
              x={x(i) - innerW / (data.length * 2)}
              y={pad.top}
              width={innerW / data.length}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          ))}
        </svg>

        {hovered && (
          <div className="absolute top-1 right-2 bg-surface border border-line rounded-lg px-3 py-1.5 text-[12px] font-mono tabular-nums pointer-events-none flex items-center gap-3">
            <span className="text-ink-muted font-sans">{hovered.month}</span>
            <span className="text-ink-secondary">
              No claim {hovered.withoutClaim}%
            </span>
            {hovered.withClaim !== null && (
              <span className="text-[#2457A6]">
                16&quot; claim {hovered.withClaim}%
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-5 text-[12px] text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-0.5 bg-[#2457A6] inline-block" />
          Ads with 16-inch claim
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-0.5 bg-[#595751] inline-block" />
          Ads without claim
        </span>
      </div>
    </div>
  );
}

export function ThirtyPercentDonut({
  customerReturnPct,
  rtoPct,
  keptPct,
}: {
  customerReturnPct: number;
  rtoPct: number;
  keptPct: number;
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const keptLen = (keptPct / 100) * c;
  const retLen = (customerReturnPct / 100) * c;
  const rtoLen = (rtoPct / 100) * c;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <svg
        viewBox="0 0 132 132"
        className="w-[132px] h-[132px] shrink-0 -rotate-90"
        role="img"
        aria-label="Breakdown of returns, RTO, and kept orders"
      >
        <circle
          cx="66"
          cy="66"
          r={r}
          fill="none"
          stroke="#1D6B43"
          strokeWidth="18"
          strokeDasharray={`${keptLen} ${c}`}
          strokeDashoffset="0"
        />
        <circle
          cx="66"
          cy="66"
          r={r}
          fill="none"
          stroke="#2457A6"
          strokeWidth="18"
          strokeDasharray={`${retLen} ${c}`}
          strokeDashoffset={-keptLen}
        />
        <circle
          cx="66"
          cy="66"
          r={r}
          fill="none"
          stroke="#C84B31"
          strokeWidth="18"
          strokeDasharray={`${rtoLen} ${c}`}
          strokeDashoffset={-(keptLen + retLen)}
        />
      </svg>

      <div className="space-y-2.5 text-[13px] w-full">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-[#2457A6]" />
            Customer returns (web)
          </span>
          <span className="font-mono font-medium text-ink tabular-nums">
            {customerReturnPct.toFixed(1)}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-attention" />
            RTO (COD orders)
          </span>
          <span className="font-mono font-medium text-ink tabular-nums">
            {rtoPct.toFixed(1)}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <span className="w-2.5 h-2.5 rounded-[3px] bg-positive" />
            Kept
          </span>
          <span className="font-mono font-medium text-ink tabular-nums">
            {keptPct.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
}
