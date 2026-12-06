// paint.js — canvas-painted backgrounds for the three scenes: gradients,
// stars and moon, sea and fleet lights, silhouettes, parallax headlands,
// warm lantern glow. No external assets; everything is drawn here.
// One clear job: scenery. People live in character.js, UI in render.js.

import { PALETTE, STAGE } from './config.js';
import { paintLanternGlow } from './character.js';

const W = STAGE.width;
const TOP = STAGE.sceneTop;
const BOTTOM = STAGE.sceneBottom;

// Deterministic pseudo-random from an integer seed, so stars and stonework
// sit in the same place every frame (and in every screenshot).
function seeded(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function skyGradient(ctx, stops) {
  const grad = ctx.createLinearGradient(0, TOP, 0, BOTTOM);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, TOP, W, BOTTOM - TOP);
}

function paintStars(ctx, count, t, maxY) {
  for (let i = 0; i < count; i += 1) {
    const x = seeded(i + 1) * W;
    const y = TOP + seeded(i + 101) * (maxY - TOP);
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.6 + seeded(i + 201)) + i));
    ctx.fillStyle = 'rgba(240,246,255,' + (0.85 * twinkle) + ')';
    const r = seeded(i + 301) > 0.9 ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintMoon(ctx, x, y, r) {
  paintLanternGlow(ctx, x, y, r * 4.2, 0.35);
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r);
  grad.addColorStop(0, '#fdf6dc');
  grad.addColorStop(1, '#d9cfa8');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,168,130,0.5)';
  for (const [dx, dy, cr] of [[-0.3, 0.1, 0.18], [0.25, -0.3, 0.13], [0.1, 0.35, 0.1]]) {
    ctx.beginPath();
    ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintSea(ctx, horizonY, t, lit) {
  const grad = ctx.createLinearGradient(0, horizonY, 0, BOTTOM);
  grad.addColorStop(0, lit ? '#2a6a86' : '#1d4e6e');
  grad.addColorStop(1, '#0e2c48');
  ctx.fillStyle = grad;
  ctx.fillRect(0, horizonY, W, BOTTOM - horizonY);
  // Moon glitter path and drifting wave strokes.
  for (let i = 0; i < 90; i += 1) {
    const y = horizonY + 8 + seeded(i + 401) * (BOTTOM - horizonY - 30);
    const spread = 30 + (y - horizonY) * 0.9;
    const x = 250 + (seeded(i + 501) - 0.5) * spread * 2 + Math.sin(t * 1.3 + i) * 6;
    ctx.strokeStyle = 'rgba(220,240,230,' + (0.16 + seeded(i + 601) * 0.3) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 12, y);
    ctx.quadraticCurveTo(x, y - 3, x + 12, y);
    ctx.stroke();
  }
  for (let i = 0; i < 46; i += 1) {
    const y = horizonY + 14 + seeded(i + 701) * (BOTTOM - horizonY - 40);
    const x = seeded(i + 801) * W + Math.sin(t * 0.9 + i * 2.1) * 9;
    ctx.strokeStyle = 'rgba(160,215,220,0.28)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - 22, y);
    ctx.quadraticCurveTo(x, y - 5, x + 22, y);
    ctx.stroke();
  }
}

function paintFleet(ctx, t) {
  // Seven small lanterns past the reef, bobbing, waiting for the lens.
  for (let i = 0; i < 7; i += 1) {
    const x = 96 + i * 44 + seeded(i + 901) * 16;
    const y = 322 + Math.sin(t * 1.6 + i * 1.7) * 4 + (i % 3) * 9;
    ctx.fillStyle = '#0c1830';
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 10);
    ctx.lineTo(x + 20, y + 10);
    ctx.lineTo(x + 12, y + 19);
    ctx.lineTo(x - 12, y + 19);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0c1830';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    ctx.lineTo(x, y - 22);
    ctx.stroke();
    paintLanternGlow(ctx, x, y - 24, 26, 0.8);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(x, y - 24, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintHeadland(ctx, baseY, color, seedBase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= W; x += 80) {
    ctx.lineTo(x, baseY - 26 - seeded(seedBase + x) * 54);
  }
  ctx.lineTo(W, baseY);
  ctx.closePath();
  ctx.fill();
}

function stoneWall(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  const rowH = 34;
  for (let row = 0; row * rowH < h; row += 1) {
    const yy = y + row * rowH;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
    const offset = row % 2 ? 44 : 0;
    for (let bx = x + offset; bx < x + w; bx += 88) {
      ctx.beginPath();
      ctx.moveTo(bx, yy);
      ctx.lineTo(bx, Math.min(yy + rowH, y + h));
      ctx.stroke();
    }
  }
}

function woodPlanks(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  for (let px = x + 46; px < x + w; px += 46) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i += 1) {
    const gx = x + seeded(i + 1101) * w;
    const gy = y + seeded(i + 1201) * h;
    ctx.strokeStyle = 'rgba(40,24,14,0.35)';
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 16, gy + 3, gx + 34, gy);
    ctx.stroke();
  }
}

function paintObservatoryTower(ctx, state, t) {
  // The stone tower on the right of the pier, dome and dark (or lit) lens.
  stoneWall(ctx, 830, 250, 380, 320, '#3d3d5e', 'rgba(18,18,38,0.55)');
  const towerGrad = ctx.createLinearGradient(830, 0, 1210, 0);
  towerGrad.addColorStop(0, 'rgba(255,190,120,0.14)');
  towerGrad.addColorStop(0.5, 'rgba(0,0,0,0)');
  towerGrad.addColorStop(1, 'rgba(6,8,24,0.4)');
  ctx.fillStyle = towerGrad;
  ctx.fillRect(830, 250, 380, 320);
  // Warm windows.
  for (const [wx, wy] of [[896, 330], [1120, 300], [1006, 420]]) {
    paintLanternGlow(ctx, wx + 17, wy + 26, 62, 0.7);
    ctx.fillStyle = '#ffca72';
    ctx.beginPath();
    ctx.roundRect(wx, wy, 34, 52, 14);
    ctx.fill();
    ctx.strokeStyle = '#241c30';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 17, wy);
    ctx.lineTo(wx + 17, wy + 52);
    ctx.stroke();
  }
  // Dome with ribs, and the great lens inside its gallery.
  ctx.fillStyle = '#274b5e';
  ctx.beginPath();
  ctx.arc(1020, 258, 172, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,220,210,0.4)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1020 + i * 48, 258);
    ctx.quadraticCurveTo(1020 + i * 34, 150, 1020, 88);
    ctx.stroke();
  }
  ctx.fillStyle = '#1b3547';
  ctx.fillRect(842, 248, 356, 18);
  paintGreatLens(ctx, 975, 172, 62, state.flags.lampLit, t);
  if (state.flags.lampLit) paintLightBeam(ctx, 975, 172, t);
}

export function paintGreatLens(ctx, cx, cy, r, lit, t) {
  if (lit) paintLanternGlow(ctx, cx, cy, r * 3.4, 1);
  const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  if (lit) {
    grad.addColorStop(0, '#fff8dc');
    grad.addColorStop(0.55, '#ffd97a');
    grad.addColorStop(1, '#ff9a3c');
  } else {
    grad.addColorStop(0, '#5e7a96');
    grad.addColorStop(0.6, '#33465e');
    grad.addColorStop(1, '#1c2a3e');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // Prism rings.
  ctx.strokeStyle = lit ? 'rgba(160,90,20,0.55)' : 'rgba(170,205,230,0.4)';
  ctx.lineWidth = 3;
  for (const scale of [0.78, 0.55, 0.32]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * scale, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + (lit ? Math.sin(t * 0.7) * 0.04 : 0);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.32, cy + Math.sin(a) * r * 0.32);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
}

function paintLightBeam(ctx, x, y, t) {
  const sweep = Math.sin(t * 0.45) * 0.16;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const dir of [-1, 1]) {
    const grad = ctx.createLinearGradient(x, y, x + dir * 900, y + sweep * 500);
    grad.addColorStop(0, 'rgba(255,225,150,0.5)');
    grad.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dir * 920, y - 130 + sweep * 620);
    ctx.lineTo(x + dir * 920, y + 130 + sweep * 620);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintPierScene(ctx, state, t) {
  skyGradient(ctx, [[0, '#0d1330'], [0.45, '#1d2a5e'], [0.75, '#3a3a6e'], [1, '#6e4a5e']]);
  paintStars(ctx, 150, t, 330);
  paintMoon(ctx, 250, 138, 44);
  paintHeadland(ctx, 348, '#1a2447', 1301);
  paintSea(ctx, 348, t, state.flags.lampLit);
  paintFleet(ctx, t);
  paintObservatoryTower(ctx, state, t);

  // Wooden pier deck in the foreground with posts and rope rail.
  woodPlanks(ctx, 0, 520, W, 80, '#5d3d26', 'rgba(30,18,10,0.7)');
  ctx.fillStyle = 'rgba(255,190,120,0.12)';
  ctx.fillRect(0, 520, W, 8);
  for (let x = 40; x < W; x += 160) {
    ctx.fillStyle = '#452c1e';
    ctx.fillRect(x, 470, 16, 64);
    ctx.fillStyle = '#6b4630';
    ctx.beginPath();
    ctx.arc(x + 8, 468, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,195,150,0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 48; x < W - 120; x += 160) {
    ctx.moveTo(x, 472);
    ctx.quadraticCurveTo(x + 80, 496, x + 160, 472);
  }
  ctx.stroke();

  // Harbour bell on its post.
  ctx.fillStyle = '#452c1e';
  ctx.fillRect(490, 330, 14, 200);
  ctx.fillRect(446, 318, 104, 14);
  const bellGrad = ctx.createLinearGradient(462, 332, 534, 332);
  bellGrad.addColorStop(0, '#8a6a24');
  bellGrad.addColorStop(0.5, '#ffd97a');
  bellGrad.addColorStop(1, '#8a6a24');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(498, 332);
  ctx.quadraticCurveTo(462, 352, 460, 398);
  ctx.lineTo(536, 398);
  ctx.quadraticCurveTo(534, 352, 498, 332);
  ctx.fill();
  ctx.fillStyle = '#6e5518';
  ctx.fillRect(456, 396, 84, 10);
  paintLanternGlow(ctx, 498, 368, 56, 0.4);

  // Rope coil on the deck (until Mara takes it).
  if (!state.flags.ropeTaken) {
    for (let i = 0; i < 4; i += 1) {
      ctx.strokeStyle = i % 2 ? '#a8875a' : '#c4a26a';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(389, 522 - i * 7, 52 - i * 7, 17 - i * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // The tide gate: iron bars, padlock, and a gate that swings when open.
  const gateX = 560;
  ctx.fillStyle = '#2c2c48';
  ctx.fillRect(gateX - 18, 288, 22, 262);
  ctx.fillRect(gateX + 146, 288, 22, 262);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(gateX - 7, 282, 13, 0, Math.PI * 2);
  ctx.arc(gateX + 157, 282, 13, 0, Math.PI * 2);
  ctx.fill();
  const swing = state.flags.gateOpen ? 0.82 : 0;
  ctx.save();
  ctx.translate(gateX, 0);
  ctx.transform(1 - swing * 0.72, 0, swing * 0.1, 1, 0, 0);
  ctx.strokeStyle = '#20203a';
  ctx.lineWidth = 9;
  for (let bx = 12; bx < 150; bx += 23) {
    ctx.beginPath();
    ctx.moveTo(bx, 306);
    ctx.lineTo(bx, 544);
    ctx.stroke();
    ctx.fillStyle = '#20203a';
    ctx.beginPath();
    ctx.moveTo(bx - 6, 308);
    ctx.lineTo(bx, 288);
    ctx.lineTo(bx + 6, 308);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#2c2c48';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, 350);
  ctx.lineTo(150, 350);
  ctx.moveTo(0, 500);
  ctx.lineTo(150, 500);
  ctx.stroke();
  ctx.restore();
  if (!state.flags.gateOpen) {
    paintLanternGlow(ctx, gateX + 75, 428, 70, 0.65);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.roundRect(gateX + 52, 414, 46, 40, 8);
    ctx.fill();
    ctx.strokeStyle = '#8a6a24';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(gateX + 75, 414, 17, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#3a2c10';
    ctx.beginPath();
    ctx.arc(gateX + 75, 430, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(gateX + 72, 430, 6, 14);
  }

  // Observatory door with warm light in its porthole.
  const doorX = 1012;
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.roundRect(doorX, 322, 132, 228, 60);
  ctx.fill();
  woodPlanks(ctx, doorX + 8, 338, 116, 204, '#5d3d26', 'rgba(30,18,10,0.65)');
  paintLanternGlow(ctx, doorX + 66, 392, 74, 0.8);
  ctx.fillStyle = '#ffca72';
  ctx.beginPath();
  ctx.arc(doorX + 66, 392, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(doorX + 66, 365);
  ctx.lineTo(doorX + 66, 419);
  ctx.moveTo(doorX + 39, 392);
  ctx.lineTo(doorX + 93, 392);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(doorX + 108, 452, 9, 0, Math.PI * 2);
  ctx.fill();
}

function paintWorkshopScene(ctx, state, t) {
  skyGradient(ctx, [[0, '#2c2140'], [0.6, '#3d2c48'], [1, '#4a3428']]);
  stoneWall(ctx, 0, TOP, W, 470, '#463a52', 'rgba(20,14,34,0.5)');
  const warm = ctx.createRadialGradient(640, 300, 60, 640, 300, 760);
  warm.addColorStop(0, 'rgba(255,180,100,0.28)');
  warm.addColorStop(1, 'rgba(20,10,30,0.35)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, TOP, W, BOTTOM - TOP);
  // Floorboards.
  woodPlanks(ctx, 0, 520, W, 80, '#5d3d26', 'rgba(30,18,10,0.7)');
  ctx.fillStyle = 'rgba(255,190,120,0.1)';
  ctx.fillRect(0, 520, W, 7);
  // Rug.
  ctx.fillStyle = '#7e2c3e';
  ctx.beginPath();
  ctx.ellipse(640, 562, 300, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 562, 268, 23, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Arched window with night sky and sea beyond.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(66, 96, 180, 230, 80);
  ctx.clip();
  skyGradient(ctx, [[0, '#141c44'], [1, '#3a3a6e']]);
  paintStars(ctx, 40, t, 260);
  paintMoon(ctx, 130, 150, 24);
  paintSea(ctx, 268, t, state.flags.lampLit);
  ctx.restore();
  ctx.strokeStyle = '#2c1e30';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(66, 96, 180, 230, 80);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(156, 96);
  ctx.lineTo(156, 326);
  ctx.stroke();

  // Star chart pinned to the wall (until taken).
  if (!state.flags.chartTaken) {
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath();
    ctx.roundRect(282, 112, 190, 150, 6);
    ctx.fill();
    ctx.strokeStyle = '#8a6a44';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(58,42,94,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const chartStars = [[314, 212], [350, 168], [388, 188], [418, 142], [448, 178]];
    chartStars.forEach(([sx, sy], i) => {
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    });
    ctx.stroke();
    for (const [sx, sy] of chartStars) {
      ctx.fillStyle = '#3a2a5e';
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#b8452e';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(418, 142, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5d4630';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('THE FLEET ROAD', 300, 244);
  }

  // Workbench with tools, jars, and the crank handle.
  woodPlanks(ctx, 120, 420, 300, 26, '#7a5230', 'rgba(40,24,14,0.6)');
  ctx.fillStyle = '#452c1e';
  ctx.fillRect(136, 446, 22, 96);
  ctx.fillRect(382, 446, 22, 96);
  ctx.fillRect(136, 492, 268, 14);
  for (let i = 0; i < 4; i += 1) {
    const jx = 146 + i * 42;
    ctx.fillStyle = ['#7fe7d2', '#ffd97a', '#ff9a7a', '#a8c8ff'][i];
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.roundRect(jx, 384, 28, 36, 6);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(jx + 3, 378, 22, 8);
  }
  paintLanternGlow(ctx, 356, 392, 76, 0.75);
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.roundRect(342, 372, 28, 42, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.ellipse(356, 394, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.crankTaken) paintCrank(ctx, 268, 352, 1.15, t);

  // Shelf with jars and the match tin.
  woodPlanks(ctx, 500, 300, 210, 18, '#7a5230', 'rgba(40,24,14,0.6)');
  woodPlanks(ctx, 500, 238, 210, 14, '#6b4630', 'rgba(40,24,14,0.6)');
  for (let i = 0; i < 5; i += 1) {
    const jx = 516 + i * 40;
    ctx.fillStyle = ['#c9a13b', '#7e2c3e', '#2a6a5e', '#5e4a8a', '#b85c2e'][i];
    ctx.beginPath();
    ctx.roundRect(jx, 258, 30, 42, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(jx + 5, 264, 7, 28);
  }
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = '#8a7a5e';
    ctx.beginPath();
    ctx.roundRect(520 + i * 52, 196, 38, 42, 5);
    ctx.fill();
  }
  if (!state.flags.matchesTaken) {
    paintLanternGlow(ctx, 664, 276, 52, 0.6);
    ctx.fillStyle = '#b8452e';
    ctx.beginPath();
    ctx.roundRect(638, 258, 54, 40, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('MATCH', 644, 284);
  }

  // Brass reservoir tank with gauge and pipes running up.
  const resX = 790;
  const tankGrad = ctx.createLinearGradient(resX, 0, resX + 170, 0);
  tankGrad.addColorStop(0, '#8a6a24');
  tankGrad.addColorStop(0.35, '#e8bc5a');
  tankGrad.addColorStop(1, '#7a5a1e');
  ctx.fillStyle = tankGrad;
  ctx.beginPath();
  ctx.roundRect(resX, 356, 170, 174, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,50,16,0.65)';
  ctx.lineWidth = 4;
  for (const ry of [392, 446, 500]) {
    ctx.beginPath();
    ctx.moveTo(resX + 6, ry);
    ctx.lineTo(resX + 164, ry);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(resX + 66, 318, 38, 42);
  ctx.beginPath();
  ctx.arc(resX + 85, 314, 26, Math.PI, 0);
  ctx.fill();
  // Sight glass: oil level rises once filled.
  ctx.fillStyle = 'rgba(220,240,240,0.85)';
  ctx.beginPath();
  ctx.roundRect(resX + 128, 386, 20, 110, 9);
  ctx.fill();
  if (state.flags.reservoirFilled) {
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.roundRect(resX + 131, 402, 14, 91, 7);
    ctx.fill();
    paintLanternGlow(ctx, resX + 138, 448, 58, 0.6);
  }
  // Gauge.
  ctx.fillStyle = PALETTE.parchment;
  ctx.beginPath();
  ctx.arc(resX + 52, 420, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 4;
  ctx.stroke();
  const needle = state.flags.reservoirFilled ? -0.7 : 2.4;
  ctx.strokeStyle = '#b8452e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(resX + 52, 420);
  ctx.lineTo(resX + 52 + Math.cos(needle) * 20, 420 + Math.sin(needle) * 20);
  ctx.stroke();
  // Copper pipe up to the lens chamber.
  ctx.strokeStyle = '#b87333';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(resX + 85, 318);
  ctx.lineTo(resX + 85, 130);
  ctx.quadraticCurveTo(resX + 85, 96, resX + 130, 96);
  ctx.lineTo(1180, 96);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,160,0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(resX + 80, 318);
  ctx.lineTo(resX + 80, 130);
  ctx.stroke();

  // Spiral stairs curling up on the right.
  ctx.strokeStyle = '#2c1e30';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(1064, 550);
  ctx.quadraticCurveTo(1120, 380, 1096, 210);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const sy = 532 - i * 44;
    const sx = 1046 + Math.sin(i * 0.9) * 34;
    woodPlanks(ctx, sx, sy, 150, 15, '#7a5230', 'rgba(40,24,14,0.6)');
  }
  paintLanternGlow(ctx, 1120, 238, 80, 0.7);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.ellipse(1120, 240, 11, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Door back to the pier.
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.roundRect(36, 330, 96, 220, 44);
  ctx.fill();
  woodPlanks(ctx, 44, 344, 80, 196, '#5d3d26', 'rgba(30,18,10,0.65)');
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath();
  ctx.arc(112, 448, 8, 0, Math.PI * 2);
  ctx.fill();
}

export function paintCrank(ctx, cx, cy, scale, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(t * 1.8) * 0.06);
  paintLanternGlow(ctx, 0, 0, 52, 0.55);
  ctx.strokeStyle = '#3c3c50';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, 18);
  ctx.lineTo(6, 18);
  ctx.lineTo(6, -16);
  ctx.lineTo(38, -16);
  ctx.stroke();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(20, -16);
  ctx.lineTo(42, -16);
  ctx.stroke();
  ctx.fillStyle = '#565670';
  ctx.beginPath();
  ctx.arc(-38, 18, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c2c';
  ctx.fillRect(-44, 12, 12, 12);
  ctx.restore();
}

function paintLensScene(ctx, state, t) {
  skyGradient(ctx, [[0, '#101736'], [0.55, '#232a56'], [1, '#3d2c48']]);
  // Gallery glass: great arched windows all around, night sea beyond.
  for (const wx of [70, 330, 850, 1070]) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(wx, 110, 170, 300, 80);
    ctx.clip();
    const g = ctx.createLinearGradient(0, 110, 0, 410);
    g.addColorStop(0, '#141c44');
    g.addColorStop(0.7, '#2c3a6e');
    g.addColorStop(1, '#1d4e6e');
    ctx.fillStyle = g;
    ctx.fillRect(wx, 110, 170, 300);
    paintStars(ctx, 22, t, 300);
    paintSea(ctx, 330, t, state.flags.lampLit);
    ctx.restore();
    ctx.strokeStyle = '#1c1830';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.roundRect(wx, 110, 170, 300, 80);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 85, 110);
    ctx.lineTo(wx + 85, 410);
    ctx.stroke();
  }
  paintMoon(ctx, 168, 178, 30);
  if (state.flags.lampLit) paintLightBeam(ctx, 640, 196, t);

  // Stone floor with a brass compass rose.
  stoneWall(ctx, 0, 500, W, 100, '#3d3654', 'rgba(16,12,32,0.55)');
  ctx.strokeStyle = 'rgba(217,164,65,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 556, 210, 30, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(640, 556);
    ctx.lineTo(640 + Math.cos(a) * 200, 556 + Math.sin(a) * 28);
    ctx.stroke();
  }

  // Copper pipes along the top right.
  ctx.strokeStyle = '#b87333';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(900, 170);
  ctx.lineTo(1160, 170);
  ctx.moveTo(960, 128);
  ctx.lineTo(1160, 128);
  ctx.moveTo(1080, 128);
  ctx.lineTo(1080, 260);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,160,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(900, 164);
  ctx.lineTo(1160, 164);
  ctx.moveTo(960, 122);
  ctx.lineTo(1160, 122);
  ctx.stroke();
  for (const vx of [980, 1080]) {
    ctx.fillStyle = '#8a4a24';
    ctx.beginPath();
    ctx.arc(vx, 170, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d2e14';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(vx - 14, 170);
    ctx.lineTo(vx + 14, 170);
    ctx.moveTo(vx, 156);
    ctx.lineTo(vx, 184);
    ctx.stroke();
  }

  // The great lens on its cradle; it sits higher once raised.
  const lensY = state.flags.lensRaised ? 196 : 248;
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(540, 520);
  ctx.lineTo(596, lensY + 66);
  ctx.moveTo(740, 520);
  ctx.lineTo(684, lensY + 66);
  ctx.stroke();
  paintGreatLens(ctx, 640, lensY, 104, state.flags.lampLit, t);

  // The great lamp beneath the lens.
  const lampX = 640;
  const lampY = 428;
  if (state.flags.lampLit) paintLanternGlow(ctx, lampX, lampY, 260, 1);
  else if (state.flags.reservoirFilled) paintLanternGlow(ctx, lampX, lampY, 90, 0.5);
  const lampGrad = ctx.createLinearGradient(lampX - 70, 0, lampX + 70, 0);
  lampGrad.addColorStop(0, '#8a6a24');
  lampGrad.addColorStop(0.4, '#e8bc5a');
  lampGrad.addColorStop(1, '#7a5a1e');
  ctx.fillStyle = lampGrad;
  ctx.beginPath();
  ctx.moveTo(lampX - 66, 492);
  ctx.quadraticCurveTo(lampX - 52, 400, lampX - 26, 384);
  ctx.lineTo(lampX + 26, 384);
  ctx.quadraticCurveTo(lampX + 52, 400, lampX + 66, 492);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2c10';
  ctx.fillRect(lampX - 78, 490, 156, 16);
  // Glass chimney and flame (or cold wick).
  ctx.fillStyle = 'rgba(210,235,240,0.4)';
  ctx.beginPath();
  ctx.roundRect(lampX - 24, 318, 48, 72, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,245,250,0.7)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (state.flags.lampLit) {
    const flicker = 0.9 + Math.sin(t * 11) * 0.07;
    const flame = ctx.createRadialGradient(lampX, 362, 2, lampX, 362, 34);
    flame.addColorStop(0, 'rgba(255,250,220,' + flicker + ')');
    flame.addColorStop(0.55, 'rgba(255,190,80,0.9)');
    flame.addColorStop(1, 'rgba(255,110,30,0.1)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.ellipse(lampX, 356, 19, 32, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2c1e14';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lampX, 390);
    ctx.quadraticCurveTo(lampX + 5, 368, lampX, 354);
    ctx.stroke();
  }

  // Winch with chain to the lens cradle; crank appears once fitted by use.
  const winchX = 915;
  ctx.fillStyle = '#452c1e';
  ctx.fillRect(winchX - 66, 500, 22, 44);
  ctx.fillRect(winchX + 44, 500, 22, 44);
  const drumGrad = ctx.createLinearGradient(0, 420, 0, 500);
  drumGrad.addColorStop(0, '#7a5230');
  drumGrad.addColorStop(1, '#4a3220');
  ctx.fillStyle = drumGrad;
  ctx.beginPath();
  ctx.roundRect(winchX - 62, 424, 124, 78, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,18,10,0.7)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(winchX - 62, 440 + i * 14);
    ctx.lineTo(winchX + 62, 440 + i * 14);
    ctx.stroke();
  }
  ctx.strokeStyle = '#9aa4b8';
  ctx.lineWidth = 5;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(winchX - 30, 430);
  ctx.quadraticCurveTo(800, 330, 712, lensY + 70);
  ctx.stroke();
  ctx.setLineDash([]);
  if (state.flags.lensRaised) paintCrank(ctx, winchX + 86, 462, 0.95, t);
  else {
    ctx.fillStyle = '#565670';
    ctx.beginPath();
    ctx.arc(winchX + 74, 462, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14142a';
    ctx.fillRect(winchX + 67, 455, 14, 14);
  }

  // Logbook on its lectern.
  ctx.fillStyle = '#452c1e';
  ctx.fillRect(232, 486, 16, 58);
  ctx.save();
  ctx.translate(240, 466);
  ctx.rotate(-0.1);
  ctx.fillStyle = PALETTE.parchment;
  ctx.beginPath();
  ctx.roundRect(-72, -26, 144, 52, 6);
  ctx.fill();
  ctx.strokeStyle = '#8a6a44';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,66,44,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-60, -14 + i * 11);
    ctx.lineTo(-12, -14 + i * 11);
    ctx.moveTo(12, -14 + i * 11);
    ctx.lineTo(58, -14 + i * 11);
    ctx.stroke();
  }
  ctx.restore();
  paintLanternGlow(ctx, 240, 452, 66, 0.55);

  // Stairs down, curling away on the right.
  for (let i = 0; i < 6; i += 1) {
    woodPlanks(ctx, 1086 + i * 8, 330 + i * 38, 140, 15, '#6b4630', 'rgba(30,18,10,0.6)');
  }
  ctx.strokeStyle = '#2c1e30';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(1086, 322);
  ctx.quadraticCurveTo(1150, 430, 1220, 540);
  ctx.stroke();
}

// Scene dispatch: pier, workshop and lens chamber share the vignette finish.
export function paintScene(ctx, state, t) {
  if (state.scene === 'workshop') paintWorkshopScene(ctx, state, t);
  else if (state.scene === 'lens') paintLensScene(ctx, state, t);
  else paintPierScene(ctx, state, t);
  // Vignette to seat the painting in the frame.
  const vignette = ctx.createRadialGradient(640, 330, 380, 640, 330, 860);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(4,4,18,0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, TOP, W, BOTTOM - TOP);
}
