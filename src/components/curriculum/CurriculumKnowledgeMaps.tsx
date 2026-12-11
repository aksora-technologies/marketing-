import React, { useState } from "react";
import { CURRICULUM_PARTS, CURRICULUM_SECTIONS } from "../../data/curriculumData";
import { BarChart3, Network, Cpu, RefreshCw } from "lucide-react";

type MapTab = "distribution" | "ecosystem" | "systems" | "lifecycle";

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
  { group: "Propulsion", code: "6.2", accent: "#2563EB", items: ["Two-stroke slow-speed & four-stroke engines", "MAN, WinGD, Wärtsilä", "Shafting, stern tube, propeller & thrusters", "Liners, piston rings, injectors, turbochargers"] },
  { group: "Power Generation", code: "6.3", accent: "#0EA5E9", items: ["Diesel generators (auxiliary engines)", "Shaft generator", "Emergency generator", "Main & emergency switchboards"] },
  { group: "Fuel & Lube Systems", code: "6.5", accent: "#D97706", items: ["Bunker, settling & service tanks", "Purifiers / separators", "Fuel grades: HFO, VLSFO, MGO, LNG", "Lubricating oil circulation"] },
  { group: "Auxiliary Machinery", code: "6.4 & 6.6", accent: "#0D9488", items: ["Boilers & exhaust gas economiser", "Starting & service air compressors", "Fresh water generator", "Pumps, coolers & heat exchangers"] },
  { group: "Navigation & Comms", code: "6.13", accent: "#2563EB", items: ["Radar, ECDIS, GPS & gyro", "AIS & Voyage Data Recorder (VDR)", "GMDSS safety communications", "VSAT & Starlink ship connectivity"] },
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

export const CurriculumKnowledgeMaps: React.FC = () => {
  const [tab, setTab] = useState<MapTab>("distribution");
  const [selectedActor, setSelectedActor] = useState(ECOSYSTEM_ACTORS[1]);
  const [selectedLifecycle, setSelectedLifecycle] = useState(0);

  const sectionTotals = CURRICULUM_SECTIONS.map((s) => {
    const parts = CURRICULUM_PARTS.filter((p) => p.sectionId === s.id);
    const topics = parts.reduce((acc, p) => acc + p.topicCount, 0);
    return { section: s, parts, topics };
  });

  return (
    <section
      id="knowledge-maps"
      className="relative bg-[#F7FAFF] text-[#172033] py-16 md:py-24 border-b border-slate-200"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Header + Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
              Visual Knowledge Maps · Structure, Stakeholders, Systems &amp; Lifecycle
            </div>
            <h2 className="mt-2 font-display font-extrabold text-3xl sm:text-4xl text-[#0B1F3A] tracking-tight">
              See the entire shipping system at a glance
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Knowledge Map Views">
            {[
              { id: "distribution", label: "Topic Distribution (291)", icon: BarChart3 },
              { id: "ecosystem", label: "Maritime Ecosystem (10)", icon: Network },
              { id: "systems", label: "Ship Systems (Part 6)", icon: Cpu },
              { id: "lifecycle", label: "Management Lifecycle", icon: RefreshCw },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id as MapTab)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all border ${
                    active
                      ? "bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-sm"
                      : "bg-white text-[#172033] border-slate-200 hover:border-[#2563EB]/40"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB A: Curriculum Distribution Chart */}
        {tab === "distribution" && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 rounded-[22px] bg-white border border-slate-200 p-6 space-y-5">
              <div>
                <h3 className="font-display font-bold text-xl text-[#0B1F3A]">
                  291 Topics Across 5 Sections
                </h3>
                <p className="mt-1 text-sm text-[#64748B]">
                  Section 3 (The industry) and Section 4 (Ship management in practice) account for 183 of the 291 topics—building directly on the physical ship foundation in Section 2.
                </p>
              </div>

              <div className="space-y-3.5">
                {sectionTotals.map(({ section, parts, topics }) => {
                  const pct = Math.round((topics / 291) * 100);
                  return (
                    <div key={section.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-semibold text-[#0B1F3A]">
                          {section.id}. {section.title}
                        </span>
                        <span className="font-mono-tech font-bold text-[#172033]">
                          {topics} topics ({parts.length} parts · {pct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, backgroundColor: section.accentHex }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Per-Part Distribution SVG Bar Chart */}
            <div className="lg:col-span-7 rounded-[22px] bg-white border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-lg text-[#0B1F3A]">
                  Topic Depth by Part (Parts 1–26)
                </h3>
                <span className="font-mono-tech text-xs text-[#64748B]">
                  Peak: Part 5 (36 topics)
                </span>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-2">
                {CURRICULUM_PARTS.map((part) => {
                  const sec = CURRICULUM_SECTIONS.find((s) => s.id === part.sectionId)!;
                  const widthPct = Math.max(8, (part.topicCount / 36) * 100);
                  return (
                    <div key={part.partNumber} className="grid grid-cols-12 items-center gap-2 text-xs">
                      <div className="col-span-5 sm:col-span-5 truncate font-medium text-[#172033]">
                        <span className="font-mono-tech text-[#64748B] mr-1.5">
                          P{String(part.partNumber).padStart(2, "0")}
                        </span>
                        {part.title}
                      </div>
                      <div className="col-span-6 sm:col-span-6 h-4 rounded-md bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-md"
                          style={{ width: `${widthPct}%`, backgroundColor: sec.accentHex }}
                        />
                      </div>
                      <div className="col-span-1 text-right font-mono-tech font-bold text-[#0B1F3A]">
                        {part.topicCount}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB B: Maritime Ecosystem Map */}
        {tab === "ecosystem" && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 rounded-[22px] bg-[#0B1F3A] p-4 sm:p-6 border border-slate-800 shadow-lg">
              <svg viewBox="0 0 600 400" className="w-full h-auto" role="img" aria-label="Interactive Maritime Ecosystem Relationship Map">
                {/* Lines from center vessel (290, 200) to all 10 actors */}
                {ECOSYSTEM_ACTORS.map((a) => {
                  const isSel = selectedActor.id === a.id;
                  return (
                    <line
                      key={`line-${a.id}`}
                      x1="290"
                      y1="205"
                      x2={a.x}
                      y2={a.y}
                      stroke={isSel ? "#38BDF8" : "rgba(255,255,255,0.22)"}
                      strokeWidth={isSel ? 2.5 : 1.2}
                      strokeDasharray={isSel ? "none" : "4 4"}
                    />
                  );
                })}

                {/* Center Vessel Hub */}
                <circle cx="290" cy="205" r="42" fill="#2563EB" stroke="#38BDF8" strokeWidth="2.5" />
                <text x="290" y="201" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold">
                  THE SHIP
                </text>
                <text x="290" y="218" textAnchor="middle" fill="#BAE6FD" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                  IMO # · Voyage
                </text>

                {/* 10 Ecosystem Actors */}
                {ECOSYSTEM_ACTORS.map((actor) => {
                  const active = selectedActor.id === actor.id;
                  return (
                    <g
                      key={actor.id}
                      className="cursor-pointer"
                      onClick={() => setSelectedActor(actor)}
                    >
                      <rect
                        x={actor.x - 56}
                        y={actor.y - 18}
                        width="112"
                        height="36"
                        rx="10"
                        fill={active ? "#0EA5E9" : "#15325B"}
                        stroke={active ? "#FFFFFF" : "rgba(255,255,255,0.28)"}
                        strokeWidth={active ? 2 : 1}
                      />
                      <text
                        x={actor.x}
                        y={actor.y + 4}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="10.5"
                        fontWeight={active ? "700" : "500"}
                      >
                        {actor.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="lg:col-span-5 rounded-[22px] bg-white border border-slate-200 p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#EFF6FF] px-3 py-1 font-mono-tech text-xs font-bold text-[#2563EB]">
                  {selectedActor.parts}
                </span>
                <span className="font-mono-tech text-xs text-[#64748B]">
                  Click any node on diagram
                </span>
              </div>

              <h3 className="font-display font-extrabold text-2xl text-[#0B1F3A]">
                {selectedActor.label}
              </h3>

              <p className="text-sm sm:text-base text-[#334155] leading-relaxed">
                {selectedActor.desc}
              </p>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                {ECOSYSTEM_ACTORS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedActor(a)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      selectedActor.id === a.id
                        ? "bg-[#2563EB] text-white"
                        : "bg-slate-100 text-[#172033] hover:bg-slate-200"
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB C: Ship Systems Knowledge Map (Part 6) */}
        {tab === "systems" && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SHIP_SYSTEMS.map((sys) => (
              <div
                key={sys.group}
                className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="rounded-lg px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-white"
                      style={{ backgroundColor: sys.accent }}
                    >
                      Topic {sys.code}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#0B1F3A]">
                    {sys.group}
                  </h3>
                  <ul className="mt-3 space-y-1.5 text-xs sm:text-sm text-[#475569]">
                    {sys.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: sys.accent }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB D: Ship Management Lifecycle */}
        {tab === "lifecycle" && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {LIFECYCLE_NODES.map((node, idx) => {
                const active = selectedLifecycle === idx;
                return (
                  <button
                    key={node.title}
                    type="button"
                    onClick={() => setSelectedLifecycle(idx)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "bg-[#0D9488] text-white border-[#0D9488] shadow-md"
                        : "bg-white text-[#172033] border-slate-200 hover:border-[#0D9488]/50"
                    }`}
                  >
                    <div
                      className={`font-mono-tech text-[11px] font-bold ${
                        active ? "text-teal-100" : "text-[#0D9488]"
                      }`}
                    >
                      0{idx + 1} · {node.part}
                    </div>
                    <div className="mt-1.5 font-display font-bold text-base">
                      {node.title}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-4 rounded-[22px] bg-[#0B1F3A] text-white p-6 sm:p-7 space-y-3">
              <span className="font-mono-tech text-xs text-[#2DD4BF] uppercase tracking-wider">
                Lifecycle Desk 0{selectedLifecycle + 1} · {LIFECYCLE_NODES[selectedLifecycle].part}
              </span>
              <h3 className="font-display font-extrabold text-2xl">
                {LIFECYCLE_NODES[selectedLifecycle].title}
              </h3>
              <p className="text-sm text-blue-100/85 leading-relaxed">
                {LIFECYCLE_NODES[selectedLifecycle].desc}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
