// arctic-catalog.js — every named thing in NORTHLIGHT RESCUE, as data.
// The census strip is a promise: 48 rescues, 12 ice fields, 120 flares,
// 16 rival pilots, 4 storm tiers, 3 modes and 24 upgrades all live here
// and are consumed by the physics, the renderer and the hangar.

export const CENSUS_LINE =
  "48 RESCUES · 12 ICE FIELDS · 120 FLARES · 4 STORM TIERS · 3 MODES · 24 UPGRADES";

export const ICE_FIELDS = [
  { name: "Kestrel Shelf", heading: 42, wind: 4, ice: "smooth", crew: 3 },
  { name: "Hollow Bay", heading: 88, wind: 7, ice: "cracked", crew: 4 },
  { name: "Nine Lanterns", heading: 121, wind: 9, ice: "ridged", crew: 3 },
  { name: "Sable Channel", heading: 160, wind: 12, ice: "cracked", crew: 5 },
  { name: "Aurora Flats", heading: 196, wind: 6, ice: "smooth", crew: 4 },
  { name: "Gullwing Reach", heading: 224, wind: 14, ice: "ridged", crew: 4 },
  { name: "The Long White", heading: 251, wind: 10, ice: "smooth", crew: 3 },
  { name: "Widow's Anvil", heading: 278, wind: 18, ice: "ridged", crew: 5 },
  { name: "Ember Fjord Mouth", heading: 305, wind: 11, ice: "cracked", crew: 4 },
  { name: "Polaris Strip", heading: 330, wind: 8, ice: "smooth", crew: 4 },
  { name: "Black Ice Narrows", heading: 18, wind: 16, ice: "cracked", crew: 4 },
  { name: "Last Light Field", heading: 355, wind: 20, ice: "ridged", crew: 5 },
];

export const STORM_TIERS = [
  { name: "Clear Night", gust: 0.0, visibility: 1.0, scoreBonus: 1.0 },
  { name: "Ground Drift", gust: 0.35, visibility: 0.8, scoreBonus: 1.25 },
  { name: "Whiteout", gust: 0.7, visibility: 0.55, scoreBonus: 1.6 },
  { name: "Polar Low", gust: 1.1, visibility: 0.38, scoreBonus: 2.2 },
];

export const GAME_MODES = [
  { id: "campaign", name: "Rescue Campaign", goal: "Complete all 48 rescues" },
  { id: "flare-rush", name: "Flare Rush", goal: "Mark 20 crews before the clock dies" },
  { id: "storm-landing", name: "Storm Landing", goal: "Touch down clean in a Polar Low" },
];

// 16 rival pilots working the same ice. Each has a home field, a pace
// (how fast they close on a crew) and a callsign the radio chatter uses.
export const RIVAL_PILOTS = [
  "VOSTOK-1", "MIRA", "OLD PETREL", "SIV", "NIGHT POSTMAN", "KARHU",
  "LITTLE AUK", "BORIS", "TUNDRA FOX", "HALCYON", "MOTHER GOOSE", "RAVN",
  "SISTER WIND", "CAPTAIN FROST", "YUKI", "THE CARTOGRAPHER",
].map((callsign, i) => ({
  callsign,
  homeField: i % ICE_FIELDS.length,
  pace: 0.55 + (i % 5) * 0.14,
  colour: ["#e8b34b", "#7fd4c1", "#e06c5a", "#9db8e8"][i % 4],
}));

// 24 upgrades in six families of four. `effect` is read by the physics:
// thrust, tank, wing, beam, ski and gauge bonuses stack per owned level.
export const UPGRADES = [
  ["engine", "Turbocharged radial", "thrust", 0.08],
  ["engine", "De-iced carburettor", "thrust", 0.06],
  ["engine", "Four-blade prop", "thrust", 0.1],
  ["engine", "Cold-start heater", "thrust", 0.05],
  ["tanks", "Belly ferry tank", "tank", 0.18],
  ["tanks", "Wing bladder tanks", "tank", 0.14],
  ["tanks", "Lean-mixture kit", "tank", 0.1],
  ["tanks", "Reserve drum rack", "tank", 0.12],
  ["wings", "Vortex generators", "wing", 0.09],
  ["wings", "Drooped wingtips", "wing", 0.07],
  ["wings", "Heated leading edges", "wing", 0.08],
  ["wings", "Long-span rescue wing", "wing", 0.12],
  ["searchlight", "Carbon-arc lamp", "beam", 0.2],
  ["searchlight", "Gyro-stabilised mount", "beam", 0.15],
  ["searchlight", "Wide flood lens", "beam", 0.12],
  ["searchlight", "Thermal crew scope", "beam", 0.25],
  ["skis", "Wide powder skis", "ski", 0.16],
  ["skis", "Shock-absorber struts", "ski", 0.14],
  ["skis", "Ice-cleat runners", "ski", 0.1],
  ["skis", "Reinforced keel beam", "ski", 0.18],
  ["instruments", "Lit approach director", "gauge", 0.15],
  ["instruments", "Radio altimeter", "gauge", 0.12],
  ["instruments", "Drift-compensating gyro", "gauge", 0.1],
  ["instruments", "Storm radar scope", "gauge", 0.2],
].map(([family, name, effect, bonus], i) => ({
  id: i, family, name, effect, bonus, cost: 900 + (i % 4) * 650,
}));

// The 48 rescues: four per ice field, goals rotate so no two sorties ask
// for quite the same flying. Crew size and distance grow with the tier.
const GOALS = [
  "RESCUE THE CREW", "MARK THE WRECK WITH FLARES",
  "DROP SUPPLIES, THEN PICK UP", "GUIDE THE SLED TEAM IN",
];
export const RESCUE_MISSIONS = Array.from({ length: 48 }, (_, i) => ({
  number: i + 1,
  field: ICE_FIELDS[i % ICE_FIELDS.length].name,
  goal: GOALS[i % GOALS.length],
  crew: 2 + (i % 5),
  stormTier: Math.min(3, Math.floor(i / 13)),
  flares: 2 + (i % 3),
  reward: 2400 + i * 310,
}));

// 120 flares are the campaign stock: 10 racked at each of the 12 fields.
export const FLARE_STOCK = ICE_FIELDS.map((f) => ({ field: f.name, flares: 10 }));
export const TOTAL_FLARES = FLARE_STOCK.reduce((n, s) => n + s.flares, 0);
