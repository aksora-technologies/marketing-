/* The page as one voyage: every section is a port of call on the Asia → Europe route the hero tells. */
export const PORTS: { id: string; name: string }[] = [
  { id: "hero", name: "Ho Chi Minh" },
  { id: "fleet-cloud", name: "Singapore" },
  { id: "why-shipping", name: "Malacca Strait" },
  { id: "six-month-journey", name: "Indian Ocean" },
  { id: "real-work", name: "Gulf of Aden" },
  { id: "learning-platform", name: "Red Sea" },
  { id: "curriculum", name: "Suez Canal" },
  { id: "eligibility", name: "Mediterranean" },
  { id: "faqs", name: "Gibraltar" },
  { id: "site-footer", name: "Rotterdam" },
];

/* The curriculum section has its own ship on its own route: the voyage ship hands over there. */
export const HANDOFF_SECTION = "curriculum";
