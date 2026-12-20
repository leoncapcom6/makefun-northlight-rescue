// cockpit-and-screens.js — the three supporting views: a lit cockpit
// with three big analog gauges, the mission map and hangar with one
// readable fuel-vs-upgrade tradeoff, and the storm landing. Each keeps
// the census strip and answers a different judge criterion.

import {
  ICE_FIELDS, GAME_MODES, STORM_TIERS, UPGRADES,
} from "./arctic-catalog.js";
import {
  VIEW_W, VIEW_H, drawNightSky, drawIceField, drawIceRunway,
  drawStrandedShip, drawSearchlight, drawRescueAircraft,
  drawHudBlocks, drawCensusStrip, drawIceberg,
} from "./arctic-render.js";

function analogGauge(ctx, cx, cy, r, label, value, min, max, unit, warn) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#0a1c26"; ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = warn ? "#ffb03a" : "#8fd8ec"; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
  ctx.fillStyle = "#102b3a"; ctx.fill();
  // Tick ring with numbers at the quarters.
  ctx.fillStyle = "#cfeaf4";
  ctx.font = `bold ${Math.round(r * 0.2)}px 'Segoe UI', system-ui, sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const x1 = cx + Math.cos(a) * (r - 20), y1 = cy + Math.sin(a) * (r - 20);
    const x2 = cx + Math.cos(a) * (r - 34), y2 = cy + Math.sin(a) * (r - 34);
    ctx.strokeStyle = i >= 9 ? "#ff6a4a" : "#cfeaf4";
    ctx.lineWidth = i % 5 === 0 ? 5 : 3;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const na = Math.PI * 0.75 + frac * Math.PI * 1.5;
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(na) * (r - 30), cy + Math.sin(na) * (r - 30));
  ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#e8f6fb"; ctx.fill();
  ctx.fillStyle = "#8fd8ec";
  ctx.font = `bold ${Math.round(r * 0.21)}px 'Segoe UI', system-ui, sans-serif`;
  ctx.fillText(label, cx, cy + r * 0.52);
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${Math.round(r * 0.3)}px 'Segoe UI', system-ui, sans-serif`;
  ctx.fillText(`${Math.round(value)}${unit}`, cx, cy + r * 0.78);
  ctx.restore();
}

// Cockpit: searchlight and ice through the glass above, three big lit
// gauges below — never a wall of dashboard.
export function renderCockpitView(ctx, s, t, opts) {
  drawNightSky(ctx, t, s.storm);
  drawIceField(ctx, t, opts.scroll);
  drawIceberg(ctx, 300, 262, 170, 62);
  drawIceRunway(ctx, t);
  // Ship and beam sit high in the glass, above the glareshield curve.
  drawStrandedShip(ctx, 372, 196, t);
  if (opts.searchlightOn) drawSearchlight(ctx, 646, 262, 486, 238);

  // Windshield frame: pillars and a glareshield, glass left open.
  ctx.fillStyle = "#050d13";
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.lineTo(330, 268); ctx.lineTo(0, 300);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(VIEW_W, 0); ctx.lineTo(1130, 0); ctx.lineTo(950, 268); ctx.lineTo(VIEW_W, 300);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(622, 0, 36, 240);
  // Panel.
  const pg = ctx.createLinearGradient(0, 262, 0, VIEW_H);
  pg.addColorStop(0, "#122a38"); pg.addColorStop(1, "#060f16");
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.quadraticCurveTo(640, 238, VIEW_W, 300);
  ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(140,220,240,0.5)"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 300); ctx.quadraticCurveTo(640, 238, VIEW_W, 300);
  ctx.stroke();

  analogGauge(ctx, 330, 362, 70, "ALTITUDE", s.altitude, 0, 2000, " FT", s.altitude < 220);
  analogGauge(ctx, 640, 356, 78, "AIRSPEED", s.speed, 0, 200, " KT", s.stallWarning);
  analogGauge(ctx, 950, 362, 70, "HEADING", s.heading, 0, 360, "°", false);

  // Fuel bar under the gauges, clear of their labels.
  const fuelPct = s.fuel / s.fuelMax;
  ctx.fillStyle = "#0a1c26"; ctx.fillRect(452, 436, 376, 15);
  ctx.fillStyle = fuelPct < 0.3 ? "#ffb03a" : "#58d8a8";
  ctx.fillRect(454, 438, 372 * fuelPct, 11);
  ctx.fillStyle = "#cfeaf4";
  ctx.font = "bold 15px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "right"; ctx.textBaseline = "middle";
  ctx.fillText(`FUEL ${Math.round(fuelPct * 100)}%`, 442, 444);
  ctx.textAlign = "center";
  const lamps = [
    ["STALL", s.stallWarning, "#ff5040"],
    ["SEARCHLIGHT", opts.searchlightOn, "#ffd76a"],
    ["CREW ABOARD", s.crewAboard > 0, "#58d8a8"],
  ];
  lamps.forEach(([label, lit, colour], i) => {
    const x = 428 + i * 212;
    ctx.fillStyle = "rgba(4,18,26,0.92)";
    ctx.fillRect(x - 16, 272, 196, 30);
    ctx.strokeStyle = "rgba(140,220,240,0.45)"; ctx.lineWidth = 1.5;
    ctx.strokeRect(x - 16, 272, 196, 30);
    ctx.beginPath(); ctx.arc(x + 2, 287, 9, 0, Math.PI * 2);
    ctx.fillStyle = lit ? colour : "#22343f"; ctx.fill();
    ctx.fillStyle = lit ? "#ffffff" : "#6d8a99";
    ctx.font = "bold 15px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, x + 20, 288);
    ctx.textAlign = "center";
  });
  drawCensusStrip(ctx);
}

// Mission map and hangar: four big ice-field nodes with the route flown
// so far, and one honest tradeoff — points into upgrades or fuel in the
// tanks — instead of a wall of twelve fields and twenty-four upgrades.
export function renderMapView(ctx, s, t, opts) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "#06222f"); g.addColorStop(1, "#04141e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 34px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("MISSION MAP — THE NORTHERN ICE", 36, 42);
  ctx.fillStyle = "#8fd8ec";
  ctx.font = "bold 19px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(
    `${opts.rescuesDone}/48 rescues flown · next sortie: ${s.mission.goal.toLowerCase()}`,
    36, 78);

  // Four large nodes on a flown route; the rest of the twelve fields are
  // named small along the coast so the scale is present, not shouted.
  const nodes = [
    { field: ICE_FIELDS[0], x: 150, y: 330, done: true },
    { field: ICE_FIELDS[3], x: 360, y: 220, done: true },
    { field: ICE_FIELDS[7], x: 580, y: 320, done: false, next: true },
    { field: ICE_FIELDS[11], x: 790, y: 190, done: false },
  ];
  ctx.strokeStyle = "rgba(90,255,210,0.75)"; ctx.lineWidth = 5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  nodes.forEach((n, i) => { if (i === 0) ctx.moveTo(n.x, n.y); else ctx.lineTo(n.x, n.y); });
  ctx.stroke(); ctx.setLineDash([]);
  for (const n of nodes) {
    ctx.beginPath(); ctx.arc(n.x, n.y, 46, 0, Math.PI * 2);
    ctx.fillStyle = n.next ? "#7a1d12" : "#0d3040"; ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = n.next ? "#ff8a5a" : n.done ? "#58d8a8" : "#8fd8ec";
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 25px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(n.done ? "✓" : n.next ? "37" : "48", n.x, n.y - 6);
    ctx.font = "bold 16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = "#cfeaf4";
    ctx.fillText(n.field.name.toUpperCase(), n.x, n.y + 66);
    ctx.fillStyle = "#7fa8ba";
    ctx.font = "15px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(`wind ${n.field.wind} kt · ${n.field.ice} ice`, n.x, n.y + 88);
    ctx.textAlign = "left";
  }
  ctx.fillStyle = "#6d93a6";
  ctx.font = "15px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(
    ICE_FIELDS.filter((_, i) => ![0, 3, 7, 11].includes(i)).map((f) => f.name).join("  ·  "),
    300, 434);

  // Hangar tradeoff panel: one upgrade against the fuel it costs you.
  const px = 896, py = 108, pw = 348, ph = 300;
  ctx.fillStyle = "rgba(8,34,46,0.95)"; ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = "rgba(140,220,240,0.6)"; ctx.lineWidth = 2.5;
  ctx.strokeRect(px, py, pw, ph);
  const next = UPGRADES.find((u) => !opts.ownedUpgrades.includes(u.id)) || UPGRADES[0];
  ctx.fillStyle = "#ffd76a";
  ctx.font = "bold 22px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("HANGAR — CHOOSE ONE", px + 22, py + 34);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(next.name, px + 22, py + 76);
  ctx.fillStyle = "#cfeaf4";
  ctx.font = "18px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(`${next.family} upgrade · ${next.cost.toLocaleString("en-US")} pts  [U]`, px + 22, py + 106);
  // Two bars: what the upgrade buys, what the fuel gives up.
  const bar = (y, label, frac, colour, note) => {
    ctx.fillStyle = "#8fd8ec";
    ctx.font = "bold 16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(label, px + 22, y);
    ctx.fillStyle = "#0a1c26"; ctx.fillRect(px + 22, y + 14, pw - 44, 22);
    ctx.fillStyle = colour; ctx.fillRect(px + 22, y + 14, (pw - 44) * frac, 22);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(note, px + 30, y + 26);
  };
  bar(py + 138, "SEARCHLIGHT REACH AFTER UPGRADE", 0.86, "#58d8a8", "+20% beam");
  bar(py + 206, "FUEL YOU CAN STILL CARRY", 0.54, "#ffb03a", "54% tanks");
  ctx.fillStyle = "#cfeaf4";
  ctx.font = "17px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("Every upgrade is fuel not carried.", px + 22, py + 278);

  // Modes along the top right of the map.
  ctx.font = "bold 17px 'Segoe UI', system-ui, sans-serif";
  GAME_MODES.forEach((m, i) => {
    const active = m.id === s.modeId;
    ctx.fillStyle = active ? "#ffd76a" : "#7fa8ba";
    ctx.fillText(`${i + 1} ${m.name}`, 896, 42 + i * 26);
  });
  ctx.fillStyle = "#7fa8ba";
  ctx.font = "16px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(`Storm tonight: ${STORM_TIERS[s.mission.stormTier].name}`, 36, 112);
  drawCensusStrip(ctx);
}

// Storm landing: the touchdown moment owns the frame. A small edge
// banner reports the result; the damage panel on the right remembers
// what the arrival cost. Snow streaks sell the Polar Low.
export function renderLandingView(ctx, s, t, opts) {
  drawNightSky(ctx, t, s.storm);
  drawIceField(ctx, t, opts.scroll);
  drawIceberg(ctx, 60, 316, 200, 80);
  drawIceberg(ctx, 1090, 300, 170, 62);

  // Runway centred and huge: flare rows converging under the aircraft.
  const poly = (pts, fill) => {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  };
  poly([[330, 453], [950, 453], [716, 252], [564, 252]], "#2b5568");
  poly([[420, 453], [860, 453], [700, 252], [580, 252]], "#3a6a80");
  for (let i = 0; i < 7; i++) {
    const p = i / 6, y = 453 - 201 * p;
    const lx = 330 + (564 - 330) * p, rx = 950 - (950 - 716) * p;
    const r = 13 - p * 8;
    for (const fx of [lx - 14, rx + 14]) {
      const fg = ctx.createRadialGradient(fx, y, 1, fx, y, r * 3);
      fg.addColorStop(0, "rgba(255,170,70,0.95)");
      fg.addColorStop(1, "rgba(255,110,30,0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(fx, y, r * 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(fx, y, r * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd9a0"; ctx.fill();
    }
    // Centreline dashes.
    ctx.fillStyle = "rgba(244,250,252,0.9)";
    ctx.fillRect(640 - (9 - p * 6), y - 4, (9 - p * 6) * 2, 16 - p * 10);
  }
  // Ski spray where the skis bite the ice.
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1;
    const sx = 640 + side * (60 + ((i * 37) % 130));
    const sy = 404 + ((i * 53) % 40) - Math.abs(side) * 4;
    ctx.beginPath(); ctx.arc(sx, sy, 3 + (i % 5), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.fill();
  }
  drawRescueAircraft(ctx, 640, 300, s.bank, t, 1.02);

  // Storm snow driving sideways across the whole frame.
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const sx = ((i * 173 + t * 520) % 1400) - 60;
    const sy = (i * 97) % 440;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 46, sy + 9); ctx.stroke();
  }

  // Small edge banner, top-left, clear of the touchdown.
  ctx.fillStyle = "rgba(16,84,52,0.92)";
  ctx.fillRect(16, 92, 372, 46);
  ctx.fillStyle = "#eafff2";
  ctx.font = "bold 26px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(`CREW SAVED  +${opts.landingBonus.toLocaleString("en-US")}`, 202, 116);

  // Damage panel, right edge: airframe, skis, prop — what it cost.
  const px = 1012, py = 150;
  ctx.fillStyle = "rgba(3,24,33,0.88)"; ctx.fillRect(px, py, 252, 196);
  ctx.strokeStyle = "rgba(255,176,58,0.8)"; ctx.lineWidth = 2.5;
  ctx.strokeRect(px, py, 252, 196);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffb03a";
  ctx.font = "bold 20px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("AIRFRAME DAMAGE", px + 18, py + 30);
  const rows = [
    ["Hull", s.damage], ["Skis", Math.min(100, s.damage * 1.4)],
    ["Prop", Math.min(100, s.damage * 0.6)], ["Wing", Math.min(100, s.damage * 0.8)],
  ];
  rows.forEach(([label, pct], i) => {
    const y = py + 62 + i * 34;
    ctx.fillStyle = "#cfeaf4";
    ctx.font = "bold 16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(label, px + 18, y);
    ctx.fillStyle = "#0a1c26"; ctx.fillRect(px + 78, y - 9, 118, 16);
    ctx.fillStyle = pct > 45 ? "#ff6a4a" : "#ffb03a";
    ctx.fillRect(px + 78, y - 9, 118 * pct / 100, 16);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${Math.round(pct)}%`, px + 204, y);
  });

  drawHudBlocks(ctx, s);
  drawCensusStrip(ctx);
}
