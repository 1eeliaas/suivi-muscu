"use client";

import { motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import type { Point } from "@/lib/calc";

const H = 176;
const TOP = 10;
const BOTTOM = 150;
const LEFT = 34;
const RIGHT_PAD = 12;

function nice(x: number) {
  const p = Math.pow(10, Math.floor(Math.log10(x)));
  const f = x / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

/** Five round ticks that cover the data. */
function scale(values: number[]) {
  const mn = Math.min(...values);
  const mx = Math.max(...values);
  let step = nice(Math.max((mx - mn) / 4, Math.abs(mx) * 0.005, 0.1));
  let lo = 0;
  for (let k = 0; k < 12; k++) {
    lo = Math.floor(mn / step) * step;
    if (lo + 4 * step >= mx) break;
    step = nice(step * 1.2);
  }
  // Centre the line vertically when there is spare room above it.
  const spare = Math.floor((lo + 4 * step - mx - (mn - lo)) / (2 * step));
  if (spare > 0 && lo - spare * step >= 0) lo -= spare * step;
  return { lo, step };
}

/**
 * Smooth line chart: dotted fill, dashed grid, pulsing last point,
 * and a crosshair + tooltip when a finger or the mouse moves over it.
 */
export function LineChart({ points, axis, curve, tick, format, label, empty = "Pas encore de données" }: {
  points: Point[];
  axis: [string, string, string];
  curve: boolean;
  tick: (v: number) => string;
  format: (v: number) => string;
  label: string;
  empty?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(312);
  const [active, setActive] = useState<number | null>(null);
  const pid = useId().replace(/:/g, "");

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const right = w - RIGHT_PAD;
  const n = points.length;
  const vals = points.map((p) => p.value);
  const { lo, step } = n ? scale(vals) : { lo: 0, step: 1 };
  const y = (v: number) => BOTTOM - ((v - lo) / (4 * step)) * (BOTTOM - TOP);
  const P: [number, number][] = points.map((p, i) => [n === 1 ? right : LEFT + (i * (right - LEFT)) / (n - 1), y(p.value)]);

  let d = "";
  if (n) {
    d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      if (!curve) {
        d += ` L${P[i + 1][0].toFixed(1)},${P[i + 1][1].toFixed(1)}`;
        continue;
      }
      const p0 = P[Math.max(i - 1, 0)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(i + 2, n - 1)];
      d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
  }
  const area = n > 1 ? `${d} L${P[n - 1][0].toFixed(1)},${BOTTOM} L${P[0][0].toFixed(1)},${BOTTOM} Z` : "";
  const key = points.map((p) => p.title + p.value).join("|");

  const pick = (clientX: number) => {
    if (!n || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    const x = clientX - r.left;
    let best = 0;
    P.forEach((p, i) => {
      if (Math.abs(p[0] - x) < Math.abs(P[best][0] - x)) best = i;
    });
    setActive(best);
  };

  const ai = active != null && active < n ? active : null;
  const tipW = 118;
  const last = n ? P[n - 1] : null;
  const ticks = [0, 1, 2, 3, 4];

  return (
    <div
      ref={wrap}
      className="relative cursor-crosshair select-none"
      style={{ touchAction: "pan-y" }}
      onPointerMove={(e) => pick(e.clientX)}
      onPointerDown={(e) => pick(e.clientX)}
      onPointerLeave={() => setActive(null)}
      onPointerCancel={() => setActive(null)}
    >
      <svg role="img" aria-label={label} width={w} height={H} viewBox={`0 0 ${w} ${H}`} className="block overflow-visible">
        <defs>
          <pattern id={`dots${pid}`} width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="1.25" cy="1.25" r="1.1" fill="#D4D4D4" />
            <circle cx="3.75" cy="3.75" r="1.1" fill="#D4D4D4" />
          </pattern>
        </defs>
        {ticks.map((t) => {
          const ty = BOTTOM - t * ((BOTTOM - TOP) / 4);
          return (
            <g key={t}>
              <line x1={LEFT} x2={right + 2} y1={ty} y2={ty} stroke="#262626" strokeDasharray="3 4" />
              {n > 0 && (
                <text x={LEFT - 8} y={ty} textAnchor="end" dominantBaseline="middle" fontSize="11" fill="#8F8F8F">
                  {tick(lo + t * step)}
                </text>
              )}
            </g>
          );
        })}
        <text x={LEFT} y={169} textAnchor="start" fontSize="11" fill="#8F8F8F">{axis[0]}</text>
        <text x={(LEFT + right) / 2} y={169} textAnchor="middle" fontSize="11" fill="#8F8F8F">{axis[1]}</text>
        <text x={right} y={169} textAnchor="end" fontSize="11" fill="#8F8F8F">{axis[2]}</text>

        {n === 0 && (
          <text x={(LEFT + right) / 2} y={(TOP + BOTTOM) / 2} textAnchor="middle" dominantBaseline="middle" fontSize="13" fill="#8F8F8F">
            {empty}
          </text>
        )}
        {area && (
          <motion.path key={`a${key}`} d={area} fill={`url(#dots${pid})`} initial={{ opacity: 0 }} animate={{ opacity: 0.35 }} transition={{ duration: 0.6, delay: 0.3 }} />
        )}
        {n > 1 && (
          <motion.path
            key={`l${key}`}
            d={d}
            fill="none"
            stroke="#D4D4D4"
            strokeWidth={curve ? 2.5 : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: [0.32, 0.72, 0, 1] }}
          />
        )}
        {last && (
          <g>
            <circle className="pulse" cx={last[0]} cy={last[1]} r="7" fill="#D4D4D4" opacity="0" />
            <circle cx={last[0]} cy={last[1]} r="7.5" fill="#141414" />
            <circle cx={last[0]} cy={last[1]} r="4.5" fill="#D4D4D4" />
          </g>
        )}
        {ai != null && (
          <g>
            <line x1={P[ai][0]} x2={P[ai][0]} y1={6} y2={BOTTOM} stroke="#EDEDED" strokeOpacity="0.3" strokeDasharray="3 3" />
            <circle cx={P[ai][0]} cy={P[ai][1]} r="5" fill="#EDEDED" stroke="#141414" strokeWidth="2.5" />
          </g>
        )}
      </svg>
      {ai != null && (
        <div
          className="pointer-events-none absolute flex flex-col gap-px rounded-[10px] border border-[#333333] bg-[#1C1C1C] px-2.5 py-1.5 shadow-[0_6px_20px_rgba(0,0,0,.5)]"
          style={{ left: Math.min(Math.max(P[ai][0] - tipW / 2, 0), w - tipW), top: Math.max(P[ai][1] - 62, -12), width: tipW }}
        >
          <span className="whitespace-nowrap text-[11px] text-[#8F8F8F]">{points[ai].title}</span>
          <span className="whitespace-nowrap text-sm font-bold">{format(points[ai].value)}</span>
        </div>
      )}
    </div>
  );
}
