// flight-physics.js — the aeroplane: bank, pitch, throttle, stall, fuel,
// damage. Throttle and turn discipline are the game: hard banks bleed
// speed, slow flight stalls, and every decision is paid for in fuel.

import { ICE_FIELDS, RESCUE_MISSIONS, STORM_TIERS, UPGRADES } from "./arctic-catalog.js";

export function upgradeBonus(owned, effect) {
  let total = 0;
  for (const id of owned) {
    const u = UPGRADES[id];
    if (u && u.effect === effect) total += u.bonus;
  }
  return total;
}

export function newSortie(missionIndex, ownedUpgrades, modeId) {
  const mission = RESCUE_MISSIONS[missionIndex % RESCUE_MISSIONS.length];
  const field = ICE_FIELDS.find((f) => f.name === mission.field) || ICE_FIELDS[0];
  const tank = 100 * (1 + upgradeBonus(ownedUpgrades, "tank"));
  return {
    modeId,
    mission,
    field,
    storm: STORM_TIERS[mission.stormTier],
    altitude: 850,          // feet above the ice
    speed: 118,             // knots
    heading: field.heading, // degrees
    bank: 0,                // degrees, + right
    pitch: 0,               // degrees, + nose up
    throttle: 0.62,
    fuel: tank,
    fuelMax: tank,
    damage: 0,              // percent of airframe
    flaresLeft: mission.flares + 4,
    crewAboard: 0,
    distanceToShip: 2600,   // metres, closes as you fly the heading
    distanceToRunway: 3400, // metres to the flare threshold
    phase: "search",        // search -> pickup -> approach -> landed/crashed
    stallWarning: false,
    message: mission.goal,
    score: 0,
    elapsed: 0,
    droppedFlares: [],
    windDrift: 0,
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// One physics step. `input` is {bank, pitch, throttle} in -1..1 / -1..1 /
// -1..1 from keyboard or mouse; dt is seconds. Returns event strings the
// shell turns into banners ("pickup", "touchdown", "crash", "stall").
export function stepFlight(s, input, dt, ownedUpgrades) {
  const events = [];
  if (s.phase === "landed" || s.phase === "crashed") return events;
  s.elapsed += dt;

  const thrust = 1 + upgradeBonus(ownedUpgrades, "thrust");
  const wing = 1 + upgradeBonus(ownedUpgrades, "wing");
  const gust = Math.sin(s.elapsed * 0.9) * s.storm.gust * 6;

  s.bank = clamp(s.bank + input.bank * 68 * dt, -52, 52);
  if (input.bank === 0) s.bank *= Math.pow(0.35, dt); // wings level themselves
  s.pitch = clamp(s.pitch + input.pitch * 30 * dt, -22, 20);
  if (input.pitch === 0) s.pitch *= Math.pow(0.5, dt);
  s.throttle = clamp(s.throttle + input.throttle * 0.55 * dt, 0, 1);

  // Turn rate comes from bank; heading wraps like a real compass card.
  s.heading = (s.heading + Math.sin(s.bank * Math.PI / 180) * 26 * dt + 360) % 360;
  s.windDrift = gust + s.field.wind * 0.22;

  // Energy: throttle adds, climb and hard banks take away.
  const stallSpeed = 64 / wing;
  s.speed += ((s.throttle * 150 * thrust) - s.speed) * 0.35 * dt;
  s.speed -= Math.max(0, s.pitch) * 0.55 * dt;
  s.speed -= Math.abs(s.bank) * 0.16 * dt;
  s.speed = clamp(s.speed, 28, 196);

  s.stallWarning = s.speed < stallSpeed + 12;
  if (s.speed < stallSpeed) {
    s.pitch = clamp(s.pitch - 26 * dt, -24, 20); // the nose drops, unasked
    events.push("stall");
  }

  const climb = Math.sin(s.pitch * Math.PI / 180) * s.speed * 7.5;
  s.altitude += climb * dt - (s.stallWarning ? 46 * dt : 0);
  s.fuel = Math.max(0, s.fuel - (0.32 + s.throttle * 0.85) * dt);
  if (s.fuel <= 0) { s.throttle = 0; s.message = "TANKS DRY — GLIDE FOR THE FLARES"; }

  // World closes in as you fly: ship first, then the runway beyond it.
  const closing = s.speed * 0.514 * dt;
  if (s.phase === "search" || s.phase === "pickup") s.distanceToShip -= closing;
  if (s.phase === "approach") s.distanceToRunway -= closing;

  if (s.phase === "search" && s.distanceToShip < 420) {
    s.phase = "pickup";
    s.message = "CREW IN THE BEAM — LOW AND SLOW TO PICK UP";
  }
  if (s.phase === "pickup" && s.distanceToShip <= 0) {
    if (s.altitude < 260 && s.speed < 104) {
      s.crewAboard = s.mission.crew;
      s.phase = "approach";
      s.message = "CREW ABOARD — LINE UP ON THE FLARE RUNWAY";
      events.push("pickup");
    } else {
      s.distanceToShip = 1500; // overshot: come around again, fuel permitting
      s.message = "TOO HIGH OR TOO FAST — GO AROUND";
    }
  }
  if (s.phase === "approach" && s.distanceToRunway <= 0) {
    const ski = 1 + upgradeBonus(ownedUpgrades, "ski");
    const sink = -climb;
    const hard = clamp((sink - 320) / 9, 0, 60) / ski
      + clamp((s.speed - 96) * 0.5, 0, 40) / ski;
    s.damage = clamp(s.damage + hard, 0, 100);
    if (s.altitude > 300 || s.damage >= 100) {
      s.phase = "crashed";
      s.message = s.damage >= 100 ? "AIRFRAME GONE ON THE ICE" : "FLEW PAST THE THRESHOLD";
      events.push("crash");
    } else {
      s.phase = "landed";
      s.score += Math.round(s.mission.reward * s.storm.scoreBonus);
      s.message = "CREW SAVED";
      events.push("touchdown");
    }
    s.altitude = Math.max(0, Math.min(s.altitude, 40));
  }
  if (s.altitude <= 0 && s.phase !== "approach") {
    s.altitude = 0;
    s.phase = "crashed";
    s.message = "INTO THE PRESSURE RIDGE";
    events.push("crash");
  }
  return events;
}

export function dropFlare(s) {
  if (s.flaresLeft <= 0) { s.message = "FLARE RACK EMPTY"; return false; }
  s.flaresLeft -= 1;
  s.droppedFlares.push({ at: s.elapsed, x: s.distanceToShip, y: s.altitude });
  s.score += 140;
  return true;
}
