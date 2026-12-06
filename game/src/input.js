// input.js — mouse and keyboard: click a hotspot and Mara walks to it then
// acts; click the floor to walk; verbs by button or keys 1-4; arrows/WASD
// walk, E interacts with the nearest hotspot, H asks for a hint, R restarts.
// One clear job: turning player intent into state changes and sound cues.

import { STAGE, VERBS } from './config.js';
import {
  applyVerbToHotspot, clearProgress, freshState, saveProgress,
  sayHint, selectInventoryItem, walkTo,
} from './state.js';
import { hotspotAt, hotspotById, sceneById } from './world.js';
import { UI } from './render.js';
import { playCue, unlockAudio } from './audio.js';

function toStageCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

function inside(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

export function nearestHotspot(state) {
  let best = null;
  let bestDist = Infinity;
  for (const spot of sceneById(state.scene).hotspots) {
    const dist = Math.abs(spot.standX - state.maraX);
    if (dist < bestDist) { bestDist = dist; best = spot; }
  }
  return best;
}

// Called by main.js when Mara arrives at a queued hotspot.
export function arriveAtPending(state) {
  if (!state.pendingHotspot) return;
  const spot = hotspotById(state.scene, state.pendingHotspot);
  state.pendingHotspot = null;
  if (!spot) return;
  const cue = applyVerbToHotspot(state, spot);
  playCue(cue);
  saveProgress(state);
}

function chooseVerb(state, verbId) {
  state.verb = verbId;
  if (verbId !== 'use') state.selectedItem = null;
  playCue('verb');
}

function handleClick(state, x, y) {
  unlockAudio();
  for (const button of UI.verbButtons) {
    if (inside(button, x, y)) { chooseVerb(state, button.id); return; }
  }
  if (inside(UI.hintButton, x, y)) { sayHint(state); playCue('talk'); return; }
  for (let i = 0; i < UI.inventorySlots.length; i += 1) {
    if (inside(UI.inventorySlots[i], x, y)) {
      const itemId = state.inventory[i];
      if (itemId) { selectInventoryItem(state, itemId); playCue('verb'); }
      return;
    }
  }
  if (y < STAGE.sceneTop || y > STAGE.sceneBottom) return;
  const spot = hotspotAt(state.scene, x, y);
  if (spot) {
    state.pendingHotspot = spot.id;
    walkTo(state, spot.standX);
    if (!state.walking) arriveAtPending(state);
  } else {
    state.pendingHotspot = null;
    walkTo(state, x);
    playCue('step');
  }
  saveProgress(state);
}

export function attachInput(canvas, getState, setState) {
  canvas.addEventListener('pointermove', (event) => {
    const state = getState();
    const { x, y } = toStageCoords(canvas, event);
    state.cursorX = x;
    state.cursorY = y;
    const spot = y >= STAGE.sceneTop && y <= STAGE.sceneBottom
      ? hotspotAt(state.scene, x, y)
      : null;
    state.hoverHotspot = spot ? spot.id : null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const state = getState();
    const { x, y } = toStageCoords(canvas, event);
    state.cursorX = x;
    state.cursorY = y;
    handleClick(state, x, y);
  });

  const held = new Set();
  window.addEventListener('keydown', (event) => {
    const state = getState();
    const key = event.key.toLowerCase();
    unlockAudio();
    const verb = VERBS.find((v) => v.key === key);
    if (verb) { chooseVerb(state, verb.id); return; }
    if (key === 'h') { sayHint(state); playCue('talk'); return; }
    if (key === 'r') {
      clearProgress();
      setState(freshState());
      playCue('door');
      return;
    }
    if (key === 'e') {
      const spot = nearestHotspot(state);
      if (spot) {
        state.pendingHotspot = spot.id;
        walkTo(state, spot.standX);
        if (!state.walking) arriveAtPending(state);
      }
      return;
    }
    if (['arrowleft', 'arrowright', 'a', 'd', 'arrowup', 'arrowdown', 'w', 's'].includes(key)) {
      held.add(key);
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.key.toLowerCase());
  });

  // Held movement keys nudge Mara's walk target every frame.
  return function pollKeyboard(dt) {
    const state = getState();
    const left = held.has('arrowleft') || held.has('a');
    const right = held.has('arrowright') || held.has('d');
    if (left === right) return;
    state.pendingHotspot = null;
    walkTo(state, state.maraX + (right ? 1 : -1) * 360 * Math.max(dt, 1 / 60) * 4);
  };
}
