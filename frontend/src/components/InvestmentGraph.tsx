import { useEffect, useMemo, useRef, useState } from "react";
import { buildSeries, PROFILES, START_VALUE } from "../game/investment";
import { JessicaMascot } from "./JessicaMascot";

// ---- shared in-game pixel/wood palette (mirrors Quiz.tsx) ----
const WOOD = "#2b2218";
const WOOD_EDGE = "#120d08";
const WOOD_BEVEL = "#4d3d2c";
const PARCHMENT = "#f0e7d6";
const AMBER = "#e0a23b";
const AMBER_MID = "#b67f22";
const AMBER_DARK = "#7e5614";
const GREEN = "#5fd07a";
const GREEN_MID = "#3fae5c";
const GREEN_DARK = "#2c7a40";
const RED = "#e0584f";

// SVG plot geometry (viewBox units)
const VB_W = 100;
const VB_H = 62;
const PAD_L = 3;
const PAD_R = 3;
const PAD_T = 4;
const PAD_B = 8;
const PLOT_W = VB_W - PAD_L - PAD_R;
const PLOT_H = VB_H - PAD_T - PAD_B;

const DRAW_MS = 3200;

/**
 * The animated "here's how your $1,000 did" reveal shown after the strategy
 * decisions. The line draws on from left to right over ~3s, the headline value
 * counts up alongside it, and the stroke is green above the $1,000 start line /
 * red below it (so the all-in crash visibly dips into the red before recovering).
 */
export function InvestmentGraph({ choice, onDone }: { choice: number; onDone: () => void }) {
  const series = useMemo(() => buildSeries(choice), [choice]);
  const profile = PROFILES[choice] ?? PROFILES[0];

  // value bounds with a little headroom, always including the $1,000 line
  const { yMin, yMax } = useMemo(() => {
    const lo = Math.min(START_VALUE, ...series);
    const hi = Math.max(START_VALUE, ...series);
    const pad = Math.max(40, (hi - lo) * 0.12);
    return { yMin: lo - pad, yMax: hi + pad };
  }, [series]);

  const xAt = (i: number) => PAD_L + (i / (series.length - 1)) * PLOT_W;
  const yAt = (v: number) => PAD_T + (1 - (v - yMin) / (yMax - yMin)) * PLOT_H;

  // full line + closed area paths (revealed via an animated clip rect)
  const { linePath, areaPath } = useMemo(() => {
    const pts = series.map((v, i) => `${xAt(i).toFixed(2)},${yAt(v).toFixed(2)}`);
    const line = "M" + pts.join("L");
    const area = `${line}L${xAt(series.length - 1).toFixed(2)},${(PAD_T + PLOT_H).toFixed(2)}L${PAD_L.toFixed(2)},${(PAD_T + PLOT_H).toFixed(2)}Z`;
    return { linePath: line, areaPath: area };
  }, [series, yMin, yMax]);

  // y-position of the $1,000 baseline, as a 0..1 gradient offset
  const baselineY = yAt(START_VALUE);
  const baseOffset = (baselineY - PAD_T) / PLOT_H;

  // ---- draw-on animation driven by rAF ----
  const [progress, setProgress] = useState(0);
  const startRef = useRef(0);
  useEffect(() => {
    let raf = 0;
    const step = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const p = Math.min(1, (ts - startRef.current) / DRAW_MS);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [choice]);

  // value at the animated leading edge
  const fpos = progress * (series.length - 1);
  const i0 = Math.floor(fpos);
  const i1 = Math.min(i0 + 1, series.length - 1);
  const current = series[i0] + (series[i1] - series[i0]) * (fpos - i0);
  const delta = current - START_VALUE;
  const up = delta >= 0;
  const done = progress >= 1;

  const revealW = (progress * PLOT_W).toFixed(2);
  const dotX = xAt(fpos);
  const dotY = yAt(current);

  const gradId = `grad-${choice}`;
  const clipId = `clip-${choice}`;
  const areaGradId = `area-${choice}`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(120% 80% at 50% 38%, #1a130b 0%, #0a0807 100%)",
        fontFamily: "'VT323', monospace",
        display: "flex",
        flexDirection: "column",
        padding: "9cqw 5cqw 5cqw",
      }}
    >
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center", animation: "quizswap .35s ease-out" }}>
        {/* headline value + delta */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "4cqw" }}>
          <div>
            <div style={{ fontFamily: "'Press Start 2P'", fontSize: "2.2cqw", color: AMBER, letterSpacing: "0.06cqw", marginBottom: "2cqw" }}>
              YOUR $1,000
            </div>
            <div style={{ fontFamily: "'Press Start 2P'", fontSize: "6.2cqw", color: PARCHMENT, textShadow: "0 0.5cqw 0 rgba(0,0,0,.5)" }}>
              ${Math.round(current).toLocaleString("en-US")}
            </div>
          </div>
          <div
            style={{
              fontFamily: "'Press Start 2P'",
              fontSize: "3.4cqw",
              color: up ? GREEN : RED,
              textShadow: "0 0.4cqw 0 rgba(0,0,0,.5)",
              paddingBottom: "1cqw",
            }}
          >
            {up ? "+" : "−"}${Math.abs(Math.round(delta)).toLocaleString("en-US")}
          </div>
        </div>

        {/* the chart panel */}
        <div
          style={{
            background: "#1c1610",
            border: "0.8cqw solid " + WOOD_EDGE,
            boxShadow: `inset 0 0 0 0.5cqw ${WOOD_BEVEL}, 0 0.8cqw 0 rgba(0,0,0,.5)`,
            boxSizing: "border-box",
            padding: "3cqw",
          }}
        >
          <svg viewBox={`0 0 ${VB_W} ${VB_H}`} style={{ display: "block", width: "100%", height: "auto" }} preserveAspectRatio="none">
            <defs>
              {/* line colour: green above the $1,000 line, red below it */}
              <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1="0" y1={PAD_T} x2="0" y2={PAD_T + PLOT_H}>
                <stop offset="0" stopColor={GREEN} />
                <stop offset={Math.max(0, baseOffset - 0.001)} stopColor={GREEN} />
                <stop offset={Math.min(1, baseOffset + 0.001)} stopColor={RED} />
                <stop offset="1" stopColor={RED} />
              </linearGradient>
              <linearGradient id={areaGradId} gradientUnits="userSpaceOnUse" x1="0" y1={PAD_T} x2="0" y2={PAD_T + PLOT_H}>
                <stop offset="0" stopColor={up ? GREEN : RED} stopOpacity="0.32" />
                <stop offset="1" stopColor={up ? GREEN : RED} stopOpacity="0" />
              </linearGradient>
              <clipPath id={clipId}>
                <rect x={PAD_L} y="0" width={revealW} height={VB_H} />
              </clipPath>
            </defs>

            {/* horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((g) => (
              <line
                key={g}
                x1={PAD_L}
                x2={PAD_L + PLOT_W}
                y1={PAD_T + g * PLOT_H}
                y2={PAD_T + g * PLOT_H}
                stroke={WOOD_BEVEL}
                strokeWidth="0.15"
                opacity="0.5"
              />
            ))}

            {/* $1,000 reference line */}
            <line
              x1={PAD_L}
              x2={PAD_L + PLOT_W}
              y1={baselineY}
              y2={baselineY}
              stroke={AMBER_MID}
              strokeWidth="0.3"
              strokeDasharray="1.2 1.2"
              opacity="0.8"
            />
            <text x={PAD_L + 0.6} y={baselineY - 1} fill={AMBER} fontSize="2.4" fontFamily="'VT323', monospace">
              $1,000
            </text>

            {/* revealed area + line */}
            <g clipPath={`url(#${clipId})`}>
              <path d={areaPath} fill={`url(#${areaGradId})`} />
              <path
                d={linePath}
                fill="none"
                stroke={`url(#${gradId})`}
                strokeWidth="0.9"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>

            {/* leading dot */}
            <circle cx={dotX} cy={dotY} r={done ? 1.1 : 1.4} fill={up ? GREEN : RED} stroke="#1c1610" strokeWidth="0.4" />
          </svg>
        </div>

        {/* Jessica's verdict */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: "1cqw", marginTop: "5cqw", opacity: done ? 1 : 0, transition: "opacity .4s ease" }}>
          <JessicaMascot size="18cqw" />
          <div
            style={{
              flex: 1,
              marginTop: "3cqw",
              background: WOOD,
              border: "0.8cqw solid " + WOOD_EDGE,
              boxShadow: `inset 0 0 0 0.5cqw ${WOOD_BEVEL}, 0 0.6cqw 0 rgba(0,0,0,.5)`,
              boxSizing: "border-box",
              padding: "3.5cqw 4cqw",
              color: PARCHMENT,
              fontSize: "3.6cqw",
              lineHeight: 1.4,
              textShadow: "0 0.3cqw 0 rgba(0,0,0,.45)",
            }}
          >
            {profile.caption}
          </div>
        </div>
      </div>

      {/* CTA (only once the line has finished drawing) */}
      <div
        onClick={done ? onDone : undefined}
        style={{
          flex: "none",
          marginTop: "4cqw",
          height: "13.5cqw",
          background: done ? GREEN : WOOD_BEVEL,
          color: done ? "#0c2414" : "#8a7d68",
          boxShadow: done
            ? `inset 0 0 0 0.5cqw ${GREEN_MID}, 0 0.9cqw 0 ${GREEN_DARK}`
            : `inset 0 0 0 0.5cqw ${AMBER_MID}, 0 0.8cqw 0 ${AMBER_DARK}`,
          border: "0.8cqw solid " + WOOD_EDGE,
          boxSizing: "border-box",
          fontFamily: "'Press Start 2P'",
          fontSize: "2.9cqw",
          letterSpacing: "0.06cqw",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: done ? "pointer" : "default",
        }}
      >
        {done ? "CONTINUE" : "..."}
      </div>
    </div>
  );
}
