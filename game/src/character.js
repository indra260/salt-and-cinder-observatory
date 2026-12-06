// character.js — Mara the lantern-keeper's apprentice and Old Tam, painted
// with canvas shapes and animated: walk cycle, lantern sway, idle breathing.
// One clear job: people. Backgrounds live in paint.js.

import { PALETTE, STAGE } from './config.js';

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundedRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

// Warm radial lantern glow, drawn additively over the scene.
export function paintLanternGlow(ctx, x, y, radius, strength) {
  const grad = ctx.createRadialGradient(x, y, 4, x, y, radius);
  grad.addColorStop(0, 'rgba(255, 205, 110,' + (0.55 * strength) + ')');
  grad.addColorStop(0.45, 'rgba(255, 160, 70,' + (0.22 * strength) + ')');
  grad.addColorStop(1, 'rgba(255, 140, 60, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintMara(ctx, state, t) {
  const floorY = STAGE.floorY + 22;
  const x = state.maraX;
  const walking = state.walking;
  const stride = walking ? Math.sin(t * 11) : 0;
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.2) * 1.6;
  const facing = state.maraFacing;

  // Ground shadow and lantern pool of light.
  ellipse(ctx, x, floorY + 6, 44, 10, 'rgba(4,6,20,0.45)');
  const lanternX = x + facing * 34;
  const lanternY = floorY - 86 + Math.sin(t * 3.1) * 3;
  paintLanternGlow(ctx, lanternX, lanternY, 150, 0.9);

  ctx.save();
  ctx.translate(x, floorY - bob);
  ctx.scale(facing, 1);

  // Boots and legs, swinging in a simple walk cycle.
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -62);
  ctx.lineTo(-8 + stride * 20, -4);
  ctx.moveTo(8, -62);
  ctx.lineTo(10 - stride * 20, -4);
  ctx.stroke();
  ellipse(ctx, -8 + stride * 20 + 5, -2, 13, 6, '#1d1828');
  ellipse(ctx, 10 - stride * 20 + 5, -2, 13, 6, '#1d1828');

  // Rust-red keeper's cloak with a darker hem and brass clasp.
  const cloakGrad = ctx.createLinearGradient(0, -150, 0, -40);
  cloakGrad.addColorStop(0, '#c8502f');
  cloakGrad.addColorStop(1, PALETTE.cloakDark);
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-24, -146);
  ctx.quadraticCurveTo(0, -158, 24, -146);
  ctx.quadraticCurveTo(34, -90, 28, -44);
  ctx.quadraticCurveTo(0, -34, -28, -44);
  ctx.quadraticCurveTo(-34, -90, -24, -146);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,190,120,0.35)';
  ctx.beginPath();
  ctx.moveTo(-24, -146);
  ctx.quadraticCurveTo(-8, -154, 2, -150);
  ctx.quadraticCurveTo(-12, -95, -14, -46);
  ctx.quadraticCurveTo(-26, -90, -24, -146);
  ctx.fill();
  ellipse(ctx, 2, -138, 7, 7, PALETTE.brassLight);

  // Satchel strap and satchel (where the inventory lives).
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-16, -142);
  ctx.lineTo(20, -82);
  ctx.stroke();
  roundedRect(ctx, 8, -92, 34, 30, 6, '#7a5230');
  roundedRect(ctx, 8, -92, 34, 12, 6, '#5d3d22');
  ellipse(ctx, 25, -80, 5, 5, PALETTE.brass);

  // Arm reaching forward to carry the lantern.
  ctx.strokeStyle = PALETTE.cloakDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(14, -132);
  ctx.quadraticCurveTo(30, -112, 34, -92 + Math.sin(t * 3.1) * 3);
  ctx.stroke();
  ellipse(ctx, 34, -90 + Math.sin(t * 3.1) * 3, 7, 7, PALETTE.skin);
  // Rear arm swinging against the stride.
  ctx.beginPath();
  ctx.moveTo(-16, -130);
  ctx.quadraticCurveTo(-26, -104, -20 - stride * 12, -78);
  ctx.stroke();

  // Head, hair bun, scarf, and a determined profile.
  ellipse(ctx, 2, -168, 21, 24, PALETTE.skin);
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(-4, -178, 19, Math.PI * 0.9, Math.PI * 1.95);
  ctx.quadraticCurveTo(8, -186, 12, -176);
  ctx.quadraticCurveTo(2, -172, -6, -158);
  ctx.quadraticCurveTo(-20, -158, -22, -170);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, -16, -188, 10, 10, '#3a2418');
  ellipse(ctx, -16, -188, 4, 4, PALETTE.brass);
  roundedRect(ctx, -14, -150, 34, 13, 6, PALETTE.tealGlow);
  ellipse(ctx, 13, -168, 3.2, 4.2, '#241a20');
  ctx.strokeStyle = '#9a5a44';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(12, -156, 6, 0.15 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  ellipse(ctx, 16, -160, 5, 3.4, 'rgba(255,140,110,0.55)');

  ctx.restore();

  // The lantern itself, hanging from her hand with a flickering flame.
  const flicker = 0.85 + Math.sin(t * 13.7) * 0.08 + Math.sin(t * 29.3) * 0.05;
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lanternX, lanternY - 26);
  ctx.lineTo(lanternX, lanternY - 14);
  ctx.stroke();
  roundedRect(ctx, lanternX - 13, lanternY - 15, 26, 34, 5, '#3a2c1c');
  const flameGrad = ctx.createRadialGradient(lanternX, lanternY + 2, 1, lanternX, lanternY + 2, 15);
  flameGrad.addColorStop(0, 'rgba(255,246,200,' + flicker + ')');
  flameGrad.addColorStop(0.6, 'rgba(255,180,80,' + (0.85 * flicker) + ')');
  flameGrad.addColorStop(1, 'rgba(255,120,40,0.15)');
  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.ellipse(lanternX, lanternY + 2, 10, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(lanternX - 13, lanternY - 15, 26, 34);
}

// Old Tam never leaves his post by the bell; he sways like a moored buoy.
export function paintOldTam(ctx, t) {
  const x = 172;
  const floorY = STAGE.floorY + 22;
  const sway = Math.sin(t * 1.4) * 2;
  ellipse(ctx, x, floorY + 6, 42, 10, 'rgba(4,6,20,0.45)');
  paintLanternGlow(ctx, x + 58, floorY - 120, 90, 0.55);

  // Oilskin coat, broad and weatherproof.
  const coatGrad = ctx.createLinearGradient(0, floorY - 160, 0, floorY);
  coatGrad.addColorStop(0, '#c9a13b');
  coatGrad.addColorStop(1, '#8a6a24');
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(x - 34 + sway, floorY - 150);
  ctx.quadraticCurveTo(x, floorY - 166, x + 34 + sway, floorY - 150);
  ctx.quadraticCurveTo(x + 42, floorY - 70, x + 36, floorY - 6);
  ctx.lineTo(x - 36, floorY - 6);
  ctx.quadraticCurveTo(x - 42, floorY - 70, x - 34 + sway, floorY - 150);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,50,16,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + sway, floorY - 148);
  ctx.lineTo(x, floorY - 10);
  ctx.stroke();
  ellipse(ctx, x - 26, floorY - 2, 15, 7, '#241c14');
  ellipse(ctx, x + 26, floorY - 2, 15, 7, '#241c14');

  // Head, white beard, sou'wester hat.
  ellipse(ctx, x + sway, floorY - 178, 22, 25, '#e8b48c');
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(x - 18 + sway, floorY - 168);
  ctx.quadraticCurveTo(x + sway, floorY - 118, x + 18 + sway, floorY - 168);
  ctx.quadraticCurveTo(x + sway, floorY - 152, x - 18 + sway, floorY - 168);
  ctx.fill();
  ellipse(ctx, x - 8 + sway, floorY - 182, 3, 4, '#241a20');
  ellipse(ctx, x + 9 + sway, floorY - 182, 3, 4, '#241a20');
  ellipse(ctx, x + sway, floorY - 196, 38, 10, '#a8842c');
  roundedRect(ctx, x - 24 + sway, floorY - 222, 48, 30, 10, '#c9a13b');

  // Arm holding a small harbour lantern.
  ctx.strokeStyle = '#8a6a24';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 28, floorY - 138);
  ctx.quadraticCurveTo(x + 52, floorY - 128, x + 58, floorY - 108);
  ctx.stroke();
  roundedRect(ctx, x + 46, floorY - 140, 24, 30, 5, '#3a2c1c');
  const flame = ctx.createRadialGradient(x + 58, floorY - 125, 1, x + 58, floorY - 125, 13);
  flame.addColorStop(0, 'rgba(255,246,200,0.95)');
  flame.addColorStop(1, 'rgba(255,120,40,0.15)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(x + 58, floorY - 125, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
}
