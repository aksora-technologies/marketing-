import React from "react";

/* The illustrated "video" frame of the lesson demo: a container ship leaving
   Ho Chi Minh at dusk. The port slides away as episode time advances, waves and
   the hull's gentle roll run only while the video plays, and a small route map
   shows where the voyage is. Pure SVG + CSS; nothing is loaded. */

type Pt = { x: number; y: number };

const STARS = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 137.5) % 1000,
  y: ((i * 61) % 230) + 8,
  r: i % 7 === 0 ? 1.4 : 0.8,
  o: 0.25 + ((i * 17) % 50) / 100,
}));

const CONTAINER_COLORS = ["#3B31DE", "#B9B4FF", "#F4F3EE", "#FFD84D", "#2C2C38", "#6E66F0", "#8A8AA0"];
// Bays from stern to bow: [x, stack height]
const BAYS: Array<[number, number]> = [
  [440, 4], [464, 5], [488, 5], [512, 5], [536, 5], [560, 5], [584, 4], [608, 4], [632, 3],
];

/* One period of a soft swell, repeated so a -1000px slide loops seamlessly */
const wavePath = (y: number, amp: number, period: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 2000; x += period) {
    d += ` Q${x + period / 4} ${y - amp} ${x + period / 2} ${y} T${x + period} ${y}`;
  }
  return `${d} V440 H0 Z`;
};

type Props = {
  /** Seconds elapsed since the demo start (drives the port slide) */
  travelled: number;
  playing: boolean;
  /** Position on the mini route map, 0–100 coords */
  shipOnMap: Pt;
  ports: Array<{ x: number; y: number; name: string }>;
};

export const EpisodeScene: React.FC<Props> = ({ travelled, playing, shipOnMap, ports }) => {
  const portShift = -Math.min(520, travelled * 9);
  const play = { animationPlayState: playing ? "running" : "paused" } as React.CSSProperties;

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <svg viewBox="0 0 1000 440" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="es-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0A0A1C" />
            <stop offset="0.62" stopColor="#1B1846" />
            <stop offset="1" stopColor="#3A2F7A" />
          </linearGradient>
          <linearGradient id="es-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#24205A" />
            <stop offset="1" stopColor="#0B0B14" />
          </linearGradient>
          <radialGradient id="es-moonglow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#F4F3EE" stopOpacity="0.35" />
            <stop offset="1" stopColor="#F4F3EE" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="es-hull" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1E1C3A" />
            <stop offset="1" stopColor="#0B0B14" />
          </linearGradient>
        </defs>

        {/* Sky, stars, moon */}
        <rect width="1000" height="292" fill="url(#es-sky)" />
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFFFFF" opacity={s.o} />
        ))}
        <circle cx="690" cy="84" r="70" fill="url(#es-moonglow)" />
        <circle cx="690" cy="84" r="22" fill="#F4F3EE" />
        <circle cx="699" cy="78" r="20" fill="#E6E4F5" opacity="0.35" />

        {/* Ho Chi Minh port, sliding away as the ship leaves */}
        <g style={{ transform: `translateX(${portShift}px)`, transition: "transform 0.4s linear" }}>
          <path d="M0 292 V262 H60 V248 H120 V266 H170 V240 H215 V270 H260 V292 Z" fill="#17153A" />
          {[40, 150, 250].map((x) => (
            <g key={x} fill="none" stroke="#2A2766" strokeWidth="3">
              <path d={`M${x} 292 V196 M${x + 26} 292 V196 M${x - 8} 200 H${x + 70} M${x} 222 L${x + 26} 200`} />
              <path d={`M${x + 70} 200 V214`} strokeWidth="1.5" />
            </g>
          ))}
          {[10, 32, 54, 96, 118, 190, 212].map((x, i) => (
            <rect key={x} x={x} y={280 - (i % 3) * 9} width="20" height={12 + (i % 3) * 9} fill="#211E52" />
          ))}
          <circle cx="66" cy="196" r="2.2" fill="#FF6B6B" />
          <circle cx="176" cy="196" r="2.2" fill="#FF6B6B" />
        </g>

        {/* Sea */}
        <rect y="290" width="1000" height="150" fill="url(#es-sea)" />
        {/* Moonlight on the water */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x={668 - i * 3 + (i % 2) * 14}
            y={300 + i * 18}
            width={36 + i * 10}
            height="2"
            rx="1"
            fill="#F4F3EE"
            opacity={0.32 - i * 0.04}
            className="es-glint"
            style={{ ...play, animationDelay: `${i * 0.35}s` }}
          />
        ))}

        {/* Far swell */}
        <g className="es-wave-slow" style={play}>
          <path d={wavePath(304, 3, 120)} fill="#2B2668" opacity="0.55" />
        </g>

        {/* The ship: gentle roll and heave */}
        <g className="es-ship" style={play}>
          {/* Wake behind the stern */}
          <g opacity="0.55">
            <path d="M380 334 Q320 330 250 336" stroke="#B9B4FF" strokeWidth="1.6" fill="none" className="es-wake" style={play} />
            <path d="M384 342 Q330 342 280 348" stroke="#B9B4FF" strokeWidth="1.2" fill="none" className="es-wake" style={{ ...play, animationDelay: "0.6s" }} />
          </g>

          {/* Superstructure and funnel at the stern */}
          <rect x="398" y="242" width="14" height="22" fill="#2C2C38" />
          <rect x="398" y="246" width="14" height="5" fill="#3B31DE" />
          <path d="M388 312 V262 H436 V312 Z" fill="#F4F3EE" />
          <rect x="384" y="262" width="56" height="7" fill="#E4E2EC" />
          {[0, 1, 2, 3].map((r) => (
            <g key={r}>
              {[0, 1, 2, 3].map((c) => (
                <rect
                  key={c}
                  x={393 + c * 10}
                  y={273 + r * 9}
                  width="6"
                  height="4"
                  fill={(r + c) % 3 === 0 ? "#FFD84D" : "#2C2C38"}
                  opacity={(r + c) % 3 === 0 ? 0.9 : 0.8}
                />
              ))}
            </g>
          ))}
          <rect x="384" y="262" width="56" height="3" fill="#0B0B14" opacity="0.25" />
          <path d="M412 242 V226" stroke="#8A8AA0" strokeWidth="1.5" />
          <circle cx="412" cy="225" r="2" fill="#FF6B6B" className="es-beacon" style={play} />

          {/* Container stacks */}
          {BAYS.map(([x, h], b) => (
            <g key={x}>
              {Array.from({ length: h }, (_, r) => (
                <g key={r}>
                  <rect
                    x={x}
                    y={300 - (r + 1) * 11}
                    width="22"
                    height="10.5"
                    fill={CONTAINER_COLORS[(b * 3 + r * 5) % CONTAINER_COLORS.length]}
                  />
                  <rect x={x} y={300 - (r + 1) * 11} width="22" height="1.5" fill="#FFFFFF" opacity="0.18" />
                  <path
                    d={`M${x + 5.5} ${300 - (r + 1) * 11 + 2} v7 M${x + 11} ${300 - (r + 1) * 11 + 2} v7 M${x + 16.5} ${300 - (r + 1) * 11 + 2} v7`}
                    stroke="#0B0B14"
                    strokeOpacity="0.18"
                    strokeWidth="1"
                  />
                </g>
              ))}
            </g>
          ))}

          {/* Hull */}
          <path d="M376 300 H664 Q684 300 698 288 L688 330 Q684 340 670 340 H392 Q380 340 377 328 Z" fill="url(#es-hull)" />
          <path d="M378 322 H690 L688 330 Q684 340 670 340 H392 Q380 340 377 328 Z" fill="#A23B3B" opacity="0.85" />
          <path d="M376 300 H664 Q684 300 698 288" stroke="#3B31DE" strokeWidth="2" fill="none" />
          <text x="610" y="316" fontSize="10" fontWeight="700" letterSpacing="2" fill="#F4F3EE" opacity="0.85" fontFamily="Instrument Sans, sans-serif">
            ENTNT
          </text>
          {/* Bow mast + rail */}
          <path d="M672 300 V276" stroke="#8A8AA0" strokeWidth="1.5" />
          <circle cx="672" cy="275" r="1.8" fill="#FFFFFF" />
          {/* Bow spray */}
          <path d="M690 334 q10 -6 18 0" stroke="#F4F3EE" strokeOpacity="0.6" strokeWidth="1.4" fill="none" className="es-wake" style={play} />
        </g>

        {/* Near swell over the waterline */}
        <g className="es-wave-mid" style={play}>
          <path d={wavePath(334, 4, 90)} fill="#1A1846" opacity="0.92" />
        </g>
        <g className="es-wave-fast" style={play}>
          <path d={wavePath(370, 5, 70)} fill="#110F2E" />
        </g>
      </svg>

      {/* Route mini-map */}
      <div className="absolute right-3 top-3 hidden w-[200px] rounded-lg border border-white/10 bg-[#0B0B14]/70 p-2 backdrop-blur-sm sm:block sm:right-4 sm:top-4">
        <svg viewBox="0 0 100 52" className="h-auto w-full">
          <polyline
            points={ports.map((p) => `${p.x},${p.y * 0.6}`).join(" ")}
            fill="none"
            stroke="#B9B4FF"
            strokeOpacity="0.4"
            strokeWidth="0.8"
            strokeDasharray="1.6 2"
          />
          {ports.map((p) => (
            <g key={p.name}>
              <circle cx={p.x} cy={p.y * 0.6} r="1.8" fill="#0B0B14" stroke="#B9B4FF" strokeWidth="0.7" />
              <text x={p.x} y={p.y * 0.6 + 6.5} fontSize="4.4" textAnchor="middle" fill="#FFFFFF" fillOpacity="0.7" fontFamily="Instrument Sans, sans-serif">
                {p.name}
              </text>
            </g>
          ))}
          <circle cx={shipOnMap.x} cy={shipOnMap.y * 0.6} r="2.6" fill="#FFD84D" />
        </svg>
        <div className="mt-1 flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-[0.1em] text-white/60">
          <span className="whitespace-nowrap">Vietnam → Rotterdam</span>
          <span>~1 mo</span>
        </div>
      </div>
    </div>
  );
};
