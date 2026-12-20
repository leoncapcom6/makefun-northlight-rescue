// rescue-game.js — the shell: campaign state, the frame loop, view
// switching (chase / cockpit / map / landing), and the fixed screenshot
// poses (?shot=cover|cockpit|map|landing) the entry's images are taken
// from. All flying rules live in flight-physics.js; all drawing in the
// render modules.

import { GAME_MODES, UPGRADES } from "./arctic-catalog.js";
import { newSortie, stepFlight, dropFlare } from "./flight-physics.js";
import { createInput, readFlightInput } from "./input-controls.js";
import { renderChaseView } from "./arctic-render.js";
import {
  renderCockpitView, renderMapView, renderLandingView,
} from "./cockpit-and-screens.js";

const canvas = document.getElementById("sky-canvas");
const ctx = canvas.getContext("2d");

const campaign = {
  missionIndex: 0,
  rescuesDone: 0,
  totalScore: 0,
  ownedUpgrades: [],
  modeId: GAME_MODES[0].id,
};

let sortie = newSortie(0, campaign.ownedUpgrades, campaign.modeId);
let view = "chase"; // chase | cockpit | map | landing
let searchlightOn = true;
let landingBonus = 0;
let scroll = 0;
let startTime = performance.now();

function opts() {
  return {
    scroll,
    searchlightOn,
    rescuesDone: campaign.rescuesDone,
    totalScore: campaign.totalScore + sortie.score,
    ownedUpgrades: campaign.ownedUpgrades,
    landingBonus,
  };
}

function startSortie() {
  sortie = newSortie(campaign.missionIndex, campaign.ownedUpgrades, campaign.modeId);
  view = "chase";
  searchlightOn = true;
}

function handleCommand(command) {
  if (command === "flare") dropFlare(sortie);
  if (command === "searchlight") searchlightOn = !searchlightOn;
  if (command === "cockpit") view = view === "cockpit" ? "chase" : "cockpit";
  if (command === "map") view = view === "map" ? "chase" : "map";
  if (command === "restart") startSortie();
  if (command.startsWith("mode-")) {
    campaign.modeId = GAME_MODES[Number(command.slice(5))].id;
    startSortie();
  }
  if (command === "next-field") {
    campaign.missionIndex = (campaign.missionIndex + 1) % 48;
    startSortie();
  }
  if (command === "buy-upgrade" && view === "map") {
    const next = UPGRADES.find((u) => !campaign.ownedUpgrades.includes(u.id));
    if (next && campaign.totalScore >= next.cost) {
      campaign.totalScore -= next.cost;
      campaign.ownedUpgrades.push(next.id);
    }
  }
}

const input = createInput(canvas, handleCommand);

function draw(t) {
  if (view === "cockpit") renderCockpitView(ctx, sortie, t, opts());
  else if (view === "map") renderMapView(ctx, sortie, t, opts());
  else if (view === "landing") renderLandingView(ctx, sortie, t, opts());
  else renderChaseView(ctx, sortie, t, opts());
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = (now - startTime) / 1000;
  if (view === "chase" || view === "cockpit") {
    const events = stepFlight(sortie, readFlightInput(input), dt, campaign.ownedUpgrades);
    scroll += sortie.speed * dt * 2.2;
    for (const e of events) {
      if (e === "touchdown") {
        landingBonus = sortie.score;
        campaign.totalScore += sortie.score;
        campaign.rescuesDone = Math.min(48, campaign.rescuesDone + 1);
        campaign.missionIndex = (campaign.missionIndex + 1) % 48;
        view = "landing";
      }
      if (e === "crash") view = "landing";
    }
  }
  draw(t);
  requestAnimationFrame(frame);
}

// Fixed late-game poses for the entry screenshots: rescue 37 of 48, a
// six-digit score, fuel low, the aircraft banked hard over the ship with
// the flare runway bracketed ahead. Deterministic time, no animation.
function applyShotPose(shot) {
  campaign.missionIndex = 36;
  campaign.rescuesDone = 37;
  campaign.totalScore = 412850;
  campaign.ownedUpgrades = [0, 4, 8, 12, 16, 20, 1, 5];
  sortie = newSortie(36, campaign.ownedUpgrades, campaign.modeId);
  sortie.altitude = 640;
  sortie.speed = 96;
  sortie.heading = 318;
  sortie.bank = -31;
  sortie.pitch = -6;
  sortie.throttle = 0.58;
  sortie.fuel = sortie.fuelMax * 0.24;
  sortie.flaresLeft = 2;
  sortie.distanceToShip = 380;
  sortie.distanceToRunway = 1200;
  sortie.phase = "pickup";
  sortie.message = "RESCUE THE CREW";
  sortie.damage = 18;
  scroll = 640;
  searchlightOn = true;
  if (shot === "cockpit") {
    view = "cockpit";
    sortie.altitude = 480; sortie.speed = 88; sortie.crewAboard = 4;
  } else if (shot === "map") {
    view = "map";
  } else if (shot === "landing") {
    view = "landing";
    sortie.altitude = 24; sortie.speed = 74; sortie.bank = -7;
    sortie.damage = 34; sortie.crewAboard = 5;
    sortie.fuel = sortie.fuelMax * 0.17;
    landingBonus = 12450;
  } else {
    view = "chase";
  }
  draw(7.35);
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  applyShotPose(shot);
} else {
  requestAnimationFrame(frame);
}
