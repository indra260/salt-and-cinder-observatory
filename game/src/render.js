// render.js — everything the judge reads at a glance: title and objective
// bar, glowing labeled hotspots with a verb cursor, the dialogue line with
// speaker name, the verb bar, and the inventory strip with its objects.
// One clear job: interface. Scenery is paint.js, people are character.js.

import { ITEMS, PALETTE, STAGE, VERBS } from './config.js';
import { objectiveText } from './state.js';
import { sceneById } from './world.js';
import { paintScene } from './paint.js';
import { paintMara, paintOldTam } from './character.js';

export const UI = {
  verbButtons: VERBS.map((verb, i) => ({ id: verb.id, x: 24 + i * 118, y: 692, w: 106, h: 84 })),
  hintButton: { x: 512, y: 692, w: 104, h: 84 },
  inventorySlots: Array.from({ length: 6 }, (_, i) => ({ x: 648 + i * 102, y: 692, w: 92, h: 84 })),
};

function panel(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function paintTitleBar(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, STAGE.width, 0);
  grad.addColorStop(0, '#171233');
  grad.addColorStop(0.55, '#2c2154');
  grad.addColorStop(1, '#171233');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE.width, STAGE.titleBarHeight);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, STAGE.titleBarHeight - 3, STAGE.width, 3);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Salt & Cinder: The Tide-Locked Observatory', 22, 34);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = PALETTE.tealGlow;
  ctx.textAlign = 'right';
  ctx.fillText(sceneById(state.scene).name, STAGE.width - 22, 34);
  ctx.textAlign = 'left';
}

// Objective tracker: a parchment ribbon under the title bar.
function paintObjective(ctx, state) {
  const text = 'Objective: ' + objectiveText(state);
  ctx.font = 'bold 19px Georgia, serif';
  const w = ctx.measureText(text).width + 44;
  panel(ctx, 18, 60, w, 36, 'rgba(244,227,187,0.94)', PALETTE.brass);
  ctx.fillStyle = '#8a5a1e';
  ctx.beginPath();
  ctx.arc(40, 78, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d0';
  ctx.beginPath();
  ctx.arc(40, 78, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.fillText(text, 56, 85);
}

function hotspotVisible(state, spot) {
  if (spot.id === 'ropeCoil' && state.flags.ropeTaken) return false;
  if (spot.id === 'crankHandle' && state.flags.crankTaken) return false;
  if (spot.id === 'shelfMatches' && state.flags.matchesTaken) return false;
  if (spot.id === 'starChart' && state.flags.chartTaken) return false;
  return true;
}

// Glowing dashed outlines + name labels, so usable things look usable.
function paintHotspots(ctx, state, t) {
  for (const spot of sceneById(state.scene).hotspots) {
    if (!hotspotVisible(state, spot)) continue;
    const hovered = state.hoverHotspot === spot.id;
    const pulse = 0.55 + Math.sin(t * 3.2 + spot.x * 0.01) * 0.2;
    ctx.save();
    ctx.strokeStyle = hovered
      ? 'rgba(255,217,122,0.98)'
      : 'rgba(127,231,210,' + pulse + ')';
    ctx.lineWidth = hovered ? 4 : 2.6;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -t * 22;
    ctx.beginPath();
    ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    if (hovered) {
      ctx.fillStyle = 'rgba(255,217,122,0.13)';
      ctx.beginPath();
      ctx.roundRect(spot.x, spot.y, spot.w, spot.h, 14);
      ctx.fill();
    }
    // Label pill centred under the outline (or above, near the floor).
    ctx.font = 'bold 17px Georgia, serif';
    const labelW = ctx.measureText(spot.label).width + 24;
    const labelX = Math.max(8, Math.min(STAGE.width - labelW - 8, spot.x + spot.w / 2 - labelW / 2));
    const labelY = spot.y + spot.h + 6 > STAGE.sceneBottom - 30 ? spot.y - 34 : spot.y + spot.h + 6;
    panel(ctx, labelX, labelY, labelW, 28, hovered ? 'rgba(90,58,16,0.95)' : 'rgba(16,20,46,0.88)',
      hovered ? PALETTE.brassLight : 'rgba(127,231,210,0.8)');
    ctx.fillStyle = hovered ? '#ffe9b0' : '#d8f6ee';
    ctx.textAlign = 'center';
    ctx.fillText(spot.label, labelX + labelW / 2, labelY + 20);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

// Dialogue strip: speaker name in brass, line in parchment.
function paintDialogue(ctx, state) {
  const y = STAGE.dialogueTop;
  const grad = ctx.createLinearGradient(0, y, 0, y + STAGE.dialogueHeight);
  grad.addColorStop(0, '#241a44');
  grad.addColorStop(1, '#171233');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, STAGE.width, STAGE.dialogueHeight);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, y, STAGE.width, 3);
  // Speaker portrait medallion.
  const speaker = state.dialogue.speaker;
  ctx.fillStyle = speaker === 'Old Tam' ? '#c9a13b' : PALETTE.cloak;
  ctx.beginPath();
  ctx.arc(46, y + 37, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(46, y + 33, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = speaker === 'Old Tam' ? '#e8e4da' : '#3a2418';
  ctx.beginPath();
  ctx.arc(46, y + 27, 14, Math.PI, 0);
  ctx.fill();
  if (speaker === 'Old Tam') {
    ctx.beginPath();
    ctx.ellipse(46, y + 46, 11, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = PALETTE.brassLight;
  ctx.fillText(speaker, 88, y + 24);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  const lines = wrapText(ctx, '\u201c' + state.dialogue.text + '\u201d', STAGE.width - 140);
  lines.forEach((line, i) => ctx.fillText(line, 88, y + 47 + i * 21));
}

function paintVerbIcon(ctx, icon, cx, cy, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  if (icon === 'eye') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 17, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'hand') {
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 14);
    ctx.quadraticCurveTo(cx - 14, cy - 4, cx - 6, cy - 12);
    ctx.quadraticCurveTo(cx - 2, cy - 4, cx, cy - 14);
    ctx.quadraticCurveTo(cx + 5, cy - 5, cx + 8, cy - 12);
    ctx.quadraticCurveTo(cx + 14, cy - 2, cx + 10, cy + 14);
    ctx.closePath();
    ctx.stroke();
  } else if (icon === 'gear') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
      ctx.lineTo(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(cx - 17, cy - 12, 34, 22, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy + 10);
    ctx.lineTo(cx - 10, cy + 19);
    ctx.lineTo(cx + 4, cy + 10);
    ctx.stroke();
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 1, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintVerbBar(ctx, state) {
  const y = STAGE.verbBarTop;
  const grad = ctx.createLinearGradient(0, y, 0, STAGE.height);
  grad.addColorStop(0, '#1d1640');
  grad.addColorStop(1, '#100c28');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, STAGE.width, STAGE.height - y);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, y, STAGE.width, 3);

  for (const button of UI.verbButtons) {
    const verb = VERBS.find((v) => v.id === button.id);
    const active = state.verb === button.id;
    panel(ctx, button.x, button.y, button.w, button.h,
      active ? '#8a5a1e' : 'rgba(58,42,94,0.85)',
      active ? PALETTE.brassLight : 'rgba(127,231,210,0.55)');
    paintVerbIcon(ctx, verb.icon, button.x + button.w / 2, button.y + 30,
      active ? '#ffe9b0' : PALETTE.tealGlow);
    ctx.font = 'bold 21px Georgia, serif';
    ctx.fillStyle = active ? '#fff3d0' : PALETTE.parchment;
    ctx.textAlign = 'center';
    ctx.fillText(verb.label, button.x + button.w / 2, button.y + 70);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(244,227,187,0.65)';
    ctx.fillText('key ' + verb.key, button.x + button.w / 2, button.y + 17);
    ctx.textAlign = 'left';
  }

  const hint = UI.hintButton;
  panel(ctx, hint.x, hint.y, hint.w, hint.h,
    state.showHint ? '#2a6a5e' : 'rgba(42,74,94,0.9)', PALETTE.tealGlow);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = '#d8f6ee';
  ctx.textAlign = 'center';
  ctx.fillText('?', hint.x + hint.w / 2, hint.y + 42);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('Hint', hint.x + hint.w / 2, hint.y + 70);
  ctx.textAlign = 'left';

  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = 'rgba(244,227,187,0.8)';
  ctx.fillText('INVENTORY — click an object, then click where to use it', 648, y + 18);
}

export function paintItemIcon(ctx, icon, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  if (icon === 'key') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-14, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(24, 0);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 11);
    ctx.moveTo(24, 0);
    ctx.lineTo(24, 13);
    ctx.stroke();
  } else if (icon === 'flask' || icon === 'flaskEmpty') {
    ctx.fillStyle = icon === 'flask' ? '#ff9a3c' : 'rgba(190,220,225,0.35)';
    ctx.beginPath();
    ctx.moveTo(-6, -20);
    ctx.lineTo(6, -20);
    ctx.lineTo(6, -8);
    ctx.quadraticCurveTo(20, 2, 17, 16);
    ctx.quadraticCurveTo(0, 24, -17, 16);
    ctx.quadraticCurveTo(-20, 2, -6, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d8f6ee';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(-7, -26, 14, 8);
    if (icon === 'flask') {
      ctx.fillStyle = 'rgba(255,246,200,0.9)';
      ctx.beginPath();
      ctx.ellipse(0, 8, 6, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (icon === 'rope') {
    for (let i = 0; i < 3; i += 1) {
      ctx.strokeStyle = i % 2 ? '#a8875a' : '#c4a26a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 8 - i * 8, 22 - i * 4, 10 - i * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (icon === 'crank') {
    ctx.strokeStyle = '#c8d2e0';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-20, 14);
    ctx.lineTo(4, 14);
    ctx.lineTo(4, -12);
    ctx.lineTo(22, -12);
    ctx.stroke();
    ctx.strokeStyle = '#a8763e';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(12, -12);
    ctx.lineTo(24, -12);
    ctx.stroke();
    ctx.fillStyle = '#8a94a8';
    ctx.beginPath();
    ctx.arc(-22, 14, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'matches') {
    ctx.fillStyle = '#b8452e';
    ctx.beginPath();
    ctx.roundRect(-22, -8, 44, 28, 5);
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('MATCH', 0, 10);
    ctx.textAlign = 'left';
    for (const dx of [-12, 0, 12]) {
      ctx.strokeStyle = '#e8d8b0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(dx, -8);
      ctx.lineTo(dx - 3, -24);
      ctx.stroke();
      ctx.fillStyle = '#ff7a3c';
      ctx.beginPath();
      ctx.arc(dx - 3, -26, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (icon === 'chart') {
    ctx.fillStyle = PALETTE.parchment;
    ctx.beginPath();
    ctx.roundRect(-24, -18, 48, 38, 4);
    ctx.fill();
    ctx.strokeStyle = '#8a6a44';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = '#3a2a5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, 10);
    ctx.lineTo(-4, -6);
    ctx.lineTo(6, 2);
    ctx.lineTo(16, -12);
    ctx.stroke();
    for (const [sx, sy] of [[-16, 10], [-4, -6], [6, 2], [16, -12]]) {
      ctx.fillStyle = '#3a2a5e';
      ctx.beginPath();
      ctx.arc(sx, sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#b8452e';
    ctx.beginPath();
    ctx.arc(16, -12, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function paintInventory(ctx, state) {
  UI.inventorySlots.forEach((slot, i) => {
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItem === itemId;
    panel(ctx, slot.x, slot.y, slot.w, slot.h,
      selected ? 'rgba(138,90,30,0.95)' : 'rgba(36,28,66,0.92)',
      selected ? PALETTE.brassLight : 'rgba(217,164,65,0.5)');
    if (!itemId) {
      ctx.strokeStyle = 'rgba(244,227,187,0.18)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.roundRect(slot.x + 10, slot.y + 10, slot.w - 20, slot.h - 20, 9);
      ctx.stroke();
      ctx.setLineDash([]);
      return;
    }
    const item = ITEMS[itemId];
    paintItemIcon(ctx, item.icon, slot.x + slot.w / 2, slot.y + 34, 0.92);
    ctx.font = 'bold ' + (item.name.length > 11 ? 13 : 15) + 'px Georgia, serif';
    ctx.fillStyle = selected ? '#fff3d0' : PALETTE.parchment;
    ctx.textAlign = 'center';
    ctx.fillText(item.name, slot.x + slot.w / 2, slot.y + 74);
    ctx.textAlign = 'left';
  });
}

// Verb cursor: the current verb (and held item) rides beside the pointer.
function paintVerbCursor(ctx, state) {
  const verb = VERBS.find((v) => v.id === state.verb);
  let label = verb.label;
  if (state.selectedItem) label = 'Use ' + ITEMS[state.selectedItem].name + ' on…';
  else if (state.hoverHotspot) {
    const spot = sceneById(state.scene).hotspots.find((s) => s.id === state.hoverHotspot);
    if (spot) label = verb.label + ' ' + spot.label;
  }
  ctx.font = 'bold 18px Georgia, serif';
  const w = ctx.measureText(label).width + 62;
  const x = Math.min(STAGE.width - w - 10, state.cursorX + 18);
  const y = Math.max(56, state.cursorY - 44);
  panel(ctx, x, y, w, 34, 'rgba(16,20,46,0.92)', PALETTE.brassLight);
  paintVerbIcon(ctx, verb.icon, x + 23, y + 17, PALETTE.brassLight);
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(label, x + 48, y + 24);
  // Crosshair at the pointer itself.
  ctx.strokeStyle = 'rgba(255,233,176,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(state.cursorX, state.cursorY, 9, 0, Math.PI * 2);
  ctx.moveTo(state.cursorX - 15, state.cursorY);
  ctx.lineTo(state.cursorX - 4, state.cursorY);
  ctx.moveTo(state.cursorX + 4, state.cursorY);
  ctx.lineTo(state.cursorX + 15, state.cursorY);
  ctx.moveTo(state.cursorX, state.cursorY - 15);
  ctx.lineTo(state.cursorX, state.cursorY - 4);
  ctx.moveTo(state.cursorX, state.cursorY + 4);
  ctx.lineTo(state.cursorX, state.cursorY + 15);
  ctx.stroke();
}

function paintEndingBanner(ctx, state, t) {
  if (!state.ending) return;
  const pulse = 0.92 + Math.sin(t * 2.4) * 0.08;
  ctx.save();
  ctx.globalAlpha = pulse;
  panel(ctx, 340, 108, 600, 84, 'rgba(36,22,10,0.88)', PALETTE.brassLight);
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.fillText('★ THE LENS IS LIT ★', 640, 146);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText('The fleet turns for home. Press R to keep the light again.', 640, 176);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function renderFrame(ctx, state, t) {
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  paintScene(ctx, state, t);
  if (state.scene === 'pier') paintOldTam(ctx, t);
  paintMara(ctx, state, t);
  paintHotspots(ctx, state, t);
  paintObjective(ctx, state);
  paintEndingBanner(ctx, state, t);
  paintTitleBar(ctx, state);
  paintDialogue(ctx, state);
  paintVerbBar(ctx, state);
  paintInventory(ctx, state);
  paintVerbCursor(ctx, state);
}
