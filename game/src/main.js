// main.js — boot, the animation loop, save/load, and deterministic
// screenshot staging via ?shot=cover|workshop|lens|ending.
// One clear job: wiring. Rules, painting and input live in their modules.

import { freshState, loadProgress, saveProgress, stageShot, stepWalker } from './state.js';
import { renderFrame } from './render.js';
import { arriveAtPending, attachInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

let state = freshState();
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot') || (window.location.hash.match(/scene=(\w+)/) || [])[1];

if (shot) {
  // Screenshot staging: a real state of the real game, clock frozen so the
  // render is identical every time. No save is read or written.
  const staged = { cover: 'cover', pier: 'cover', workshop: 'workshop', lens: 'lens', ending: 'ending' }[shot];
  if (staged) stageShot(state, staged);
} else {
  loadProgress(state);
}

let lastDialogue = '';
function announceDialogue() {
  const text = state.dialogue.speaker + ': ' + state.dialogue.text;
  if (text !== lastDialogue) {
    lastDialogue = text;
    if (statusLine) statusLine.textContent = text;
  }
}

const pollKeyboard = attachInput(
  canvas,
  () => state,
  (next) => { state = next; saveProgress(state); },
);

let lastTime = performance.now();
let elapsed = shot ? 2.5 : 0;
let saveTimer = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shot) {
    elapsed += dt;
    pollKeyboard(dt);
    const arrived = stepWalker(state, dt);
    if (arrived) arriveAtPending(state);
    saveTimer += dt;
    if (saveTimer > 4) {
      saveTimer = 0;
      saveProgress(state);
    }
  }
  renderFrame(ctx, state, elapsed);
  announceDialogue();
  requestAnimationFrame(frame);
}

renderFrame(ctx, state, elapsed);
announceDialogue();
requestAnimationFrame(frame);

// Exposed read-only for the scripted puzzle-chain test and curious keepers.
window.saltAndCinder = {
  getState: () => state,
};
