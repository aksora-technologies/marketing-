export interface ProgrammeConfig {
  applyUrl: string;
  applyButtonLabel: string;
  contactEmail: string;
  cohortWindow: string;
  cohortSize: string;
  duration: string;
}

// Configurable CTA targets — update applyUrl when the IIT Madras portal listing goes live.
export const PROGRAMME_CONFIG: ProgrammeConfig = {
  applyUrl: "#apply-info",
  applyButtonLabel: "Explore Application Readiness",
  contactEmail: "careers@entnt.com",
  cohortWindow: "January or February 2027 (subject to agreement with the department)",
  cohortSize: "10–15 trainees",
  duration: "6 months (6th semester)",
};

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#hero" },
  { label: "Programme", href: "#why-shipping" },
  { label: "Journey", href: "#six-month-journey" },
  { label: "Curriculum", href: "#curriculum" },
  { label: "Real Work", href: "#real-work" },
  { label: "Stipend", href: "#stipend-terms" },
  { label: "About ENTNT", href: "#about-entnt" },
  { label: "FAQs", href: "#faqs" },
];

export interface WhyStat {
  value: string;
  label: string;
  detail: string;
  source: string;
  accent: "cyan" | "yellow" | "coral";
}

export const WHY_SHIPPING_STATS: WhyStat[] = [
  {
    value: "312,000",
    label: "Indian seafarers (~12% of the world's total)",
    detail:
      "India is the second-largest supplier of seafarers globally, and its shore-based ship-management industry is growing alongside it.",
    source: "BIMCO–ICS Seafarer Workforce Report 2026, via Business Standard",
    accent: "cyan",
  },
  {
    value: "₹3.5–6L",
    label: "Typical first-year naval architect salary in India",
    detail:
      "Most engineering students are trained strictly for shipbuilding—few know that ship management offers a parallel technical career track.",
    source: "Careers360 (indicative benchmark)",
    accent: "yellow",
  },
  {
    value: "€60–85k",
    label: "Advertised annual pay for an experienced technical superintendent in Athens",
    detail:
      "The entry point into a ship manager's technical department often starts with shore-based roles such as Planned Maintenance System (PMS) administration.",
    source: "Athens recruiter listing, 2026 (indicative benchmark)",
    accent: "coral",
  },
];

export interface EntntPillar {
  id: string;
  index: string;
  title: string;
  summary: string;
  modules: string[];
  accent: "blue" | "cyan" | "violet";
}

export const ENTNT_PILLARS: EntntPillar[] = [
  {
    id: "erp",
    index: "01",
    title: "Ship-Management ERP",
    summary:
      "Planned maintenance, purchasing & inventory, documents, inspections, work & rest hours, and vessel performance. Runs in the office and onboard, even offline.",
    modules: [
      "Planned Maintenance (jobs & running hours)",
      "Purchasing & Inventory (requisitions to spares)",
      "Documents (manuals & procedures)",
      "Inspections (findings & actions)",
      "Work & Rest Hours",
      "Vessel Performance (speed, fuel, emissions)",
    ],
    accent: "blue",
  },
  {
    id: "technical-services",
    index: "02",
    title: "Technical Services",
    summary:
      "Specialized engineering and operational data services built directly for active commercial ship managers.",
    modules: [
      "Planned-maintenance data population",
      "Vessel performance analysis",
      "Manual restructuring",
      "Fleet data porting for ship managers",
    ],
    accent: "cyan",
  },
  {
    id: "ai-shipping",
    index: "03",
    title: "AI for Shipping",
    summary:
      "AI assistants and operational automation engineered on top of our clients' real maritime operational data.",
    modules: [
      "Operational AI copilots",
      "Domain-trained maritime assistants",
      "Workflow automation on fleet records",
    ],
    accent: "violet",
  },
];

export const ENTNT_WHY_BUILT = [
  {
    step: "01",
    title: "AI writes more of the code",
    body: "What makes an engineer valuable now is knowing the real-world business and engineering domain the code serves.",
  },
  {
    step: "02",
    title: "So we train our own engineers",
    body: "We built a structured ship-management course grounded in knowledge-transfer methods from the Greek shipping sector.",
  },
  {
    step: "03",
    title: "It fits 3rd-year engineers",
    body: "Strong engineering minds with little exposure to day-to-day ship operations—the exact same starting point as our own developers.",
  },
];

export interface FleetHighlight {
  stat: string;
  entity: string;
  description: string;
  vesselTypes: string[];
}

export const FLEET_EXPOSURE: FleetHighlight[] = [
  {
    stat: "~100",
    entity: "Ships · Capital Maritime Group",
    description:
      "Tankers, LNG carriers, container ships, and bulk carriers. Includes Nasdaq-listed Capital Clean Energy Carriers, the largest US-listed LNG carrier owner by fleet size.",
    vesselTypes: ["Tankers", "LNG Carriers", "Container Ships", "Bulk Carriers"],
  },
  {
    stat: "~130",
    entity: "Ships · TMS Group",
    description:
      "Operating tankers, bulk carriers, and LNG carriers at global scale, with additional vessels on order.",
    vesselTypes: ["Tankers", "Bulk Carriers", "LNG Carriers"],
  },
  {
    stat: "~20",
    entity: "Shipowners & Managers",
    description:
      "Active maritime partners across Greece and Germany operating specialized commercial fleets worldwide.",
    vesselTypes: ["LNG Carriers", "Tankers", "Chemical Tankers", "Bulk Carriers", "Reefers", "Container Ships"],
  },
];

export interface CloudVesselCard {
  id: string;
  title: string;
  tag: string;
  metric: string;
  image: string;
  variant: "default" | "wide" | "tall";
  cut: "cut--a" | "cut--b" | "cut--c" | "cut--d" | "cut--e" | "cut--f";
}

export const CLOUD_CARDS: CloudVesselCard[] = [
  { id: "c1", title: "Container Carrier", tag: "FLEET OPS", metric: "14,000 TEU Class", image: "/images/hero-vessel.jpg", variant: "wide", cut: "cut--a" },
  { id: "c2", title: "LNG Carrier", tag: "CRYOGENIC", metric: "Capital Clean Energy", image: "/images/vessel-lng.jpg", variant: "default", cut: "cut--b" },
  { id: "c3", title: "Navigation Bridge", tag: "ECDIS & RADAR", metric: "Voyage Telemetry", image: "/images/ship-bridge.jpg", variant: "wide", cut: "cut--c" },
  { id: "c4", title: "Main Propulsion", tag: "MACHINERY", metric: "16,000h Overhaul", image: "/images/ship-engine.jpg", variant: "tall", cut: "cut--d" },
  { id: "c5", title: "Crude & Product Tanker", tag: "LIQUID CARGO", metric: "Vetting & Safety", image: "/images/vessel-lng.jpg", variant: "default", cut: "cut--e" },
  { id: "c6", title: "Dry Bulk Carrier", tag: "COMMODITIES", metric: "Gear & Hatch Ops", image: "/images/vessel-bulk.jpg", variant: "wide", cut: "cut--f" },
  { id: "c7", title: "Deep-Water Terminal", tag: "PORT TURNAROUND", metric: "Rotterdam / Suez", image: "/images/maritime-port.jpg", variant: "default", cut: "cut--a" },
  { id: "c8", title: "Planned Maintenance", tag: "PMS DATABASE", metric: "Jobs & Spares", image: "/images/ship-engine.jpg", variant: "default", cut: "cut--b" },
  { id: "c9", title: "Fleet Performance", tag: "EFFICIENCY", metric: "Speed vs. Fuel", image: "/images/vessel-lng.jpg", variant: "tall", cut: "cut--c" },
  { id: "c10", title: "Global Trade Lanes", tag: "VOYAGE OPS", metric: "Vietnam → EU", image: "/images/hero-vessel.jpg", variant: "default", cut: "cut--d" },
  { id: "c11", title: "Chemical Tanker", tag: "SPECIALIZED", metric: "Greece & Germany", image: "/images/vessel-bulk.jpg", variant: "wide", cut: "cut--e" },
  { id: "c12", title: "Reefer & Cargo", tag: "COLD CHAIN", metric: "Inspection Logs", image: "/images/maritime-port.jpg", variant: "tall", cut: "cut--f" },
  { id: "c13", title: "Bridge Watchkeeping", tag: "ISM / STCW", metric: "Work & Rest Hours", image: "/images/ship-bridge.jpg", variant: "default", cut: "cut--a" },
  { id: "c14", title: "Bulk Freight", tag: "CHARTERING", metric: "Dry Cargo", image: "/images/vessel-bulk.jpg", variant: "default", cut: "cut--b" },
  { id: "c15", title: "ERP Sync Engine", tag: "OFFLINE-FIRST", metric: "Office ↔ Vessel", image: "/images/ship-engine.jpg", variant: "wide", cut: "cut--c" },
  { id: "c16", title: "LNG Fleet Scale", tag: "~100–130 SHIPS", metric: "Case Studies", image: "/images/vessel-lng.jpg", variant: "default", cut: "cut--d" },
  { id: "c17", title: "Port Agency & Customs", tag: "MARITIME LAW", metric: "Clearance Flow", image: "/images/maritime-port.jpg", variant: "tall", cut: "cut--e" },
  { id: "c18", title: "Bunker & Emissions", tag: "CII / EEXI", metric: "Fuel Telemetry", image: "/images/ship-bridge.jpg", variant: "default", cut: "cut--f" },
];

export type MonthPhaseType = "learning" | "evaluation" | "paid" | "graduation";

export interface JourneyMonth {
  month: number;
  code: string;
  title: string;
  phaseLabel: string;
  phaseType: MonthPhaseType;
  accentHex: string;
  accentBgClass: string;
  accentTextClass: string;
  summary: string;
  highlights: string[];
  scheduleNote: string;
  milestoneBadge?: string;
}

export const SIX_MONTH_JOURNEY: JourneyMonth[] = [
  {
    month: 1,
    code: "M01",
    title: "Discover Shipping",
    phaseLabel: "Learning Phase",
    phaseType: "learning",
    accentHex: "#20C5D5",
    accentBgClass: "bg-brand-cyan/15 border-brand-cyan/40",
    accentTextClass: "text-brand-cyan",
    summary:
      "Go from zero shipping background to understanding how ships are built, propelled, crewed, and spoken about across global maritime operations.",
    highlights: [
      "Introduction to shipping (Shipping in One Hour)",
      "Anatomy of a ship & measuring a vessel",
      "Ship types and sizes across global trades",
      "Machinery onboard: main engines, generators & purifiers",
      "People onboard & shipboard hierarchy",
      "Shipping English: real calls, emails, reports & meetings",
    ],
    scheduleNote: "Flexible coursework schedule with a daily fixed overlap inside 10:30 AM – 7:30 PM IST. Unpaid training period.",
  },
  {
    month: 2,
    code: "M02",
    title: "Build Your Foundation",
    phaseLabel: "Foundation & Evaluation",
    phaseType: "evaluation",
    accentHex: "#9274FF",
    accentBgClass: "bg-brand-violet/15 border-brand-violet/40",
    accentTextClass: "text-brand-violet",
    summary:
      "Master how commercial shipping and technical management operate—then prove your understanding through professional tests, practical tasks, and the Month 2 evaluation.",
    highlights: [
      "Owners and ship managers",
      "Ports, cargo and voyages",
      "Rules of the sea, safety & quality",
      "Technical management fundamentals",
      "Professional shipping-level tests & practical tasks",
      "End-of-Month-2 performance evaluation (approx. 5 strongest performers expected to be selected, not a fixed cap)",
    ],
    scheduleNote: "Coursework plus assigned tasks (data population & testing). Strongest performers selected at the end of Month 2.",
    milestoneBadge: "Evaluation Milestone",
  },
  {
    month: 3,
    code: "M03",
    title: "Your First Paid Opportunity",
    phaseLabel: "Paid Milestone & Real Work",
    phaseType: "paid",
    accentHex: "#FFD84D",
    accentBgClass: "bg-brand-yellow/20 border-brand-yellow/60",
    accentTextClass: "text-amber-700",
    summary:
      "Selected trainees transition into real ship-management work alongside the ENTNT team while continuing the course—receiving their retroactive Month 1–2 reward and monthly stipend.",
    highlights: [
      "One-time $600 payment for trainees selected at the 2-month evaluation",
      "$300/month stipend begins for Months 3–6 (40 hrs/week full-time; pro-rata if reduced)",
      "Work alongside ENTNT's engineering & maritime team",
      "Continue progressing through the 26-part curriculum",
      "Trainees not selected at Month 2 can continue and become eligible for paid work later if performance improves",
    ],
    scheduleNote: "Selected full-time trainees keep team working days & holidays (8 hrs/day, Mon–Fri, 10:30 AM – 7:30 PM IST).",
    milestoneBadge: "$600 + $300/mo Unlocked",
  },
  {
    month: 4,
    code: "M04",
    title: "Real-World Experience",
    phaseLabel: "Applied Maritime Operations",
    phaseType: "paid",
    accentHex: "#3B82F6",
    accentBgClass: "bg-brand-electric/15 border-brand-electric/40",
    accentTextClass: "text-brand-blue",
    summary:
      "Apply your engineering precision directly inside live maritime workflows across planned maintenance, fleet telemetry, ERP data, and software testing.",
    highlights: [
      "PMS administration: equipment, jobs, intervals & spare parts",
      "Vessel performance: speed, fuel consumption & emissions",
      "ERP data preparation & verification for fleet operations",
      "Software testing from the perspective of real maritime users",
    ],
    scheduleNote: "Paid trainees: $300/month (40 hrs/wk) or proportional pro-rata rate.",
  },
  {
    month: 5,
    code: "M05",
    title: "Industry Experience",
    phaseLabel: "Team & Ship Workflows",
    phaseType: "paid",
    accentHex: "#2563EB",
    accentBgClass: "bg-brand-blue/15 border-brand-blue/40",
    accentTextClass: "text-brand-blue",
    summary:
      "Deepen collaboration with technical specialists, sharpen maritime communication, and connect engineering theory with day-to-day fleet management.",
    highlights: [
      "Work directly with the ENTNT technical team",
      "Develop professional Shipping English communication",
      "Understand end-to-end ship-management workflows",
      "Continue advanced course modules (spares, vetting, costs, law, maritime IT)",
    ],
    scheduleNote: "Paid trainees: $300/month (40 hrs/wk) + ongoing performance tracking.",
  },
  {
    month: 6,
    code: "M06",
    title: "Your Next Chapter",
    phaseLabel: "Completion & Career Launch",
    phaseType: "graduation",
    accentHex: "#FF715B",
    accentBgClass: "bg-brand-coral/15 border-brand-coral/40",
    accentTextClass: "text-brand-coral",
    summary:
      "Complete the six-month transformation with verified ship-management fluency, an ENTNT certificate, and potential pre-placement offers for standout performers.",
    highlights: [
      "Programme completion across all 5 sections, 26 parts & 291 topics",
      "ENTNT certificate awarded to every student who completes the programme",
      "Pre-placement offers at $1,200/month for the strongest performers",
      "Note: IIT Madras certificate route is planned for next year's cohort, subject to department/CODE agreement",
    ],
    scheduleNote: "Final evaluation, certificates issued, and pre-placement offers extended to top performers.",
    milestoneBadge: "Certificate & $1,200/mo PPO Track",
  },
];

export interface CurriculumPillar {
  number: string;
  title: string;
  subtitle: string;
  accent: "cyan" | "blue" | "violet" | "coral";
  topics: string[];
}

export const CURRICULUM_PILLARS: CurriculumPillar[] = [
  {
    number: "01",
    title: "Start Here",
    subtitle: "Orient yourself on the platform and grasp the global shipping picture in one hour.",
    accent: "cyan",
    topics: ["How to use the course", "Shipping in One Hour"],
  },
  {
    number: "02",
    title: "The Ship",
    subtitle: "Connect naval architecture fundamentals to real vessels, machinery, and crew onboard.",
    accent: "blue",
    topics: [
      "Anatomy of a ship",
      "Measuring a ship",
      "Ship types and sizes",
      "Machinery onboard",
      "People onboard",
    ],
  },
  {
    number: "03",
    title: "The Industry",
    subtitle: "Learn who owns, manages, charters, regulates, and insures ships across global seas.",
    accent: "violet",
    topics: [
      "Owners and managers",
      "Ports, cargo and voyages",
      "Major cargoes",
      "The commercial world",
      "Rules of the sea",
      "Safety and quality",
    ],
  },
  {
    number: "04",
    title: "Ship Management in Practice",
    subtitle: "Dive into every operational desk inside a modern technical and commercial ship manager.",
    accent: "coral",
    topics: [
      "Technical management",
      "Spares and procurement",
      "Crew management",
      "Vessel operations",
      "Bunker management",
      "Inspections and vetting",
      "Performance and emissions",
      "Costs and accounting",
      "Marine insurance",
      "Law of ship management",
      "Maritime IT",
    ],
  },
];

export interface RealWorkTrack {
  index: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  image: string;
  diagramLabel: string;
  metrics: { label: string; value: string }[];
}

export const REAL_WORK_TRACKS: RealWorkTrack[] = [
  {
    index: "01",
    title: "PMS Administration",
    tagline: "Equipment · Jobs · Intervals · Spares",
    description:
      "Building and maintaining a vessel's planned-maintenance database—mapping real onboard machinery, overhaul intervals, job instructions, and spare parts.",
    deliverables: [
      "Structure machinery hierarchies (Main Engine, Generators, Pumps, Purifiers)",
      "Configure running-hour and calendar maintenance intervals",
      "Link OEM spare parts and technical manuals to maintenance jobs",
    ],
    image: "/images/ship-engine.jpg",
    diagramLabel: "PLANNED MAINTENANCE SYSTEM",
    metrics: [
      { label: "Main engine overhaul", value: "Every 16,000 h" },
      { label: "Generator 2 check", value: "Monthly" },
      { label: "Fuel purifier clean", value: "Every 2,000 h" },
    ],
  },
  {
    index: "02",
    title: "Vessel Performance",
    tagline: "Speed · Fuel Consumption · Emissions",
    description:
      "Analysing vessel speed, main and auxiliary fuel consumption, hull fouling indicators, and emissions from real voyage and noon-report data.",
    deliverables: [
      "Audit voyage speed-consumption curves against baseline sea trials",
      "Track daily fuel burn and emissions trends across fleet trades",
      "Surface anomalies for technical superintendents",
    ],
    image: "/images/vessel-lng.jpg",
    diagramLabel: "VOYAGE & EMISSIONS ANALYTICS",
    metrics: [
      { label: "Voyage speed tracking", value: "Knots vs. RPM" },
      { label: "Fuel telemetry", value: "MT / day" },
      { label: "Fleet scope", value: "Real voyage logs" },
    ],
  },
  {
    index: "03",
    title: "ERP Data",
    tagline: "Clean Fleet Records · Manual Restructuring",
    description:
      "Preparing, validating, and porting the operational data that ship managers rely on across purchasing, inventory, inspections, and compliance.",
    deliverables: [
      "Clean and standardize legacy technical manuals and spreadsheets",
      "Verify data integrity across office and vessel sync environments",
      "Support fleet onboarding for Greek and German ship managers",
    ],
    image: "/images/maritime-port.jpg",
    diagramLabel: "ENTNT SHIPPING ERP SYNC",
    metrics: [
      { label: "Sync mode", value: "Office ↔ Ship (Offline-ready)" },
      { label: "Entity mapping", value: "Machine · Part · Rule · Person" },
      { label: "Quality standard", value: "Audit-ready" },
    ],
  },
  {
    index: "04",
    title: "Software Testing",
    tagline: "User Perspective · Workflow QA",
    description:
      "Testing ship-management software from the exact perspective of superintendents, chief engineers, and shore administrators before releases reach vessels.",
    deliverables: [
      "Execute real-world maritime scenarios across ERP modules",
      "Identify edge cases in maintenance, procurement, and rest-hour flows",
      "Provide domain-informed feedback directly to engineering teams",
    ],
    image: "/images/ship-bridge.jpg",
    diagramLabel: "DOMAIN-DRIVEN SOFTWARE QA",
    metrics: [
      { label: "Test perspective", value: "Real ship-manager workflows" },
      { label: "Coverage", value: "PMS · Procurement · Docs · Safety" },
      { label: "Team loop", value: "Direct with developers" },
    ],
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: "Who can apply?",
    a: "The programme is open to all interested third-year students in Naval Architecture and Ocean Engineering at IIT Madras (ideal cohort size: 10–15 trainees).",
  },
  {
    q: "Do I need prior shipping knowledge?",
    a: "No prior shipping knowledge or advance preparation is required. You start with 'Shipping in One Hour' and build up step by step—the exact same starting point ENTNT uses to train its own engineers.",
  },
  {
    q: "Is there an entrance test or interview?",
    a: "No. There are no interviews and no shortlisting to join. Everyone starts on the same footing and is evaluated on actual work during the first two months, which we find fairer and more reliable than a single interview.",
  },
  {
    q: "Is the programme free?",
    a: "Yes. The training programme is offered at no cost to students and no cost to the department.",
  },
  {
    q: "Are all students paid?",
    a: "No. Months 1–2 are an unpaid training and evaluation period for everyone. At the end of Month 2, the strongest performers (expected to be about five, though not a fixed limit) are selected for paid work: a one-time $600 payment for the first two months plus $300/month for Months 3–6 at full-time hours.",
  },
  {
    q: "How does the two-month evaluation work?",
    a: "During Months 1–2, students complete coursework along with assigned practical tasks such as data population and software testing. At the end of Month 2, ENTNT selects the strongest performers based on actual work quality, tests, and consistency—if more students perform strongly, more can be selected.",
  },
  {
    q: "What happens if I am not selected in Month 2?",
    a: "Students who are not selected at the Month 2 mark can still continue the programme at no cost. Anyone who improves and starts performing well later can become eligible for paid work from that point onward.",
  },
  {
    q: "Can I work fewer than 40 hours per week?",
    a: "Once selected for paid work, committing to 8 hours per day (40 hours/week, Monday–Friday) is expected. However, if fewer hours are agreed upon, the stipend is calculated on a pro-rata basis—for example, 30 hours/week earns $300 × (30 / 40) = $225/month.",
  },
  {
    q: "What are the working hours?",
    a: "During Months 1–2, coursework schedules are flexible (ideally 8 hours/day split between coursework and tasks), provided you maintain at least one fixed daily time slot overlapping ENTNT working hours (10:30 AM – 7:30 PM IST). From Month 3 onward, paid trainees keep the same working days (Monday–Friday, weekends off) and holidays as the ENTNT team.",
  },
  {
    q: "Can I leave the programme?",
    a: "Yes. Students can leave the programme at any time with no penalty.",
  },
  {
    q: "Will I receive a certificate?",
    a: "Every student who completes the six-month programme receives an ENTNT certificate. ENTNT would also like to work with IIT Madras towards an IIT Madras certificate for next year's cohort, subject to agreement with the department.",
  },
  {
    q: "When does the programme start?",
    a: "The programme is expected to begin in January or February 2027 (during the 6th semester), subject to final agreement with the Department of Ocean Engineering, IIT Madras.",
  },
];
