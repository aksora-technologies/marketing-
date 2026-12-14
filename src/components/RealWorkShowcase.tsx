import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { REAL_WORK_TRACKS } from "../data/programmeData";
import { Briefcase, Check } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* One short line per desk (condensed from REAL_WORK_TRACKS descriptions). */
const SHORT: Record<string, string> = {
  "01": "Build a vessel's maintenance database: machinery, overhaul intervals, jobs and spare parts.",
  "02": "Analyse speed, fuel use and emissions from real voyage and noon-report data.",
  "03": "Clean, check and move the data ship managers rely on every day.",
  "04": "Test ship-management software the way superintendents and engineers use it.",
};

const INK = "#0B0B14";
const INDIGO = "#3B31DE";
const LILAC = "#B9B4FF";
const GOLD = "#FFD84D";

/* ------------------------------------------------------------------ */
/* Vector scenes (illustrations of each desk's work, brand palette)    */
/* ------------------------------------------------------------------ */

const Gear: React.FC<{ cx: number; cy: number; r: number; fill: string; teeth?: number; attr?: string }> = ({
  cx,
  cy,
  r,
  fill,
  teeth = 10,
  attr,
}) => (
  <g data-rw-spin={attr}>
    {Array.from({ length: teeth }).map((_, i) => (
      <rect
        key={i}
        x={cx - r * 0.16}
        y={cy - r * 1.22}
        width={r * 0.32}
        height={r * 0.45}
        rx={r * 0.06}
        fill={fill}
        transform={`rotate(${(360 / teeth) * i} ${cx} ${cy})`}
      />
    ))}
    <circle cx={cx} cy={cy} r={r} fill={fill} />
    <circle cx={cx} cy={cy} r={r * 0.38} fill="#FFFFFF" />
  </g>
);

/* Soft ground shadow under an object */
const Shadow: React.FC<{ cx: number; cy: number; rx: number }> = ({ cx, cy, rx }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.12} fill={INK} opacity="0.1" />
);

/* Desk 01 · PMS: engine with gauges & pipes, turning gears, job card with intervals, spare-part crates */
const PmsScene = () => (
  <svg viewBox="0 0 420 250" className="h-full w-full">
    <defs>
      <linearGradient id="pmsEngine" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#262046" />
        <stop offset="1" stopColor={INK} />
      </linearGradient>
      <linearGradient id="pmsCrate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE27A" />
        <stop offset="1" stopColor="#F2C21A" />
      </linearGradient>
    </defs>
    {/* floor + grid */}
    <rect x="0" y="210" width="420" height="40" fill={INDIGO} opacity="0.07" />
    {[60, 140, 220, 300, 380].map((x) => (
      <line key={x} x1={x} y1="210" x2={x - 30} y2="250" stroke={INDIGO} strokeOpacity="0.08" />
    ))}
    {/* spare-part crates */}
    <Shadow cx={66} cy={212} rx={52} />
    {[
      [22, 172, "PUMP"],
      [68, 172, "SEAL"],
      [45, 134, "FILTER"],
    ].map(([x, y, label], i) => (
      <g key={i} data-rw-pop>
        <rect x={x as number} y={y as number} width="44" height="38" rx="4" fill="url(#pmsCrate)" />
        <rect x={(x as number) + 17} y={y as number} width="10" height="38" fill="#D9A800" opacity="0.45" />
        <rect x={(x as number) + 5} y={(y as number) + 24} width="34" height="9" rx="2" fill="#FFFFFF" opacity="0.85" />
        <text x={(x as number) + 22} y={(y as number) + 31} textAnchor="middle" fontSize="6" fontWeight="700" fill={INK} fontFamily="JetBrains Mono, monospace">
          {label}
        </text>
      </g>
    ))}
    {/* engine */}
    <Shadow cx={196} cy={214} rx={92} />
    <g data-rw-pop>
      {/* pipes */}
      <path d="M150 104 V 80 H 118" stroke={LILAC} strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M238 104 V 74 H 270" stroke={INDIGO} strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.8" />
      {/* cylinders */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={128 + i * 22} y="96" width="16" height="30" rx="4" fill={INDIGO} />
          <rect x={130 + i * 22} y="98" width="4" height="24" rx="2" fill="#FFFFFF" opacity="0.25" />
          <circle cx={136 + i * 22} cy="94" r="4" fill={LILAC} />
        </g>
      ))}
      <rect x="118" y="120" width="156" height="88" rx="12" fill="url(#pmsEngine)" />
      <rect x="118" y="120" width="156" height="6" rx="3" fill="#FFFFFF" opacity="0.08" />
      {/* bolts */}
      {[128, 264].map((x) => [132, 196].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill={LILAC} opacity="0.6" />))}
      {/* running-hours display */}
      <rect x="136" y="138" width="78" height="22" rx="5" fill="#141033" stroke={LILAC} strokeOpacity="0.4" />
      <text x="175" y="153" textAnchor="middle" fontSize="10" fontWeight="700" fill={LILAC} fontFamily="JetBrains Mono, monospace">
        RUNNING HRS
      </text>
      {/* pressure gauge */}
      <circle cx="244" cy="150" r="16" fill="#FFFFFF" />
      <circle cx="244" cy="150" r="12" fill="none" stroke={INK} strokeOpacity="0.15" strokeWidth="2" />
      <path d="M234 156 A 11 11 0 0 1 254 156" stroke={GOLD} strokeWidth="3" fill="none" />
      <line x1="244" y1="150" x2="251" y2="142" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <rect x="136" y="172" width="120" height="6" rx="3" fill="#FFFFFF" opacity="0.12" />
      <rect x="136" y="184" width="80" height="6" rx="3" fill="#FFFFFF" opacity="0.08" />
      <rect x="108" y="204" width="176" height="10" rx="4" fill={INK} />
      {/* oil drop */}
      <path data-rw-blink d="M282 186 q 6 9 0 13 q -6 -4 0 -13 z" fill={INDIGO} />
    </g>
    {/* gears */}
    <Gear cx={110} cy={58} r={20} fill={LILAC} attr="cw" />
    <Gear cx={80} cy={38} r={11} fill={INDIGO} teeth={8} attr="ccw" />
    {/* maintenance job card */}
    <g data-rw-pop>
      <rect x="296" y="30" width="112" height="170" rx="12" fill={INK} opacity="0.08" transform="translate(4 6)" />
      <rect x="296" y="30" width="112" height="170" rx="12" fill="#FFFFFF" />
      <path d="M296 42 a 12 12 0 0 1 12 -12 h 88 a 12 12 0 0 1 12 12 v 16 h -112 z" fill={INDIGO} />
      <text x="308" y="48" fontSize="8" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">PMS · JOBS</text>
      {[
        ["ME overhaul", "16,000 h", false],
        ["Gen 2 check", "Monthly", true],
        ["Purifier clean", "2,000 h", false],
      ].map(([name, every, due], i) => (
        <g key={i}>
          <rect x="304" y={68 + i * 32} width="96" height="26" rx="7" fill={due ? "#FFF3D6" : "#F4F3EE"} />
          <text x="312" y={80 + i * 32} fontSize="7.5" fontWeight="700" fill={INK} fontFamily="Inter, sans-serif">
            {name as string}
          </text>
          <text x="312" y={89 + i * 32} fontSize="6.5" fill={INK} opacity="0.5" fontFamily="JetBrains Mono, monospace">
            {every as string}
          </text>
          {due ? (
            <rect x="372" y={75 + i * 32} width="22" height="12" rx="6" fill={GOLD} />
          ) : (
            <path d={`M379 ${81 + i * 32} l3.5 3.5 l7 -8`} stroke={INDIGO} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          )}
          {due && (
            <text x="383" y={84 + i * 32} textAnchor="middle" fontSize="6" fontWeight="800" fill={INK} fontFamily="JetBrains Mono, monospace">
              DUE
            </text>
          )}
        </g>
      ))}
    </g>
    {/* wrench */}
    <g data-rw-wrench>
      <rect x="226" y="34" width="56" height="9" rx="4.5" fill={INK} transform="rotate(30 254 38)" />
      <path d="M222 22 a 11 11 0 1 0 8 18 l -5 -5 l 2 -7 l 6 -2 l 5 5 a 11 11 0 0 0 -16 -9 z" fill={INK} />
    </g>
    {/* sparkles */}
    {[
      [176, 60],
      [286, 214],
    ].map(([x, y], i) => (
      <path key={i} data-rw-blink d={`M${x} ${y - 6} l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z`} fill={GOLD} />
    ))}
  </svg>
);

/* Desk 02 · Vessel performance: ship at sea, speed gauge, fuel & emissions chart */
const PerfScene = () => (
  <svg viewBox="0 0 420 250" className="h-full w-full">
    <defs>
      <linearGradient id="perfSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.6" />
      </linearGradient>
      <linearGradient id="perfHull" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#262046" />
        <stop offset="1" stopColor={INK} />
      </linearGradient>
      <linearGradient id="perfArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={INDIGO} stopOpacity="0.25" />
        <stop offset="1" stopColor={INDIGO} stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x="0" y="120" width="420" height="80" fill="url(#perfSky)" />
    {/* sun + clouds */}
    <circle cx="196" cy="44" r="16" fill={GOLD} opacity="0.9" />
    <g opacity="0.9">
      <ellipse cx="150" cy="60" rx="22" ry="8" fill="#FFFFFF" />
      <ellipse cx="164" cy="54" rx="14" ry="9" fill="#FFFFFF" />
    </g>
    {/* chart card */}
    <g data-rw-pop>
      <rect x="230" y="20" width="176" height="112" rx="12" fill={INK} opacity="0.08" transform="translate(4 6)" />
      <rect x="230" y="20" width="176" height="112" rx="12" fill="#FFFFFF" />
      <text x="244" y="38" fontSize="8" fontWeight="700" fill={INK} fontFamily="JetBrains Mono, monospace">FUEL · MT/DAY</text>
      <rect x="352" y="30" width="44" height="12" rx="6" fill={INDIGO} opacity="0.1" />
      <text x="374" y="39" textAnchor="middle" fontSize="6.5" fontWeight="700" fill={INDIGO} fontFamily="JetBrains Mono, monospace">KN vs RPM</text>
      {[60, 82, 104].map((y) => (
        <line key={y} x1="244" x2="394" y1={y} y2={y} stroke={INK} strokeOpacity="0.07" />
      ))}
      <path d="M244 118 C 292 114, 324 92, 394 60" fill="none" stroke={INK} strokeOpacity="0.3" strokeWidth="2" strokeDasharray="4 4" />
      <path d="M244 120 C 272 116, 294 106, 314 94 S 342 72, 352 68 L 362 84 C 374 74, 384 68, 394 64 V 124 H 244 Z" fill="url(#perfArea)" />
      <path
        data-rw-draw
        pathLength={1}
        d="M244 120 C 272 116, 294 106, 314 94 S 342 72, 352 68 L 362 84 C 374 74, 384 68, 394 64"
        fill="none"
        stroke={INDIGO}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle data-rw-blink cx="352" cy="68" r="5" fill={GOLD} stroke={INK} strokeWidth="1.5" />
    </g>
    {/* speed gauge */}
    <g data-rw-pop>
      <circle cx="74" cy="76" r="56" fill={INK} opacity="0.08" transform="translate(3 5)" />
      <circle cx="74" cy="76" r="56" fill="#FFFFFF" />
      {Array.from({ length: 9 }).map((_, i) => {
        const a = Math.PI + (i / 8) * Math.PI;
        return (
          <line
            key={i}
            x1={74 + Math.cos(a) * 40}
            y1={90 + Math.sin(a) * 40}
            x2={74 + Math.cos(a) * 46}
            y2={90 + Math.sin(a) * 46}
            stroke={INK}
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeLinecap="round"
          />
        );
      })}
      <path d="M38 90 A 36 36 0 0 1 110 90" fill="none" stroke={LILAC} strokeWidth="8" strokeLinecap="round" />
      <path d="M38 90 A 36 36 0 0 1 82 55" fill="none" stroke={INDIGO} strokeWidth="8" strokeLinecap="round" />
      <g data-rw-needle>
        <rect x="72" y="58" width="4" height="34" rx="2" fill={INK} />
      </g>
      <circle cx="74" cy="90" r="7" fill={INK} />
      <text x="74" y="116" textAnchor="middle" fontSize="10" fontWeight="800" fill={INK} fontFamily="Plus Jakarta Sans, sans-serif">
        SPEED
      </text>
    </g>
    {/* ship */}
    <g data-rw-bob>
      <circle cx="188" cy="112" r="7" fill={INK} opacity="0.1" />
      <circle cx="198" cy="98" r="10" fill={INK} opacity="0.08" />
      <rect x="176" y="120" width="16" height="22" rx="2" fill={INK} />
      <rect x="176" y="126" width="16" height="4" fill={GOLD} />
      <rect x="150" y="138" width="56" height="28" rx="3" fill="#FFFFFF" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={155 + i * 10} y="143" width="6" height="5" rx="1" fill={INDIGO} opacity="0.7" />
      ))}
      <rect x="156" y="153" width="44" height="4" rx="2" fill={INK} opacity="0.15" />
      <line x1="168" y1="138" x2="168" y2="116" stroke={INK} strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={212 + i * 22} y="150" width="19" height="16" rx="2" fill={[GOLD, LILAC, INDIGO, "#FF8A80", GOLD, LILAC][i]} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={234 + i * 22} y="134" width="19" height="16" rx="2" fill={[INDIGO, GOLD, LILAC, INDIGO][i]} />
      ))}
      <path d="M108 166 H 372 L 352 202 H 132 Z" fill="url(#perfHull)" />
      <rect x="118" y="184" width="244" height="5" fill="#FF8A80" opacity="0.85" />
      <path d="M352 196 q 12 -2 20 -12" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
    </g>
    {/* sea */}
    <path data-rw-wave d="M0 200 Q 35 188 70 200 T 140 200 T 210 200 T 280 200 T 350 200 T 420 200 T 490 200 V 250 H 0 Z" fill={INDIGO} opacity="0.75" />
    <path d="M0 214 Q 35 204 70 214 T 140 214 T 210 214 T 280 214 T 350 214 T 420 214 V 250 H 0 Z" fill={INDIGO} />
    {[40, 150, 260, 360].map((x) => (
      <path key={x} d={`M${x} 228 q 8 -4 16 0`} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" fill="none" strokeLinecap="round" />
    ))}
  </svg>
);

/* Desk 03 · ERP data: office ↔ database ↔ ship, data flowing both ways */
const ErpScene = () => (
  <svg viewBox="0 0 420 250" className="h-full w-full">
    <defs>
      <linearGradient id="erpTower" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#262046" />
        <stop offset="1" stopColor={INK} />
      </linearGradient>
    </defs>
    {/* sync paths */}
    <path id="rwSyncA" d="M108 104 C 150 60, 172 60, 192 90" fill="none" stroke={INK} strokeOpacity="0.25" strokeWidth="2.5" strokeDasharray="5 6" />
    <path id="rwSyncB" d="M248 90 C 276 60, 306 64, 334 116" fill="none" stroke={INK} strokeOpacity="0.25" strokeWidth="2.5" strokeDasharray="5 6" />
    {[0, 1, 2].map((i) => (
      <circle key={`a${i}`} data-rw-flow="a" r="5" fill={INDIGO} cx="108" cy="104" />
    ))}
    {[0, 1, 2].map((i) => (
      <circle key={`b${i}`} data-rw-flow="b" r="5" fill={GOLD} cx="248" cy="90" />
    ))}
    {/* sync badge */}
    <g data-rw-pop>
      <rect x="180" y="26" width="80" height="22" rx="11" fill="#FFFFFF" />
      <circle cx="194" cy="37" r="5" fill="#2BB673" />
      <text x="226" y="40" textAnchor="middle" fontSize="8" fontWeight="700" fill={INK} fontFamily="JetBrains Mono, monospace">SYNCED</text>
    </g>
    {/* office */}
    <Shadow cx={66} cy={216} rx={56} />
    <g data-rw-pop>
      <rect x="20" y="86" width="90" height="128" rx="6" fill="url(#erpTower)" />
      <rect x="20" y="78" width="90" height="12" rx="4" fill={INDIGO} />
      <rect x="58" y="62" width="4" height="18" fill={INK} />
      <circle cx="60" cy="60" r="4" fill="#FF8A80" data-rw-blink />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={32 + (i % 3) * 24} y={100 + Math.floor(i / 3) * 24} width="16" height="14" rx="2" fill={i % 4 === 1 ? GOLD : LILAC} opacity={i % 4 === 1 ? 1 : 0.55} />
      ))}
      <rect x="52" y="192" width="26" height="22" rx="2" fill={INDIGO} />
      <text x="65" y="232" textAnchor="middle" fontSize="7" fontWeight="700" fill={INK} opacity="0.6" fontFamily="JetBrains Mono, monospace">OFFICE</text>
    </g>
    {/* database */}
    <Shadow cx={220} cy={180} rx={40} />
    <g data-rw-pop>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x="190" y={86 + i * 28} width="60" height="26" fill={INDIGO} />
          <rect x="196" y={92 + i * 28} width="20" height="4" rx="2" fill="#FFFFFF" opacity="0.35" />
          <circle cx="240" cy={100 + i * 28} r="3" fill={i === 1 ? GOLD : "#7CF5B8"} />
          <ellipse cx="220" cy={112 + i * 28} rx="30" ry="9" fill="#2A22B8" />
          <ellipse cx="220" cy={86 + i * 28} rx="30" ry="9" fill={LILAC} />
        </g>
      ))}
      <ellipse cx="220" cy="170" rx="30" ry="9" fill={INDIGO} />
    </g>
    {/* table card */}
    <g data-rw-pop>
      <rect x="148" y="190" width="144" height="50" rx="9" fill={INK} opacity="0.08" transform="translate(3 4)" />
      <rect x="148" y="190" width="144" height="50" rx="9" fill="#FFFFFF" />
      <text x="158" y="202" fontSize="6.5" fontWeight="700" fill={INK} opacity="0.45" fontFamily="JetBrains Mono, monospace">MACHINE · PART · RULE</text>
      {[0, 1].map((r) => (
        <g key={r}>
          <rect x="158" y={210 + r * 13} width="34" height="6" rx="3" fill={INK} opacity="0.7" />
          <rect x="198" y={210 + r * 13} width="38" height="6" rx="3" fill={INDIGO} opacity="0.6" />
          <rect x="242" y={210 + r * 13} width="22" height="6" rx="3" fill={INK} opacity="0.25" />
          <path d={`M272 ${211 + r * 13} l3 3 l6 -6`} stroke={INDIGO} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
    {/* ship */}
    <g data-rw-bob>
      <rect x="344" y="124" width="16" height="24" rx="2" fill="#FFFFFF" />
      <rect x="347" y="128" width="10" height="4" rx="1" fill={INDIGO} opacity="0.7" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={364 + i * 14} y="134" width="12" height="14" rx="2" fill={[GOLD, LILAC, INDIGO][i]} />
      ))}
      <path d="M320 148 H 414 L 402 172 H 332 Z" fill={INK} />
      <rect x="326" y="160" width="82" height="3" fill="#FF8A80" />
      <text x="366" y="194" textAnchor="middle" fontSize="7" fontWeight="700" fill={INK} opacity="0.6" fontFamily="JetBrains Mono, monospace">SHIP</text>
    </g>
    <path d="M300 174 Q 330 166 360 174 T 420 174 V 184 H 300 Z" fill={INDIGO} opacity="0.5" />
  </svg>
);

/* Desk 04 · Software testing: app window with a test run, a caught bug */
const QaScene = () => (
  <svg viewBox="0 0 420 250" className="h-full w-full">
    <g data-rw-pop>
      <rect x="26" y="20" width="276" height="212" rx="14" fill={INK} opacity="0.08" transform="translate(4 6)" />
      <rect x="26" y="20" width="276" height="212" rx="14" fill="#FFFFFF" />
      <path d="M26 34 a 14 14 0 0 1 14 -14 h 248 a 14 14 0 0 1 14 14 v 18 h -276 z" fill={INK} />
      <text x="40" y="40" fontSize="8" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">TEST RUN · ERP</text>
      <rect x="226" y="31" width="64" height="12" rx="6" fill="#2BB673" />
      <text x="258" y="40" textAnchor="middle" fontSize="7" fontWeight="800" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">3 / 4 PASS</text>
      {/* sidebar */}
      <rect x="38" y="62" width="82" height="158" rx="8" fill={INDIGO} opacity="0.07" />
      {["PMS", "Procurement", "Docs", "Rest hours", "Safety"].map((m, i) => (
        <g key={m}>
          <rect x="46" y={70 + i * 28} width="66" height="20" rx="6" fill={i === 3 ? INDIGO : "transparent"} />
          <text x="54" y={83 + i * 28} fontSize="7.5" fontWeight="600" fill={i === 3 ? "#FFFFFF" : INK} opacity={i === 3 ? 1 : 0.55} fontFamily="Inter, sans-serif">
            {m}
          </text>
        </g>
      ))}
      {/* progress */}
      <rect x="132" y="64" width="158" height="6" rx="3" fill={INK} opacity="0.08" />
      <rect x="132" y="64" width="118" height="6" rx="3" fill={INDIGO} />
      {/* test rows */}
      {[
        ["Maintenance flow", true],
        ["Procurement flow", true],
        ["Rest-hour flow", false],
        ["Documents flow", true],
      ].map(([label, ok], i) => (
        <g key={i}>
          <rect x="132" y={80 + i * 36} width="158" height="28" rx="8" fill={ok ? "#F4F3EE" : "#FFF3D6"} />
          <text x="142" y={97 + i * 36} fontSize="7.5" fontWeight="600" fill={INK} opacity="0.75" fontFamily="Inter, sans-serif">
            {label as string}
          </text>
          <g data-rw-check>
            <circle cx="276" cy={94 + i * 36} r="9" fill={ok ? INDIGO : GOLD} />
            {ok ? (
              <path d={`M271 ${94 + i * 36} l3.5 3.5 l6 -7`} stroke="#FFFFFF" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <rect x="274.5" y={88 + i * 36} width="3" height="8" rx="1.5" fill={INK} />
            )}
          </g>
        </g>
      ))}
    </g>
    {/* bug under a magnifier */}
    <g data-rw-mag>
      <circle cx="354" cy="146" r="46" fill={GOLD} opacity="0.18" data-rw-blink />
      <circle cx="354" cy="146" r="38" fill="#FFFFFF" stroke={INK} strokeWidth="8" />
      <path d="M332 128 a 30 30 0 0 1 22 -12" stroke={LILAC} strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="380" y="178" width="14" height="44" rx="7" fill={INK} transform="rotate(-40 387 200)" />
      <g>
        <ellipse cx="354" cy="152" rx="12" ry="15" fill="#FF8A80" />
        <line x1="354" y1="138" x2="354" y2="166" stroke={INK} strokeWidth="2" />
        <circle cx="354" cy="134" r="7" fill={INK} />
        <circle cx="351" cy="133" r="1.5" fill="#FFFFFF" />
        <circle cx="357" cy="133" r="1.5" fill="#FFFFFF" />
        {[-1, 1].map((sgn) => (
          <g key={sgn} stroke={INK} strokeWidth="2.4" strokeLinecap="round">
            <line x1={354 + sgn * 11} y1="146" x2={354 + sgn * 20} y2="140" />
            <line x1={354 + sgn * 12} y1="154" x2={354 + sgn * 21} y2="154" />
            <line x1={354 + sgn * 11} y1="162" x2={354 + sgn * 19} y2="168" />
          </g>
        ))}
      </g>
    </g>
    {/* cursor */}
    <path data-rw-cursor d="M250 196 l0 22 l6 -6 l5 10 l4 -2 l-5 -10 l8 0 z" fill={INK} stroke="#FFFFFF" strokeWidth="1.5" />
  </svg>
);

const SCENES = [
  { Scene: PmsScene, bg: "#EAE8FF" },
  { Scene: PerfScene, bg: "#E3EEFF" },
  { Scene: ErpScene, bg: "#FFF1CC" },
  { Scene: QaScene, bg: "#E2F5EA" },
];

/* Months 3–6: the four desks selected trainees work on. */
export const RealWorkShowcase: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  // Scenes render in exactly one place (side panel on desktop, inside the open item on mobile)
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const q = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-rw-head] > *", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.1,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-rw-head]", start: "top 82%", toggleActions: "play none none none" },
      });
      gsap.from("[data-rw-item]", {
        x: -24,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.08,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-rw-list]", start: "top 80%", toggleActions: "play none none none" },
      });
      gsap.from("[data-rw-panel]", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-rw-list]", start: "top 80%", toggleActions: "play none none none" },
      });

      // Gentle, endless motion: the scene is "at work"
      gsap.to("[data-rw-spin='cw']", { rotation: 360, transformOrigin: "50% 50%", duration: 8, ease: "none", repeat: -1 });
      gsap.to("[data-rw-spin='ccw']", { rotation: -360, transformOrigin: "50% 50%", duration: 5, ease: "none", repeat: -1 });
      gsap.to("[data-rw-wrench]", { rotation: -14, transformOrigin: "80% 20%", duration: 0.9, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.fromTo("[data-rw-needle]", { rotation: -60, transformOrigin: "50% 95%" }, { rotation: 35, transformOrigin: "50% 95%", duration: 2.2, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to("[data-rw-bob]", { y: -4, duration: 1.6, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to("[data-rw-wave]", { x: -70, duration: 3, ease: "none", repeat: -1 });
      gsap.to("[data-rw-blink]", { scale: 1.5, transformOrigin: "50% 50%", duration: 0.7, repeat: -1, yoyo: true });
      gsap.to("[data-rw-mag]", { x: -6, y: -4, duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true });
      gsap.to("[data-rw-cursor]", { x: 20, y: -46, duration: 2.4, ease: "power1.inOut", repeat: -1, yoyo: true });

      // Data packets travel office → database (indigo) and database → ship (gold)
      (["a", "b"] as const).forEach((k) => {
        const path = root.querySelector<SVGPathElement>(k === "a" ? "#rwSyncA" : "#rwSyncB");
        if (!path) return;
        const len = path.getTotalLength();
        root.querySelectorAll<SVGCircleElement>(`[data-rw-flow='${k}']`).forEach((dot, i) => {
          const o = { t: 0 };
          gsap.to(o, {
            t: 1,
            duration: 2.4,
            ease: "none",
            repeat: -1,
            delay: i * 0.8,
            onUpdate: () => {
              const p = path.getPointAtLength((k === "a" ? o.t : o.t) * len);
              dot.setAttribute("cx", String(p.x));
              dot.setAttribute("cy", String(p.y));
            },
          });
        });
      });
    });

    return () => mm.revert();
  }, [wide]);

  // When a desk is picked, its scene settles in with a small pop
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scene = root.querySelector(`[data-rw-scene="${active}"]`);
    if (!scene) return;
    const pops = scene.querySelectorAll("[data-rw-pop]");
    gsap.fromTo(pops, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: "back.out(1.6)", overwrite: true });
    const draw = scene.querySelector("[data-rw-draw]");
    if (draw) gsap.fromTo(draw, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" });
  }, [active]);

  return (
    <section
      id="real-work"
      ref={rootRef}
      aria-labelledby="rw-title"
      className="relative -mt-px bg-[#F4F3EE] pb-20 pt-4 text-[#0B0B14] md:pb-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        {/* Header: reads as the next part of the 6-month journey */}
        <div data-rw-head className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD84D]/40 px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6B5200]">
            <Briefcase className="h-3.5 w-3.5" /> Months 3–6 · selected paid trainees
          </span>
          <h2
            id="rw-title"
            className="mx-auto mt-4 max-w-[860px] font-display text-[30px] font-extrabold leading-[1.08] tracking-tight sm:text-[44px]"
          >
            Learn the Industry. <span className="text-[#3B31DE]">Experience the Work.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[560px] text-base leading-relaxed text-[#0B0B14]/65 sm:text-lg">
            Work inside four live ship-management desks alongside ENTNT&apos;s engineering team.
          </p>
        </div>

        {/* Desk list (left) synced with one preview (right) */}
        <div className="mt-12 grid items-start gap-6 lg:grid-cols-12 lg:gap-10">
          <ol data-rw-list className="space-y-2 lg:col-span-5" role="tablist" aria-label="Work desks">
            {REAL_WORK_TRACKS.map((t, i) => {
              const on = i === active;
              return (
                <li key={t.index} data-rw-item>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setActive(i)}
                    className={`relative w-full rounded-2xl px-5 py-4 text-left transition-[background-color,box-shadow] duration-300 ${
                      on ? "bg-white shadow-[0_18px_40px_-28px_rgba(11,11,20,0.5)]" : "hover:bg-white/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-4 bottom-4 w-[3px] rounded-full transition-colors duration-300 ${on ? "bg-[#3B31DE]" : "bg-transparent"}`}
                    />
                    <div className="flex items-baseline gap-3">
                      <span className={`font-mono-tech text-xs transition-colors ${on ? "text-[#3B31DE]" : "text-[#0B0B14]/35"}`}>{t.index}</span>
                      <span className={`font-display text-lg font-bold transition-colors ${on ? "text-[#0B0B14]" : "text-[#0B0B14]/55"}`}>
                        {t.title}
                      </span>
                    </div>
                    <div
                      className="grid transition-[grid-template-rows,opacity] duration-400 ease-out"
                      style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}
                    >
                      <div className="overflow-hidden pl-7">
                        <p className="mt-1.5 text-sm leading-relaxed text-[#0B0B14]/65">{SHORT[t.index] ?? t.description}</p>
                        <div className="mt-3 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B0B14]/40">
                          What you&apos;ll do
                        </div>
                        <ul className="mt-2 space-y-2 pb-1">
                          {t.deliverables.map((d) => (
                            <li key={d} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#0B0B14]/80">
                              <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#3B31DE] text-white">
                                <Check className="h-2.5 w-2.5" strokeWidth={3.5} aria-hidden="true" />
                              </span>
                              {d}
                            </li>
                          ))}
                        </ul>
                        {/* On small screens the scene sits inside the open item */}
                        {!wide && (
                          <div data-rw-scene={i} className="mt-4 overflow-hidden rounded-2xl" style={{ background: SCENES[i].bg }}>
                            <div className="aspect-[420/250]">{React.createElement(SCENES[i].Scene)}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* One preview panel; scenes cross-fade */}
          {wide && (
          <div data-rw-panel className="sticky top-28 lg:col-span-7">
            <div
              className="relative overflow-hidden rounded-[28px] p-5 shadow-[0_30px_70px_-45px_rgba(11,11,20,0.55)] ring-1 ring-[#0B0B14]/[0.06] transition-colors duration-500"
              style={{ background: SCENES[active].bg }}
            >
              <div className="relative aspect-[420/250]">
                {REAL_WORK_TRACKS.map((t, i) => {
                  const { Scene } = SCENES[i];
                  return (
                    <div
                      key={t.index}
                      data-rw-scene={i}
                      aria-hidden={i !== active}
                      className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-out ${
                        i === active ? "opacity-100 scale-100" : "pointer-events-none opacity-0 scale-[0.97]"
                      }`}
                    >
                      <Scene />
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center justify-between px-1">
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0B0B14]/50">
                  Desk {REAL_WORK_TRACKS[active].index} · {REAL_WORK_TRACKS[active].title}
                </span>
                <span className="flex gap-1.5">
                  {REAL_WORK_TRACKS.map((t, i) => (
                    <span key={t.index} className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-5 bg-[#3B31DE]" : "w-1.5 bg-[#0B0B14]/20"}`} />
                  ))}
                </span>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    </section>
  );
};
