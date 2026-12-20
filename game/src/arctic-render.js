// arctic-render.js — the chase view: aurora night, cracked sea ice, the
// stranded ship, the flare runway, and one near-black rescue aircraft
// rim-lit against the brightest ice so it wins the first glance. The
// searchlight cone is deliberately narrow and dimmer than the aircraft;
// the bold in-world approach brackets carry the "aim here" guidance.

import { CENSUS_LINE } from "./arctic-catalog.js";

export const VIEW_W = 1280;
export const VIEW_H = 480;
const CENSUS_H = 27;

// Deterministic scatter so every frame (and every screenshot) agrees.
function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawNightSky(ctx, t, storm) {
  const g = ctx.createLinearGradient(0, 0, 0, 300);
  g.addColorStop(0, "#03141f");
  g.addColorStop(0.55, "#07303f");
  g.addColorStop(1, "#0d4a55");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Stars, thinning as the storm tier rises.
  const starCount = Math.round(150 * storm.visibility);
  ctx.fillStyle = "rgba(220,245,255,0.85)";
  for (let i = 0; i < starCount; i++) {
    const x = hash(i * 3 + 1) * VIEW_W;
    const y = hash(i * 7 + 2) * 210;
    const r = hash(i * 13) > 0.92 ? 1.9 : 1.1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // Aurora ribbons: two translucent green curtains with a violet hem.
  for (let band = 0; band < 2; band++) {
    ctx.beginPath();
    const baseY = 34 + band * 44;
    for (let x = -40; x <= VIEW_W + 40; x += 40) {
      const y = baseY + Math.sin(x * 0.006 + t * 0.25 + band * 2.1) * 22
        + Math.sin(x * 0.017 - t * 0.4) * 8;
      if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let x = VIEW_W + 40; x >= -40; x -= 40) {
      const y = baseY + 58 + band * 26
        + Math.sin(x * 0.006 + t * 0.25 + band * 2.1) * 22;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    const ag = ctx.createLinearGradient(0, baseY - 20, 0, baseY + 110);
    ag.addColorStop(0, "rgba(90,255,190,0.34)");
    ag.addColorStop(0.7, "rgba(60,220,170,0.13)");
    ag.addColorStop(1, "rgba(150,110,255,0.10)");
    ctx.fillStyle = ag;
    ctx.fill();
    // Curtain streaks hanging from the ribbon so it reads as aurora,
    // not as green hills.
    ctx.strokeStyle = "rgba(120,255,205,0.20)";
    ctx.lineWidth = 5;
    for (let x = 30; x < VIEW_W; x += 46) {
      const top = baseY + Math.sin(x * 0.006 + t * 0.25 + band * 2.1) * 22;
      ctx.beginPath();
      ctx.moveTo(x, top + 6);
      ctx.lineTo(x - 14, top + 52 + band * 18 + hash(x + band) * 26);
      ctx.stroke();
    }
  }

  // Moon, high right, clear of the heading block.
  ctx.beginPath(); ctx.arc(862, 58, 25, 0, Math.PI * 2);
  ctx.fillStyle = "#eaf6ff"; ctx.fill();
  ctx.beginPath(); ctx.arc(852, 50, 21, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(7,48,63,0.55)"; ctx.fill();
}

// Sea ice: a tilted horizon (the camera banks with the aircraft), pale
// floes, dark pressure cracks and blue melt leads. Brightest under the
// aircraft so the black silhouette separates from it.
export function drawIceField(ctx, t, scroll) {
  const horizonL = 282, horizonR = 214;
  const g = ctx.createLinearGradient(0, 200, 0, VIEW_H);
  g.addColorStop(0, "#9fc9d8");
  g.addColorStop(0.35, "#cfe7ee");
  g.addColorStop(1, "#eef7f9");
  poly(ctx, [[0, horizonL], [VIEW_W, horizonR], [VIEW_W, VIEW_H], [0, VIEW_H]], g);

  // Floe plates: big pale polygons with teal shadow edges.
  for (let i = 0; i < 26; i++) {
    const fx = ((hash(i * 17 + 5) * 1500 - scroll * (0.4 + hash(i) * 0.6)) % 1500 + 1500) % 1500 - 110;
    const fy = 258 + hash(i * 23 + 9) * 200;
    const w = 90 + hash(i * 31) * 190;
    const h = 16 + hash(i * 37) * 34;
    poly(ctx, [[fx, fy], [fx + w, fy - h * 0.4], [fx + w * 0.82, fy + h], [fx + w * 0.15, fy + h * 0.8]],
      i % 3 ? "rgba(255,255,255,0.5)" : "rgba(168,205,220,0.55)");
  }
  // Cracks: dark jagged leads running away from the viewer.
  ctx.strokeStyle = "rgba(10,58,78,0.42)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    let x = 60 + hash(i * 41 + 3) * 1160;
    let y = 252 + hash(i * 43) * 40;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let seg = 0; seg < 5; seg++) {
      x += (hash(i * 47 + seg) - 0.42) * 130;
      y += 30 + hash(i * 53 + seg) * 26;
      ctx.lineTo(x, Math.min(y, 452));
    }
    ctx.stroke();
  }
  // Wind-blown snow streaks near the surface.
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const sx = ((hash(i * 59) * 1400 - t * (60 + hash(i) * 90)) % 1400 + 1400) % 1400 - 60;
    const sy = 300 + hash(i * 61) * 150;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 34 + hash(i * 67) * 40, sy - 3); ctx.stroke();
  }
}

export function drawIceberg(ctx, x, y, w, h) {
  poly(ctx, [[x, y], [x + w * 0.32, y - h], [x + w * 0.58, y - h * 0.72], [x + w, y]], "#dff2f7");
  poly(ctx, [[x + w * 0.32, y - h], [x + w * 0.58, y - h * 0.72], [x + w * 0.52, y], [x + w * 0.3, y]], "#a9cede");
  poly(ctx, [[x, y], [x + w * 0.3, y], [x + w * 0.2, y + 8], [x - 8, y + 8]], "rgba(70,130,155,0.5)");
}

export function drawPolarStation(ctx, x, y) {
  // Lit hut, mast with a red beacon, fuel drums: a place, not a prop.
  ctx.fillStyle = "#20343f"; ctx.fillRect(x, y - 34, 86, 34);
  poly(ctx, [[x - 6, y - 34], [x + 43, y - 56], [x + 92, y - 34]], "#e8f4f8");
  ctx.fillStyle = "#ffd76a";
  ctx.fillRect(x + 12, y - 24, 14, 12); ctx.fillRect(x + 40, y - 24, 14, 12);
  ctx.fillRect(x + 66, y - 24, 10, 18);
  ctx.strokeStyle = "#12242e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 104, y); ctx.lineTo(x + 104, y - 92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 88, y - 70); ctx.lineTo(x + 120, y - 70); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 104, y - 96, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#ff5040"; ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? "#c8402e" : "#2e6f8e";
    ctx.fillRect(x - 34 + i * 15, y - 16, 12, 16);
  }
}

// The stranded ship: red hull locked in cracked ice, crew figures waving
// under a distress flare. Big enough to read as the rescue target.
export function drawStrandedShip(ctx, x, y, t) {
  // Broken ice ring around the hull.
  ctx.strokeStyle = "rgba(10,58,78,0.8)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x + 110, y + 34, 168, 26, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 110, y + 34, 128, 18, 0, 0, Math.PI * 2); ctx.stroke();
  // Hull with a raked bow, listing slightly to starboard.
  poly(ctx, [[x, y], [x + 196, y - 6], [x + 238, y + 16], [x + 214, y + 38], [x + 26, y + 40], [x - 8, y + 18]], "#b33124");
  poly(ctx, [[x, y], [x + 196, y - 6], [x + 204, y + 4], [x + 8, y + 10]], "#d8482f");
  ctx.fillStyle = "#f2ede2"; ctx.fillRect(x + 52, y - 40, 92, 36);
  ctx.fillStyle = "#20343f"; ctx.fillRect(x + 52, y - 40, 92, 8);
  ctx.fillStyle = "#ffd76a";
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 60 + i * 17, y - 26, 10, 10);
  // Funnel and mast.
  ctx.fillStyle = "#26333c"; ctx.fillRect(x + 158, y - 52, 20, 46);
  ctx.fillStyle = "#d8482f"; ctx.fillRect(x + 158, y - 52, 20, 9);
  ctx.strokeStyle = "#16242e"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 36, y - 4); ctx.lineTo(x + 36, y - 86); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 36, y - 86); ctx.lineTo(x + 196, y - 10); ctx.stroke();
  // Distress flare arcing from the deck, pulsing.
  const fx = x + 196, fy = y - 64 - Math.sin(t * 2.2) * 6;
  const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 34);
  fg.addColorStop(0, "rgba(255,120,60,0.95)");
  fg.addColorStop(1, "rgba(255,80,40,0)");
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.arc(fx, fy, 34, 0, Math.PI * 2); ctx.fill();
  // Crew figures on the ice beside the hull, arms up.
  for (let i = 0; i < 4; i++) {
    const cx = x + 30 + i * 34, cy = y + 52;
    ctx.strokeStyle = "#14232d"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx - 9, cy - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 9, cy - 30); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - 26, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#e8b34b"; ctx.fill();
  }
}

// Ice runway in perspective: dark strip, white threshold bars, two rows
// of orange flares converging to the far end.
export function drawIceRunway(ctx, t) {
  const nearL = [918, 392], nearR = [1108, 392], farR = [1168, 238], farL = [1122, 238];
  poly(ctx, [nearL, nearR, farR, farL], "#274b5c");
  poly(ctx, [[946, 392], [1080, 392], [1158, 238], [1132, 238]], "#356276");
  // Threshold piano keys.
  ctx.fillStyle = "#f4fafc";
  for (let i = 0; i < 5; i++) {
    const x = 940 + i * 34;
    poly(ctx, [[x, 392], [x + 18, 392], [x + 26, 362], [x + 12, 362]], "#f4fafc");
  }
  // Centreline dashes shrinking with distance.
  for (let i = 0; i < 6; i++) {
    const p = i / 6, q = p + 0.07;
    const cx1 = 1013 + (1145 - 1013) * p, cy1 = 392 - 154 * p;
    const cx2 = 1013 + (1145 - 1013) * q, cy2 = 392 - 154 * q;
    ctx.strokeStyle = "rgba(244,250,252,0.9)";
    ctx.lineWidth = 7 - i;
    ctx.beginPath(); ctx.moveTo(cx1, cy1); ctx.lineTo(cx2, cy2); ctx.stroke();
  }
  // Flare rows.
  for (let i = 0; i < 7; i++) {
    const p = i / 6;
    const lx = 918 + (1122 - 918) * p, rx = 1108 + (1168 - 1108) * p;
    const y = 392 - 154 * p, r = 9 - p * 5.5;
    for (const fx of [lx - 8, rx + 8]) {
      const flicker = 0.85 + Math.sin(t * 9 + i * 2.4 + fx) * 0.15;
      const fg = ctx.createRadialGradient(fx, y, 1, fx, y, r * 3.2);
      fg.addColorStop(0, `rgba(255,170,70,${0.95 * flicker})`);
      fg.addColorStop(1, "rgba(255,110,30,0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(fx, y, r * 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(fx, y, r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd9a0"; ctx.fill();
    }
  }
}

// Narrow searchlight cone from the aircraft belly to the ship, with a
// bright pool where it lands. Dimmer and tighter than the aircraft so
// the silhouette stays the hero (SandBase critique, folded in).
export function drawSearchlight(ctx, fromX, fromY, toX, toY) {
  const dx = toX - fromX, dy = toY - fromY;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len, py = dx / len;
  const half = 46; // pool half-width at the ice
  const g = ctx.createLinearGradient(fromX, fromY, toX, toY);
  g.addColorStop(0, "rgba(255,246,200,0.62)");
  g.addColorStop(1, "rgba(255,240,190,0.24)");
  poly(ctx, [
    [fromX + px * 7, fromY + py * 7],
    [toX + px * half, toY + py * half * 0.32],
    [toX - px * half, toY - py * half * 0.32],
    [fromX - px * 7, fromY - py * 7],
  ], g);
  // Warm edge lines so the cone survives against pale ice at thumbnail
  // size, while the fill stays dimmer than the aircraft silhouette.
  ctx.strokeStyle = "rgba(255,186,84,0.9)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(fromX + px * 7, fromY + py * 7);
  ctx.lineTo(toX + px * half, toY + py * half * 0.32);
  ctx.moveTo(fromX - px * 7, fromY - py * 7);
  ctx.lineTo(toX - px * half, toY - py * half * 0.32);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(fromX, fromY, 8, 0, Math.PI * 2);
  ctx.fillStyle = "#fff3c4"; ctx.fill();
  const pool = ctx.createRadialGradient(toX, toY, 4, toX, toY, 92);
  pool.addColorStop(0, "rgba(255,250,215,0.75)");
  pool.addColorStop(1, "rgba(255,244,200,0)");
  ctx.save();
  ctx.translate(toX, toY); ctx.scale(1, 0.34); ctx.translate(-toX, -toY);
  ctx.fillStyle = pool;
  ctx.beginPath(); ctx.arc(toX, toY, 92, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The rescue aircraft, rear-quarter chase view, banked hard. Near-black
// silhouette, pale rim light on the upper edges, red rescue stripe, lit
// cabin windows, prop blur, skis. Wingspan is the biggest shape on screen.
export function drawRescueAircraft(ctx, cx, cy, bankDeg, t, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(bankDeg * Math.PI / 180);
  ctx.scale(scale, scale);
  const ink = "#050a10";
  const rim = "#cfeeff";

  const silhouette = (dx, dy, fill) => {
    ctx.save(); ctx.translate(dx, dy); ctx.fillStyle = fill;
    // Main wing: long, tapered, slight gull bend.
    ctx.beginPath();
    ctx.moveTo(-338, 6); ctx.lineTo(-120, -22); ctx.lineTo(120, -22);
    ctx.lineTo(338, 6); ctx.lineTo(330, 30); ctx.lineTo(110, 16);
    ctx.lineTo(-110, 16); ctx.lineTo(-330, 30);
    ctx.closePath(); ctx.fill();
    // Fuselage: nose away (up), tail toward the viewer (down, wider).
    ctx.beginPath();
    ctx.moveTo(0, -138);
    ctx.quadraticCurveTo(34, -96, 40, -30);
    ctx.quadraticCurveTo(46, 44, 34, 104);
    ctx.quadraticCurveTo(18, 132, 0, 132);
    ctx.quadraticCurveTo(-18, 132, -34, 104);
    ctx.quadraticCurveTo(-46, 44, -40, -30);
    ctx.quadraticCurveTo(-34, -96, 0, -138);
    ctx.fill();
    // Tailplane.
    ctx.beginPath();
    ctx.moveTo(-128, 108); ctx.lineTo(128, 108); ctx.lineTo(118, 128);
    ctx.lineTo(-118, 128); ctx.closePath(); ctx.fill();
    // Fin rising from the tail toward the viewer.
    ctx.beginPath();
    ctx.moveTo(-7, 130); ctx.lineTo(0, 44); ctx.lineTo(10, 130);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  silhouette(-5, -7, rim);          // rim-light copy peeking above-left
  silhouette(0, 0, ink);            // the near-black body over it

  // Engine nacelles under the wing, exhaust glow.
  for (const ex of [-168, 168]) {
    ctx.beginPath(); ctx.ellipse(ex, 8, 30, 20, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#0a141d"; ctx.fill();
    ctx.strokeStyle = "rgba(207,238,255,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(ex, 8, 30, 20, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(ex, 24, 5, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,150,70,0.9)"; ctx.fill();
  }
  // Prop blur disc ahead of the nose.
  ctx.save(); ctx.translate(0, -142);
  ctx.beginPath(); ctx.ellipse(0, 0, 76, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(200,230,245,0.16)"; ctx.fill();
  ctx.strokeStyle = "rgba(230,248,255,0.5)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 76, 13, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
  ctx.restore();

  // Red rescue stripe down the spine + lit cabin windows.
  ctx.strokeStyle = "#e0382a"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(0, 96); ctx.stroke();
  ctx.fillStyle = "#ffd76a";
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(-19, -58 + i * 30, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(19, -58 + i * 30, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  // Wing walkway stripes + nav lights (red left, green right, strobe).
  ctx.strokeStyle = "rgba(224,56,42,0.9)"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-300, 14); ctx.lineTo(-140, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(300, 14); ctx.lineTo(140, -2); ctx.stroke();
  const strobe = (t % 1.1) < 0.09 ? 9 : 5;
  ctx.beginPath(); ctx.arc(-334, 14, strobe, 0, Math.PI * 2);
  ctx.fillStyle = "#ff4030"; ctx.fill();
  ctx.beginPath(); ctx.arc(334, 14, strobe, 0, Math.PI * 2);
  ctx.fillStyle = "#38e878"; ctx.fill();
  // Skis on struts below the fuselage.
  ctx.strokeStyle = "#0a141d"; ctx.lineWidth = 7;
  for (const sx of [-30, 30]) {
    ctx.beginPath(); ctx.moveTo(sx, 78); ctx.lineTo(sx * 1.5, 138); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx * 1.5 - 34, 146); ctx.lineTo(sx * 1.5 + 40, 140); ctx.stroke();
  }
  ctx.restore();
}

export function drawRivalAircraft(ctx, x, y, colour) {
  // Distant rival in side profile: long fuselage, one swept wing, tail
  // fin and a prop arc — an aeroplane, not a dart.
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1);
  ctx.fillStyle = "#0b1a26";
  ctx.beginPath(); // fuselage, nose right
  ctx.moveTo(-72, 2); ctx.quadraticCurveTo(-30, -11, 34, -9);
  ctx.quadraticCurveTo(72, -6, 78, 2); ctx.quadraticCurveTo(70, 10, 30, 12);
  ctx.quadraticCurveTo(-34, 13, -72, 2); ctx.fill();
  ctx.beginPath(); // main wing sweeping down toward the viewer
  ctx.moveTo(6, 6); ctx.lineTo(-34, 44); ctx.lineTo(-16, 48); ctx.lineTo(30, 10);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); // tail fin + tailplane
  ctx.moveTo(-72, 0); ctx.lineTo(-88, -26); ctx.lineTo(-72, -27); ctx.lineTo(-58, -4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-70, 8); ctx.lineTo(-94, 22); ctx.lineTo(-84, 26); ctx.lineTo(-56, 12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = colour; ctx.fillRect(-52, -3, 96, 5); // cheatline
  ctx.fillStyle = "#ffd76a";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(-24 + i * 18, -4, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(220,245,255,0.55)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(82, 2, 6, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(-30, 46, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#ff4030"; ctx.fill();
  ctx.restore();
}

// In-world approach guidance: a dashed flight-path vector from the
// aircraft to the threshold, bold corner brackets locked on the runway,
// and the distance to threshold. This is what makes the frame read as a
// flown approach instead of an illustration.
export function drawApproachGuidance(ctx, planeX, planeY, distanceM) {
  const tx = 1013, ty = 372;
  ctx.save();
  ctx.strokeStyle = "rgba(90,255,210,0.9)";
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 12]);
  ctx.beginPath(); ctx.moveTo(planeX + 60, planeY + 26); ctx.lineTo(tx, ty - 8); ctx.stroke();
  ctx.setLineDash([]);
  // Flight-path vector symbol midway: circle with stub wings.
  const mx = (planeX + 60 + tx) / 2, my = (planeY + 26 + ty - 8) / 2;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(mx, my, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx - 44, my); ctx.lineTo(mx - 17, my); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx + 17, my); ctx.lineTo(mx + 44, my); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(mx, my - 17); ctx.lineTo(mx, my - 34); ctx.stroke();
  // Corner brackets around the threshold.
  const bx = 884, by = 292, bw = 258, bh = 118, arm = 44;
  ctx.strokeStyle = "#5affd2"; ctx.lineWidth = 8; ctx.lineCap = "square";
  const corner = (x, y, sx, sy) => {
    ctx.beginPath();
    ctx.moveTo(x + sx * arm, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * arm);
    ctx.stroke();
  };
  corner(bx, by, 1, 1); corner(bx + bw, by, -1, 1);
  corner(bx, by + bh, 1, -1); corner(bx + bw, by + bh, -1, -1);
  // Distance tag tied to the brackets.
  ctx.font = "bold 25px 'Segoe UI', system-ui, sans-serif";
  const label = `THRESHOLD ${(distanceM / 1000).toFixed(1)} KM`;
  const w = ctx.measureText(label).width + 26;
  ctx.fillStyle = "rgba(3,26,34,0.88)";
  ctx.fillRect(bx + bw / 2 - w / 2, by - 44, w, 36);
  ctx.strokeStyle = "rgba(90,255,210,0.8)"; ctx.lineWidth = 2;
  ctx.strokeRect(bx + bw / 2 - w / 2, by - 44, w, 36);
  ctx.fillStyle = "#a9ffe4"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, bx + bw / 2, by - 25);
  ctx.restore();
}

function hudBlock(ctx, x, y, label, value, unit, warn) {
  ctx.save();
  ctx.fillStyle = "rgba(3,24,33,0.82)";
  ctx.fillRect(x, y, 158, 66);
  ctx.strokeStyle = warn ? "#ffb03a" : "rgba(130,220,240,0.65)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, 158, 66);
  ctx.fillStyle = warn ? "#ffb03a" : "#7fd4e8";
  ctx.font = "bold 17px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left"; ctx.textBaseline = "top";
  ctx.fillText(label, x + 12, y + 7);
  ctx.fillStyle = warn ? "#ffd76a" : "#ffffff";
  ctx.font = "bold 34px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(value, x + 12, y + 26);
  const vw = ctx.measureText(value).width;
  ctx.font = "bold 16px 'Segoe UI', system-ui, sans-serif";
  ctx.fillStyle = "#9fd8ea";
  ctx.fillText(unit, x + 18 + vw, y + 42);
  ctx.restore();
}

// Four big instrument blocks in the corners: ALT, SPD, HDG, FUEL.
export function drawHudBlocks(ctx, s) {
  const fuelPct = Math.round(100 * s.fuel / s.fuelMax);
  hudBlock(ctx, 16, 14, "ALT", String(Math.round(s.altitude)), "FT", s.altitude < 220);
  hudBlock(ctx, 1106, 14, "HDG", String(Math.round(s.heading)).padStart(3, "0"), "°", false);
  hudBlock(ctx, 16, 372, "SPD", String(Math.round(s.speed)), "KT", s.stallWarning);
  hudBlock(ctx, 1106, 372, "FUEL", String(fuelPct), "%", fuelPct < 30);
  if (s.stallWarning) {
    ctx.save();
    ctx.fillStyle = "rgba(140,20,10,0.9)";
    ctx.fillRect(16, 322, 158, 40);
    ctx.fillStyle = "#ffe9c9";
    ctx.font = "bold 24px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("STALL", 95, 343);
    ctx.restore();
  }
}

export function drawCensusStrip(ctx) {
  ctx.save();
  ctx.fillStyle = "rgba(2,16,24,0.92)";
  ctx.fillRect(0, VIEW_H - CENSUS_H, VIEW_W, CENSUS_H);
  ctx.fillStyle = "#bfe6f2";
  ctx.font = "bold 17px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(CENSUS_LINE, VIEW_W / 2, VIEW_H - CENSUS_H / 2 + 1);
  ctx.restore();
}

// Small mission tab + score, top centre, never fighting the aircraft.
export function drawMissionTab(ctx, s, rescuesDone, totalScore) {
  ctx.save();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(3,24,33,0.85)";
  ctx.fillRect(296, 12, 348, 40);
  ctx.strokeStyle = "rgba(130,220,240,0.6)"; ctx.lineWidth = 2;
  ctx.strokeRect(296, 12, 348, 40);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(`RESCUE ${rescuesDone}/48    ${totalScore.toLocaleString("en-US")}`, 470, 33);
  ctx.fillStyle = "rgba(120,16,8,0.88)";
  const label = `${s.message} — ${s.flaresLeft} FLARES LEFT`;
  ctx.font = "bold 19px 'Segoe UI', system-ui, sans-serif";
  const w = ctx.measureText(label).width + 30;
  ctx.fillRect(470 - w / 2, 58, w, 32);
  ctx.fillStyle = "#ffe9c9";
  ctx.fillText(label, 470, 75);
  ctx.restore();
}

// The full chase frame. The aircraft banks across the diagonal over the
// brightest ice; ship below in the beam, flare runway ahead right with
// approach brackets, rival and station filling the remaining corners.
export function renderChaseView(ctx, s, t, opts) {
  drawNightSky(ctx, t, s.storm);
  drawIceField(ctx, t, opts.scroll);

  drawIceberg(ctx, 36, 322, 210, 86);
  drawIceberg(ctx, 1158, 306, 150, 58);
  drawIceberg(ctx, 700, 262, 120, 40);
  drawPolarStation(ctx, 556, 388);
  drawRivalAircraft(ctx, 902, 128, "#e8b34b");
  drawRivalAircraft(ctx, 268, 108, "#7fd4c1");

  // Dropped flares burning on the ice where the player left them.
  for (const f of s.droppedFlares) {
    const fx = 560 + (f.x % 420), fy = 420 - (f.y % 60);
    const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 26);
    fg.addColorStop(0, "rgba(255,170,70,0.95)");
    fg.addColorStop(1, "rgba(255,110,30,0)");
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(fx, fy, 26, 0, Math.PI * 2); ctx.fill();
  }

  drawIceRunway(ctx, t);
  drawStrandedShip(ctx, 268, 388, t);

  const planeX = 438, planeY = 222 + Math.sin(t * 1.7) * 5;
  if (opts.searchlightOn) {
    // Beam leaves the belly clear of the tail and lands on the crew,
    // visible against pale ice left of the fuselage.
    drawSearchlight(ctx, planeX + 8, planeY + 96, 388, 422);
  }
  drawRescueAircraft(ctx, planeX, planeY, s.bank, t, 0.92);
  drawApproachGuidance(ctx, planeX, planeY, s.distanceToRunway);
  drawHudBlocks(ctx, s);
  drawMissionTab(ctx, s, opts.rescuesDone, opts.totalScore);
  drawCensusStrip(ctx);
}
