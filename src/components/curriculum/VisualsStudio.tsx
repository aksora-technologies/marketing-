import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { CURRICULUM_PARTS, CURRICULUM_SECTIONS, FLOW_STAGES } from "../../data/curriculumData";
import { Route, BarChart3, Network, Cpu, RefreshCw, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const SEC_COLORS: Record<number, string> = { 1: "#7C6CFF", 2: "#B9B4FF", 3: "#FFD84D", 4: "#5CE1FF", 5: "#FF8A80" };
const GOLD = "#FFD84D";

const ECOSYSTEM_ACTORS = [
  { id: "owner", label: "Shipowner", x: 160, y: 65, parts: "Parts 8, 23", desc: "Owns the vessel asset, selects flag/class, finances the ship, and appoints commercial or technical managers." },
  { id: "manager", label: "Ship Manager", x: 420, y: 65, parts: "Parts 8, 14–24", desc: "Runs technical maintenance, crewing, HSQE, purchasing, and budgeting day to day (in-house or under BIMCO SHIPMAN)." },
  { id: "charterer", label: "Charterer", x: 530, y: 165, parts: "Parts 11, 17", desc: "Rents the vessel on voyage, time, or bareboat terms to move cargo and pays freight or hire." },
  { id: "cargo", label: "Cargo Owners", x: 510, y: 275, parts: "Parts 2, 10", desc: "Shippers and receivers whose goods drive ship selection, stowage plans, bills of lading, and outturn claims." },
  { id: "ports", label: "Ports & Agents", x: 380, y: 345, parts: "Parts 9, 17", desc: "Pilots, tugs, terminals, and port agents coordinating berthing, cargo handling, bunkering, and spares." },
  { id: "crew", label: "Crew Onboard", x: 200, y: 345, parts: "Parts 7, 16", desc: "STCW-certified officers and ratings executing navigation, engine watches, maintenance, and work/rest logging." },
  { id: "suppliers", label: "Suppliers", x: 75, y: 275, parts: "Parts 15, 18", desc: "Makers, ship chandlers, forwarders, and bunker suppliers delivering spares, stores, provisions, and marine fuels." },
  { id: "class", label: "Class Societies", x: 55, y: 165, parts: "Parts 12, 14", desc: "Verify structural & machinery rules via annual, intermediate, special, and Continuous Machinery Surveys (CMS)." },
  { id: "flag", label: "Flag States", x: 195, y: 195, parts: "Parts 12, 16", desc: "Grant ship nationality, enforce IMO conventions (SOLAS, MARPOL, STCW, MLC), and audit ISM/ISPS." },
  { id: "insurers", label: "Insurers (H&M / P&I)", x: 385, y: 195, parts: "Parts 21, 22", desc: "Hull & Machinery underwriters cover the ship; mutual P&I clubs cover third-party liability, crew, and cargo claims." },
];

const SHIP_SYSTEMS = [
  { group: "Propulsion", code: "6.2", accent: "#3B31DE", items: ["Two-stroke slow-speed & four-stroke engines", "MAN, WinGD, Wärtsilä", "Shafting, stern tube, propeller & thrusters", "Liners, piston rings, injectors, turbochargers"] },
  { group: "Power Generation", code: "6.3", accent: "#5249F5", items: ["Diesel generators (auxiliary engines)", "Shaft generator", "Emergency generator", "Main & emergency switchboards"] },
  { group: "Fuel & Lube Systems", code: "6.5", accent: "#B8860B", items: ["Bunker, settling & service tanks", "Purifiers / separators", "Fuel grades: HFO, VLSFO, MGO, LNG", "Lubricating oil circulation"] },
  { group: "Auxiliary Machinery", code: "6.4 & 6.6", accent: "#7C3AED", items: ["Boilers & exhaust gas economiser", "Starting & service air compressors", "Fresh water generator", "Pumps, coolers & heat exchangers"] },
  { group: "Navigation & Comms", code: "6.13", accent: "#3B31DE", items: ["Radar, ECDIS, GPS & gyro", "AIS & Voyage Data Recorder (VDR)", "GMDSS safety communications", "VSAT & Starlink ship connectivity"] },
  { group: "Safety Systems", code: "6.14", accent: "#DC2626", items: ["Fire detection & fixed CO2 / water mist", "Emergency fire pumps", "Lifeboats, liferafts & davits (LSA / FFA)", "Alarm & monitoring panels"] },
  { group: "Environmental Systems", code: "6.10", accent: "#059669", items: ["Oily water separator (OWS)", "Sewage treatment & incinerator", "Ballast water treatment system", "Exhaust gas scrubbers"] },
  { group: "Electrical & Automation", code: "6.12 & 6.15", accent: "#7C3AED", items: ["Alarm and monitoring system (AMS)", "UMS (unmanned machinery space)", "SFI equipment hierarchy coding", "System → Equipment → Component → Part"] },
];

const LIFECYCLE_NODES = [
  { title: "Planning", part: "Parts 8, 17", desc: "OPEX budgeting, voyage instructions, and fitting dry-docking/repairs around the trading plan." },
  { title: "Procurement", part: "Part 15", desc: "Requisition → RFQ → PO → port delivery → receipt → invoice using IMPA/ISSA and maker codes." },
  { title: "Maintenance", part: "Part 14", desc: "SFI-coded PMS jobs scheduled by calendar or running hours with evidence and class CMS credit." },
  { title: "Crew Management", part: "Part 16", desc: "STCW certification, 4–9 month crew rotations, manning agencies, MLC welfare, and rest-hour logs." },
  { title: "Operations", part: "Parts 9, 17, 18", desc: "Port calls, NOR, Statement of Facts, weather routing, and bunker quality/quantity management." },
  { title: "Inspections", part: "Parts 12, 19", desc: "Flag, class, Port State Control, and vetting (SIRE 2.0, CDI, RightShip, TMSA) with CAPA closure." },
  { title: "Performance", part: "Part 20", desc: "Noon reports, hull fouling, fuel reconciliation, charter warranties, and CII/EEXI/EU ETS compliance." },
  { title: "Financial Mgmt", part: "Parts 21, 22", desc: "Fixed, OPEX & voyage costs, disbursement accounts, demurrage, H&M/P&I insurance, and risk." },
];


// keep the two inner nodes clear of the hub
ECOSYSTEM_ACTORS.forEach((a) => {
  if (a.id === "flag") a.x = 160;
  if (a.id === "insurers") a.x = 420;
});

type ViewId = "flow" | "distribution" | "ecosystem" | "systems" | "lifecycle";

function useTyped(text: string) {
  const [t, setT] = useState("");
  useEffect(() => {
    let i = 0;
    setT("");
    const iv = setInterval(() => {
      i += 2;
      setT(text.slice(0, i));
      if (i >= text.length) clearInterval(iv);
    }, 13);
    return () => clearInterval(iv);
  }, [text]);
  return t;
}

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ============================================================
   1. END-TO-END FLOW  — a metro line with a ship sailing to each station
   ============================================================ */
const FLOW_W = 1100;
const FLOW_X0 = 70;
const FLOW_DX = (FLOW_W - 140) / 8;
const flowPts = FLOW_STAGES.map((_, i) => ({ x: FLOW_X0 + i * FLOW_DX, y: 120 + (i % 2 ? -34 : 34) }));
const flowPath = flowPts.map((p, i) => {
  if (i === 0) return `M${p.x} ${p.y}`;
  const q = flowPts[i - 1];
  const m = (q.x + p.x) / 2;
  return `C${m} ${q.y} ${m} ${p.y} ${p.x} ${p.y}`;
}).join(" ");
const flowPoint = (s: number) => {
  const i = Math.max(0, Math.min(7, Math.floor(s)));
  const t = Math.max(0, Math.min(1, s - i));
  const p0 = flowPts[i];
  const p1 = flowPts[i + 1] ?? flowPts[i];
  const m = (p0.x + p1.x) / 2;
  const u = 1 - t;
  const x = u * u * u * p0.x + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * p1.x;
  const y = u * u * u * p0.y + 3 * u * u * t * p0.y + 3 * u * t * t * p1.y + t * t * t * p1.y;
  const x2 = FLOW_X0 + 0; // slope via small delta
  void x2;
  const d = 0.01;
  const tt = Math.min(1, t + d);
  const uu = 1 - tt;
  const xn = uu * uu * uu * p0.x + 3 * uu * uu * tt * m + 3 * uu * tt * tt * m + tt * tt * tt * p1.x;
  const yn = uu * uu * uu * p0.y + 3 * uu * uu * tt * p0.y + 3 * uu * tt * tt * p1.y + tt * tt * tt * p1.y;
  return { x, y, ang: (Math.atan2(yn - y, xn - x) * 180) / Math.PI };
};

const FlowView: React.FC<{ onInspect?: () => void }> = ({ onInspect }) => {
  const [sel, setSel] = useState(0);
  const [auto, setAuto] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const prog = useRef({ s: 0 });
  const stage = FLOW_STAGES[sel];
  const typed = useTyped(stage.summary);

  const place = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const { x, y, ang } = flowPoint(prog.current.s);
    const ship = root.querySelector<SVGGElement>("[data-ship]");
    if (ship) ship.setAttribute("transform", `translate(${x} ${y}) rotate(${Math.max(-25, Math.min(25, ang))})`);
    const clip = root.querySelector<SVGRectElement>("[data-clip]");
    if (clip) clip.setAttribute("width", String(x));
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    place();
    if (reduced()) {
      prog.current.s = sel;
      place();
      return;
    }
    const tw = gsap.to(prog.current, { s: sel, duration: 1.2, ease: "power2.inOut", onUpdate: place });
    gsap.fromTo("[data-flow-detail] > *", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: "power3.out", overwrite: true });
    return () => {
      tw.kill();
    };
  }, [sel, place]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-station]", { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.07, ease: "back.out(2.4)" });
      gsap.from("[data-base-line]", { strokeDashoffset: 1, duration: 1.4, ease: "power2.inOut" });
      gsap.to("[data-ship-bob]", { y: -3, duration: 1.1, repeat: -1, yoyo: true, ease: "sine.inOut" });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!auto) return;
    const iv = setInterval(() => setSel((s) => (s + 1) % FLOW_STAGES.length), 4200);
    return () => clearInterval(iv);
  }, [auto]);

  const pick = (i: number) => {
    setAuto(false);
    setSel(i);
  };

  return (
    <div ref={rootRef} className="flex h-full flex-col">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">Conceptual System Diagram · How Maritime Concepts Connect</div>
          <h3 className="mt-1 font-display font-extrabold text-2xl text-white">How maritime shipping works end to end</h3>
        </div>
        <div className="flex items-center gap-3">
          <p className="hidden xl:block max-w-xs text-right text-[11.5px] leading-snug text-white/55">
            Click any node in the chain to see how physical engineering, commercial chartering, port calls, maintenance, and performance connect.
          </p>
          <button
            type="button"
            onClick={() => setAuto((a) => !a)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
            aria-label={auto ? "Pause tour" : "Play tour"}
          >
            {auto ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <svg viewBox={`0 0 ${FLOW_W} 245`} className="mt-1 w-full overflow-visible" role="img" aria-label="Shipping value chain as a metro line">
        <defs>
          <linearGradient id="flowGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C6CFF" />
            <stop offset="100%" stopColor={GOLD} />
          </linearGradient>
          <clipPath id="flowClip">
            <rect data-clip x="0" y="0" width="0" height="245" />
          </clipPath>
        </defs>
        <path data-base-line pathLength={1} strokeDasharray="1" d={flowPath} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="6" strokeLinecap="round" />
        <path d={flowPath} fill="none" stroke="url(#flowGrad)" strokeWidth="6" strokeLinecap="round" clipPath="url(#flowClip)" style={{ filter: "drop-shadow(0 0 8px rgba(255,216,77,0.55))" }} />
        {FLOW_STAGES.map((st, i) => {
          const p = flowPts[i];
          const on = i === sel;
          const done = i < sel;
          const above = i % 2 === 1;
          const words = st.title.split(" ");
          const mid = Math.ceil(words.length / 2);
          const lines = words.length > 2 ? [words.slice(0, mid).join(" "), words.slice(mid).join(" ")] : [st.title];
          return (
            <g key={st.step} data-station className="cursor-pointer" onClick={() => pick(i)}>
              <circle cx={p.x} cy={p.y} r={on ? 24 : 17} fill="#0B0B14" stroke={on ? GOLD : done ? "#B9B4FF" : "rgba(255,255,255,0.35)"} strokeWidth={on ? 4 : 3} style={{ transition: "all .4s" }} />
              {on && <circle cx={p.x} cy={p.y} r="24" fill="none" stroke={GOLD} strokeOpacity="0.5" className="animate-ping" style={{ transformOrigin: `${p.x}px ${p.y}px` }} />}
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={on ? 13 : 11} fontWeight="800" fill={on ? GOLD : "#fff"} fontFamily="JetBrains Mono, monospace">
                {st.step}
              </text>
              {lines.map((ln, li) => (
                <text
                  key={li}
                  x={p.x}
                  y={above ? p.y - 38 - (lines.length - 1 - li) * 14 : p.y + 50 + li * 14}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight={on ? 800 : 600}
                  fill={on ? "#fff" : "rgba(255,255,255,0.6)"}
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {ln}
                </text>
              ))}
            </g>
          );
        })}
        {/* sailing ship */}
        <g data-ship>
          <g data-ship-bob>
            <path d="M-18 -14 H18 L22 -20 L16 -6 C14 -3 12 -2 9 -2 H-14 C-17 -2 -19 -5 -19 -8 Z" fill="#fff" transform="translate(0 -14)" />
            <rect x="-14" y="-38" width="9" height="12" fill="#B9B4FF" />
            <rect x="-4" y="-34" width="7" height="8" fill={GOLD} />
            <rect x="5" y="-32" width="7" height="6" fill="#7C6CFF" />
            <path d="M-19 -22 H17 L14 -16 H-16 Z" fill="#7F1D1D" />
          </g>
        </g>
      </svg>

      <div className="mt-auto grid grid-cols-12 gap-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
        <div data-flow-detail className="col-span-12 lg:col-span-9 flex items-start gap-4">
          <div className="font-display text-[56px] font-extrabold leading-none text-transparent" style={{ WebkitTextStroke: `1.5px ${GOLD}` }}>
            {stage.step}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h4 className="font-display font-extrabold text-xl text-white">{stage.title}</h4>
              <span className="rounded-full border border-[#B9B4FF]/40 bg-[#B9B4FF]/10 px-2.5 py-0.5 font-mono-tech text-[10.5px] font-bold text-[#B9B4FF]">{stage.parts}</span>
            </div>
            <p className="mt-1.5 min-h-[44px] text-[13px] leading-relaxed text-white/80">
              {typed}
              {typed.length < stage.summary.length && <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-[#FFD84D]" />}
            </p>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-3 flex items-center justify-end gap-2">
          <button type="button" onClick={() => pick((sel + 8) % 9)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10" aria-label="Previous node">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => pick((sel + 1) % 9)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10" aria-label="Next node">
            <ChevronRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={onInspect} className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD84D] px-3.5 py-2 text-xs font-bold text-[#0B0B14] hover:bg-[#FFE58A]">
            Inspect Topics <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   2. TOPIC DISTRIBUTION — animated donut + 26 growing columns
   ============================================================ */
const DistView: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [selSec, setSelSec] = useState<number | null>(null);
  const [hoverPart, setHoverPart] = useState<number | null>(null);
  const totals = useMemo(
    () =>
      CURRICULUM_SECTIONS.map((s) => {
        const parts = CURRICULUM_PARTS.filter((p) => p.sectionId === s.id);
        return { section: s, parts, topics: parts.reduce((a, p) => a + p.topicCount, 0) };
      }),
    []
  );
  const total = totals.reduce((a, t) => a + t.topics, 0);
  const R = 78;
  const C = 2 * Math.PI * R;
  let acc = 0;
  const segs = totals.map((t) => {
    const len = (t.topics / total) * C;
    const seg = { ...t, len, off: -acc };
    acc += len;
    return seg;
  });
  const active = selSec ? totals.find((t) => t.section.id === selSec) : null;
  const hp = hoverPart ? CURRICULUM_PARTS.find((p) => p.partNumber === hoverPart) : null;
  const peak = Math.max(...CURRICULUM_PARTS.map((p) => p.topicCount));
  const peakPart = CURRICULUM_PARTS.find((p) => p.topicCount === peak)!;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-seg]", { strokeDasharray: (_i, el) => `0 ${C}`, duration: 1.3, ease: "power3.out", stagger: 0.12 });
      gsap.from("[data-col]", { scaleY: 0, transformOrigin: "bottom", duration: 0.7, stagger: 0.03, ease: "back.out(1.6)", delay: 0.2 });
      const o = { v: 0 };
      gsap.to(o, { v: total, duration: 1.5, ease: "power2.out", onUpdate: () => root.querySelector("[data-total]") && ((root.querySelector("[data-total]") as HTMLElement).textContent = String(Math.round(o.v))) });
      gsap.from("[data-legend]", { x: -20, opacity: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", delay: 0.3 });
    }, root);
    return () => ctx.revert();
  }, [C, total]);

  return (
    <div ref={rootRef} className="grid h-full grid-cols-12 gap-5">
      <div className="col-span-5 flex flex-col">
        <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">Visual Knowledge Map · Structure</div>
        <h3 className="mt-1 font-display font-extrabold text-2xl text-white">291 Topics Across 5 Sections</h3>
        <p className="mt-1 text-[12px] leading-relaxed text-white/60">
          Section 3 (The industry) and Section 4 (Ship management in practice) account for 183 of the 291 topics—building directly on the physical ship foundation in Section 2.
        </p>
        <div className="mt-3 flex items-center gap-4">
          <div className="relative h-[170px] w-[170px] shrink-0">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="26" />
              {segs.map((sg) => (
                <circle
                  key={sg.section.id}
                  data-seg
                  cx="100"
                  cy="100"
                  r={R}
                  fill="none"
                  stroke={SEC_COLORS[sg.section.id]}
                  strokeWidth={selSec === sg.section.id ? 32 : 26}
                  strokeDasharray={`${sg.len - 3} ${C - sg.len + 3}`}
                  strokeDashoffset={sg.off}
                  opacity={selSec && selSec !== sg.section.id ? 0.25 : 1}
                  style={{ transition: "stroke-width .3s, opacity .3s", cursor: "pointer" }}
                  onMouseEnter={() => setSelSec(sg.section.id)}
                  onMouseLeave={() => setSelSec(null)}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="font-display text-4xl font-extrabold leading-none text-white tabular-nums">
                {active ? active.topics : <span data-total>0</span>}
              </div>
              <div className="mt-1 font-mono-tech text-[9.5px] uppercase tracking-wider text-white/55">{active ? `${active.parts.length} parts` : "topics"}</div>
            </div>
          </div>
          <div className="flex-1 space-y-1.5">
            {totals.map((t) => {
              const pct = Math.round((t.topics / total) * 100);
              const on = selSec === t.section.id;
              return (
                <div
                  key={t.section.id}
                  data-legend
                  onMouseEnter={() => setSelSec(t.section.id)}
                  onMouseLeave={() => setSelSec(null)}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1.5 transition-colors ${on ? "border-white/40 bg-white/10" : "border-white/10 bg-white/[0.03]"}`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="flex items-center gap-1.5 font-semibold text-white">
                      <i className="h-2 w-2 rounded-full" style={{ background: SEC_COLORS[t.section.id] }} />
                      {t.section.id}. {t.section.title}
                    </span>
                    <span className="font-mono-tech font-bold text-white/80">{t.topics}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: SEC_COLORS[t.section.id] }} />
                    </div>
                    <span className="font-mono-tech text-[9.5px] text-white/50">{t.parts.length}p · {pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="col-span-7 flex flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-base font-bold text-white">Topic Depth by Part (Parts 1–26)</h4>
          <span className="rounded-full bg-[#FFD84D] px-2.5 py-0.5 font-mono-tech text-[10px] font-extrabold text-[#0B0B14]">
            Peak: Part {peakPart.partNumber} ({peak} topics)
          </span>
        </div>
        <div className="relative mt-3 flex flex-1 items-end gap-[5px]">
          {[0.25, 0.5, 0.75, 1].map((g) => (
            <span key={g} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/10" style={{ bottom: `${g * 88}%` }} />
          ))}
          {CURRICULUM_PARTS.map((p) => {
            const h = (p.topicCount / peak) * 100;
            const dim = (selSec && selSec !== p.sectionId) || (hoverPart && hoverPart !== p.partNumber);
            return (
              <div key={p.partNumber} className="group relative flex h-full flex-1 flex-col justify-end" onMouseEnter={() => setHoverPart(p.partNumber)} onMouseLeave={() => setHoverPart(null)}>
                <div
                  data-col
                  className="w-full rounded-t-md transition-opacity duration-300"
                  style={{ height: `${h * 0.88}%`, background: `linear-gradient(to top, ${SEC_COLORS[p.sectionId]}88, ${SEC_COLORS[p.sectionId]})`, opacity: dim ? 0.25 : 1, boxShadow: hoverPart === p.partNumber ? `0 0 18px ${SEC_COLORS[p.sectionId]}` : "none" }}
                />
                <span className="mt-1 text-center font-mono-tech text-[8px] text-white/45">{p.partNumber}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-2 h-[38px] rounded-xl border border-white/10 bg-[#0B0B14]/60 px-3 py-1.5 text-[11.5px] text-white/75">
          {hp ? (
            <>
              <b className="font-mono-tech text-[#FFD84D]">Part {hp.partNumber}</b> · {hp.title} · <b className="text-white">{hp.topicCount} topics</b>
            </>
          ) : (
            <span className="text-white/45">Hover a column or a section to inspect it.</span>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   3. MARITIME ECOSYSTEM — live network with data packets
   ============================================================ */
const EcoView: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState(1);
  const [auto, setAuto] = useState(true);
  const actor = ECOSYSTEM_ACTORS[sel];
  const typed = useTyped(actor.desc);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-eline]", { strokeDashoffset: 1, duration: 1, stagger: 0.07, ease: "power2.out" });
      gsap.from("[data-enode]", { scale: 0.4, opacity: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.07, ease: "back.out(2)", delay: 0.2 });
      gsap.fromTo("[data-radar]", { scale: 0.4, opacity: 0.7 }, { scale: 2.6, opacity: 0, duration: 3, repeat: -1, stagger: 1, ease: "power1.out", svgOrigin: "290 205" });
      gsap.utils.toArray<SVGCircleElement>("[data-packet]").forEach((c, i) => {
        const a = ECOSYSTEM_ACTORS[i];
        const o = { t: 0 };
        gsap.to(o, {
          t: 1,
          duration: 2 + (i % 4) * 0.5,
          repeat: -1,
          delay: i * 0.3,
          ease: "none",
          onUpdate: () => {
            const k = i % 2 ? o.t : 1 - o.t;
            c.setAttribute("cx", String(290 + (a.x - 290) * k));
            c.setAttribute("cy", String(205 + (a.y - 205) * k));
          },
        });
      });
      gsap.to("[data-hub]", { scale: 1.06, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut", svgOrigin: "290 205" });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!auto) return;
    const iv = setInterval(() => setSel((s) => (s + 1) % ECOSYSTEM_ACTORS.length), 4200);
    return () => clearInterval(iv);
  }, [auto]);

  useEffect(() => {
    if (reduced()) return;
    gsap.fromTo("[data-eco-card] > *", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, overwrite: true });
  }, [sel]);

  return (
    <div ref={rootRef} className="grid h-full grid-cols-12 gap-5">
      <div className="col-span-7 flex flex-col">
        <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">Visual Knowledge Map · Stakeholders</div>
        <h3 className="mt-1 font-display font-extrabold text-2xl text-white">Maritime Ecosystem · 10 players, one ship</h3>
        <div className="mt-1 flex-1 rounded-2xl border border-white/10 bg-[radial-gradient(60%_60%_at_50%_50%,rgba(124,108,255,0.18),transparent_70%)]">
          <svg viewBox="0 0 600 400" className="h-full w-full" role="img" aria-label="Interactive Maritime Ecosystem Relationship Map">
            {[0, 1, 2].map((i) => (
              <circle key={i} data-radar cx="290" cy="205" r="46" fill="none" stroke="#B9B4FF" strokeOpacity="0.5" />
            ))}
            {ECOSYSTEM_ACTORS.map((a, i) => {
              const on = i === sel;
              return <line key={a.id} data-eline pathLength={1} strokeDasharray={on ? "1" : "1"} x1="290" y1="205" x2={a.x} y2={a.y} stroke={on ? GOLD : "rgba(255,255,255,0.2)"} strokeWidth={on ? 2.6 : 1.2} />;
            })}
            {ECOSYSTEM_ACTORS.map((a, i) => (
              <circle key={`p${a.id}`} data-packet r={i === sel ? 4.5 : 3} cx="290" cy="205" fill={i === sel ? GOLD : "#B9B4FF"} style={{ filter: "drop-shadow(0 0 5px rgba(185,180,255,.9))" }} />
            ))}
            <g data-hub>
              <circle cx="290" cy="205" r="40" fill="#3B31DE" stroke={GOLD} strokeWidth="2.5" />
              <text x="290" y="201" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">THE SHIP</text>
              <text x="290" y="218" textAnchor="middle" fill="#D9D5FF" fontSize="9.5" fontFamily="JetBrains Mono, monospace">IMO # · Voyage</text>
            </g>
            {ECOSYSTEM_ACTORS.map((a, i) => {
              const on = i === sel;
              return (
                <g key={a.id} data-enode className="cursor-pointer" onClick={() => { setAuto(false); setSel(i); }}>
                  <rect x={a.x - 58} y={a.y - 18} width="116" height="36" rx="11" fill={on ? "#5249F5" : "#171736"} stroke={on ? GOLD : "rgba(255,255,255,0.25)"} strokeWidth={on ? 2.2 : 1} />
                  <text x={a.x} y={a.y + 4} textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight={on ? 800 : 600}>{a.label}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="col-span-5 flex flex-col rounded-2xl border border-white/10 bg-white/[0.05] p-5">
        <div data-eco-card className="flex flex-1 flex-col">
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {actor.parts.replace("Parts ", "").replace("Part ", "").split(/,\s*/).map((p) => (
                <span key={p} className="rounded-full bg-[#B9B4FF]/15 border border-[#B9B4FF]/40 px-2.5 py-0.5 font-mono-tech text-[10.5px] font-bold text-[#B9B4FF]">Part {p}</span>
              ))}
            </div>
            <span className="font-mono-tech text-[10px] text-white/40">{String(sel + 1).padStart(2, "0")} / 10</span>
          </div>
          <h4 className="mt-3 font-display font-extrabold text-3xl leading-tight text-white">{actor.label}</h4>
          <p className="mt-2 min-h-[96px] text-[13.5px] leading-relaxed text-white/80">{typed}</p>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
          {ECOSYSTEM_ACTORS.map((a, i) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setAuto(false);
                setSel(i);
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${i === sel ? "bg-[#FFD84D] text-[#0B0B14] font-bold" : "bg-white/8 bg-white/10 text-white/75 hover:bg-white/20"}`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   4. SHIP SYSTEMS — hotspots on a ship profile
   ============================================================ */
const SYS_SPOTS = [
  { x: 62, y: 190 }, // Propulsion
  { x: 150, y: 168 }, // Power gen
  { x: 262, y: 205 }, // Fuel & lube
  { x: 214, y: 148 }, // Aux machinery
  { x: 105, y: 40 }, // Nav & comms
  { x: 352, y: 106 }, // Safety
  { x: 436, y: 198 }, // Environmental
  { x: 105, y: 96 }, // Electrical
];

const SysView: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState(0);
  const sys = SHIP_SYSTEMS[sel];

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-hull]", { strokeDashoffset: 1, duration: 1.4, ease: "power2.inOut" });
      gsap.from("[data-spot]", { scale: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.09, ease: "back.out(3)", delay: 0.5 });
      gsap.from("[data-box]", { opacity: 0, y: 10, duration: 0.4, stagger: 0.02, delay: 0.7 });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (reduced()) return;
    gsap.fromTo("[data-sys-item]", { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: "power3.out", overwrite: true });
    gsap.fromTo("[data-pulse-ring]", { scale: 0.6, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 1.2, repeat: -1, ease: "power1.out", transformOrigin: "50% 50%" });
  }, [sel]);

  return (
    <div ref={rootRef} className="grid h-full grid-cols-12 gap-5">
      <div className="col-span-7 flex flex-col">
        <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">Visual Knowledge Map · Part 6</div>
        <h3 className="mt-1 font-display font-extrabold text-2xl text-white">Ship Systems, mapped onto the hull</h3>
        <div className="mt-2 flex-1 rounded-2xl border border-white/10 bg-[radial-gradient(70%_70%_at_40%_50%,rgba(124,108,255,0.16),transparent_70%)] p-2">
          <svg viewBox="0 0 620 300" className="h-full w-full">
            <path data-hull pathLength={1} strokeDasharray="1" d="M30 130 H520 C560 130 590 112 606 88 L580 192 C570 226 540 238 508 238 H72 C46 238 30 216 30 190 Z" fill="rgba(124,108,255,0.07)" stroke="#B9B4FF" strokeWidth="2" strokeLinejoin="round" />
            <rect x="60" y="22" width="110" height="108" rx="6" fill="none" stroke="#B9B4FF" strokeOpacity="0.7" strokeWidth="1.6" />
            <rect x="72" y="8" width="86" height="14" rx="3" fill="none" stroke="#B9B4FF" strokeOpacity="0.7" />
            <rect x="40" y="142" width="248" height="86" rx="8" fill="none" stroke="#FFD84D" strokeOpacity="0.5" strokeDasharray="5 5" />
            {Array.from({ length: 10 }).map((_, i) => (
              <rect key={i} data-box x={196 + i * 33} y={Array.from({ length: 1 }).length ? 90 - (i % 3) * 0 : 90} width="28" height="38" rx="2" fill="rgba(185,180,255,0.08)" stroke="#B9B4FF" strokeOpacity="0.35" />
            ))}
            <path d="M30 150 C 70 160 110 164 150 164" fill="none" stroke="#FFD84D" strokeOpacity="0.5" strokeDasharray="3 5" />
            <path d="M0 252 C 40 244 70 262 110 252 S 190 244 230 252 S 310 262 350 252 S 430 244 470 252 S 550 262 620 252" fill="none" stroke="#5CE1FF" strokeOpacity="0.35" strokeWidth="2" />
            <path d="M0 270 C 40 262 70 280 110 270 S 190 262 230 270 S 310 280 350 270 S 430 262 470 270 S 550 280 620 270" fill="none" stroke="#5CE1FF" strokeOpacity="0.2" strokeWidth="2" />
            <text x="310" y="296" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.4)" fontFamily="JetBrains Mono, monospace">tap a numbered hotspot on the hull</text>
            {SYS_SPOTS.map((p, i) => {
              const on = i === sel;
              const col = SHIP_SYSTEMS[i].accent;
              return (
                <g key={i} data-spot className="cursor-pointer" onClick={() => setSel(i)}>
                  {on && <circle data-pulse-ring cx={p.x} cy={p.y} r="12" fill="none" stroke={GOLD} strokeWidth="2" />}
                  <circle cx={p.x} cy={p.y} r={on ? 11 : 8} fill={on ? GOLD : "#0B0B14"} stroke={on ? "#fff" : "#B9B4FF"} strokeWidth={on ? 2.5 : 2} style={{ transition: "all .3s" }} />
                  <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={on ? "#0B0B14" : "#fff"} fontFamily="JetBrains Mono, monospace">{i + 1}</text>
                  <text x={p.x} y={p.y - 15} textAnchor="middle" fontSize="9.5" fontWeight={on ? 800 : 600} fill={on ? GOLD : "rgba(255,255,255,0.6)"} fontFamily="Plus Jakarta Sans, sans-serif" style={{ pointerEvents: "none" }}>
                    {SHIP_SYSTEMS[i].group.split(" ")[0]}
                  </text>
                  <title>{SHIP_SYSTEMS[i].group + " " + col}</title>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="col-span-5 flex flex-col">
        <div className="grid grid-cols-2 gap-1.5">
          {SHIP_SYSTEMS.map((s, i) => (
            <button
              key={s.group}
              type="button"
              onClick={() => setSel(i)}
              className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-[11px] font-semibold transition-colors ${i === sel ? "border-[#FFD84D] bg-[#FFD84D]/15 text-white" : "border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/10"}`}
            >
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono-tech text-[9.5px] font-extrabold ${i === sel ? "bg-[#FFD84D] text-[#0B0B14]" : "bg-white/10 text-[#B9B4FF]"}`}>{i + 1}</span>
              <span className="truncate">{s.group}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex-1 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-[#FFD84D] px-2.5 py-0.5 font-mono-tech text-[10.5px] font-extrabold text-[#0B0B14]">Topic {sys.code}</span>
            <span className="font-mono-tech text-[10px] text-white/40">{sel + 1} / 8</span>
          </div>
          <h4 className="mt-2.5 font-display font-extrabold text-2xl text-white">{sys.group}</h4>
          <ul className="mt-3 space-y-2">
            {sys.items.map((item) => (
              <li key={item} data-sys-item className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-[#0B0B14]/50 px-3 py-2 text-[12.5px] text-white/85">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFD84D]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   5. MANAGEMENT LIFECYCLE — rotating ring with a comet
   ============================================================ */
const LifeView: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState(0);
  const [auto, setAuto] = useState(true);
  const prog = useRef({ a: 0 });
  const node = LIFECYCLE_NODES[sel];
  const typed = useTyped(node.desc);
  const N = LIFECYCLE_NODES.length;
  const CX = 230;
  const CY = 205;
  const RR = 150;
  const pos = (i: number) => {
    const a = ((-90 + (360 / N) * i) * Math.PI) / 180;
    return { x: CX + RR * Math.cos(a), y: CY + RR * Math.sin(a) };
  };

  const apply = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const a = ((-90 + (360 / N) * prog.current.a) * Math.PI) / 180;
    const c = root.querySelector<SVGCircleElement>("[data-comet]");
    if (c) {
      c.setAttribute("cx", String(CX + RR * Math.cos(a)));
      c.setAttribute("cy", String(CY + RR * Math.sin(a)));
    }
    const arc = root.querySelector<SVGCircleElement>("[data-arc]");
    if (arc) {
      const circ = 2 * Math.PI * RR;
      arc.setAttribute("stroke-dasharray", `${(prog.current.a / N) * circ} ${circ}`);
    }
  }, [N]);

  useEffect(() => {
    if (reduced()) {
      prog.current.a = sel;
      apply();
      return;
    }
    // shortest path around the ring
    let target = sel;
    const cur = prog.current.a % N;
    if (target < cur - N / 2) target += N;
    const tw = gsap.to(prog.current, { a: target + Math.floor(prog.current.a / N) * N, duration: 1.1, ease: "power2.inOut", onUpdate: apply });
    gsap.fromTo("[data-life-card] > *", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, overwrite: true });
    return () => {
      tw.kill();
    };
  }, [sel, apply, N]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-lnode]", { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.08, ease: "back.out(2.4)" });
      gsap.to("[data-orbit]", { rotation: 360, duration: 50, repeat: -1, ease: "none", svgOrigin: `${CX} ${CY}` });
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!auto) return;
    const iv = setInterval(() => setSel((s) => (s + 1) % N), 3800);
    return () => clearInterval(iv);
  }, [auto, N]);

  return (
    <div ref={rootRef} className="grid h-full grid-cols-12 gap-5">
      <div className="col-span-6 flex flex-col">
        <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">Visual Knowledge Map · Lifecycle</div>
        <h3 className="mt-1 font-display font-extrabold text-2xl text-white">The ship-management cycle never stops</h3>
        <div className="mt-1 flex-1">
          <svg viewBox="-70 0 600 410" className="h-full w-full">
            <circle cx={CX} cy={CY} r={RR} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" strokeDasharray="2 7" />
            <circle data-arc cx={CX} cy={CY} r={RR} fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" strokeDasharray="0 1000" transform={`rotate(-90 ${CX} ${CY})`} style={{ filter: "drop-shadow(0 0 6px rgba(255,216,77,.7))" }} />
            <g data-orbit>
              <circle cx={CX} cy={CY} r={RR - 28} fill="none" stroke="#B9B4FF" strokeOpacity="0.22" strokeDasharray="1 12" strokeWidth="3" strokeLinecap="round" />
            </g>
            <circle data-comet cx={CX} cy={CY - RR} r="8" fill="#fff" style={{ filter: "drop-shadow(0 0 10px #FFD84D)" }} />
            <text x={CX} y={CY - 18} textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="10" fontFamily="JetBrains Mono, monospace" letterSpacing="2">DESK {String(sel + 1).padStart(2, "0")}</text>
            <text x={CX} y={CY + 8} textAnchor="middle" fill="#fff" fontSize="19" fontWeight="800" fontFamily="Plus Jakarta Sans, sans-serif">{node.title}</text>
            <text x={CX} y={CY + 28} textAnchor="middle" fill={GOLD} fontSize="11" fontFamily="JetBrains Mono, monospace">{node.part}</text>
            {LIFECYCLE_NODES.map((n, i) => {
              const p = pos(i);
              const on = i === sel;
              return (
                <g key={n.title} data-lnode className="cursor-pointer" onClick={() => { setAuto(false); setSel(i); }}>
                  <circle cx={p.x} cy={p.y} r={on ? 27 : 21} fill={on ? GOLD : "#0B0B14"} stroke={on ? "#fff" : "#B9B4FF"} strokeWidth={on ? 3 : 2} style={{ transition: "all .35s" }} />
                  <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={on ? "#0B0B14" : "#fff"} fontFamily="JetBrains Mono, monospace">{i + 1}</text>
                  <text x={p.x + (p.x > CX + 5 ? 1 : p.x < CX - 5 ? -1 : 0) * 36} y={p.y + (p.y < CY - 100 ? -34 : p.y > CY + 100 ? 46 : 4) + (Math.abs(p.x - CX) > 5 && Math.abs(p.y - CY) < 100 ? 0 : 0)} textAnchor={p.x > CX + 5 ? "start" : p.x < CX - 5 ? "end" : "middle"} fontSize="11" fontWeight={on ? 800 : 600} fill={on ? "#fff" : "rgba(255,255,255,0.55)"} fontFamily="Plus Jakarta Sans, sans-serif">
                    {n.title}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="col-span-6 flex flex-col justify-center">
        <div data-life-card className="rounded-2xl border border-white/10 bg-white/[0.05] p-6">
          <span className="inline-flex rounded-full bg-[#B9B4FF]/15 border border-[#B9B4FF]/40 px-3 py-0.5 font-mono-tech text-[11px] font-bold text-[#B9B4FF]">
            Lifecycle Desk 0{sel + 1} · {node.part}
          </span>
          <h4 className="mt-3 font-display text-4xl font-extrabold leading-tight text-white">{node.title}</h4>
          <p className="mt-3 min-h-[92px] text-[14px] leading-relaxed text-white/80">{typed}</p>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex gap-1.5">
              {LIFECYCLE_NODES.map((_, i) => (
                <button key={i} type="button" aria-label={`Desk ${i + 1}`} onClick={() => { setAuto(false); setSel(i); }} className={`h-1.5 rounded-full transition-all ${i === sel ? "w-7 bg-[#FFD84D]" : "w-3 bg-white/25 hover:bg-white/50"}`} />
              ))}
            </div>
            <button type="button" onClick={() => setAuto((a) => !a)} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-mono-tech text-[10.5px] text-white/75 hover:bg-white/10">
              {auto ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />} {auto ? "Auto tour" : "Paused"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================
   Wrapper with sub-tabs
   ============================================================ */
const VIEWS: { id: ViewId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: "flow", label: "End-to-end flow", icon: Route },
  { id: "distribution", label: "Topic Distribution (291)", icon: BarChart3 },
  { id: "ecosystem", label: "Maritime Ecosystem (10)", icon: Network },
  { id: "systems", label: "Ship Systems (Part 6)", icon: Cpu },
  { id: "lifecycle", label: "Management Lifecycle", icon: RefreshCw },
];

export const VisualsStudio: React.FC<{ onInspectTopics?: () => void }> = ({ onInspectTopics }) => {
  const [view, setView] = useState<ViewId>("flow");
  return (
    <div data-tabpanel className="mt-3">
      <div className="mb-2.5 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Knowledge views">
        {VIEWS.map((v) => {
          const Icon = v.icon;
          const on = v.id === view;
          return (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setView(v.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11.5px] font-semibold transition-all ${
                on ? "border-[#0B0B14] bg-[#0B0B14] text-white shadow-md" : "border-[#0B0B14]/12 bg-white text-[#0B0B14]/70 hover:border-[#3B31DE]/50 hover:text-[#0B0B14]"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${on ? "text-[#FFD84D]" : ""}`} />
              {v.label}
            </button>
          );
        })}
      </div>
      <div className="relative h-[520px] overflow-hidden rounded-[20px] border border-[#2A2A40] bg-[#0B0B14] p-5 text-white shadow-[0_24px_60px_-30px_rgba(30,24,128,0.8)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_90%_0%,rgba(59,49,222,0.4),transparent_70%),radial-gradient(40%_50%_at_0%_100%,rgba(255,216,77,0.07),transparent_70%)]" />
        <div key={view} className="relative h-full">
          {view === "flow" && <FlowView onInspect={onInspectTopics} />}
          {view === "distribution" && <DistView />}
          {view === "ecosystem" && <EcoView />}
          {view === "systems" && <SysView />}
          {view === "lifecycle" && <LifeView />}
        </div>
      </div>
    </div>
  );
};
