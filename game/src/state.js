// state.js — game state, the puzzle chain, saving, and objective tracking.
// One clear job: rules. No painting, no DOM beyond localStorage.

import { HINTS, ITEMS, OBJECTIVES, SAVE_KEY, STARTING_INVENTORY, STAGE, WALK_SPEED } from './config.js';
import { LINES, sceneById } from './world.js';

export function freshState() {
  return {
    scene: 'pier',
    verb: 'look',
    selectedItem: null,
    inventory: [...STARTING_INVENTORY],
    flags: {
      gateOpen: false,
      enteredWorkshop: false,
      enteredLens: false,
      ropeTaken: false,
      crankTaken: false,
      matchesTaken: false,
      chartTaken: false,
      reservoirFilled: false,
      lensRaised: false,
      lampLit: false,
      tamTalks: 0,
    },
    maraX: 300,
    maraTargetX: 300,
    maraFacing: 1,
    walking: false,
    pendingHotspot: null,
    dialogue: { speaker: LINES.intro[0], text: LINES.intro[1] },
    hoverHotspot: null,
    cursorX: 640,
    cursorY: 360,
    showHint: false,
    ending: false,
    moves: 0,
  };
}

export function say(state, lineKey) {
  const line = LINES[lineKey] || LINES.nothingTalk;
  state.dialogue = { speaker: line[0], text: line[1] };
  return state.dialogue;
}

export function sayHint(state) {
  const stage = objectiveStage(state);
  state.dialogue = { speaker: 'Mara', text: 'Think, Mara: ' + HINTS[stage] };
  state.showHint = true;
}

export function objectiveStage(state) {
  const f = state.flags;
  if (f.lampLit) return 7;
  if (f.lensRaised) return 6;
  if (f.enteredLens) return 5;
  if (f.reservoirFilled) return 4;
  if (f.crankTaken && f.matchesTaken) return 3;
  if (f.enteredWorkshop) return 2;
  if (f.gateOpen) return 1;
  return 0;
}

export function objectiveText(state) {
  return OBJECTIVES[objectiveStage(state)];
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function selectInventoryItem(state, id) {
  if (!hasItem(state, id)) return;
  state.selectedItem = state.selectedItem === id ? null : id;
  if (state.selectedItem) {
    state.verb = 'use';
    state.dialogue = { speaker: 'Mara', text: ITEMS[id].name + ' — ' + ITEMS[id].blurb };
  }
}

function goToScene(state, sceneId, lineKey) {
  state.scene = sceneId;
  state.maraX = sceneById(sceneId).entryX;
  state.maraTargetX = state.maraX;
  state.walking = false;
  state.pendingHotspot = null;
  if (sceneId === 'workshop') state.flags.enteredWorkshop = true;
  if (sceneId === 'lens') state.flags.enteredLens = true;
  say(state, lineKey);
}

// The heart of the game: one verb applied to one hotspot, with the selected
// inventory item when the verb is Use. Returns a sound cue name for audio.js.
export function applyVerbToHotspot(state, hotspot) {
  const verb = state.verb;
  const item = state.selectedItem;
  const f = state.flags;
  state.moves += 1;
  state.showHint = false;

  if (verb === 'talk') return talkTo(state, hotspot.id);
  if (verb === 'take') return takeFrom(state, hotspot.id);
  if (verb === 'look') return lookAt(state, hotspot.id);
  return useOn(state, hotspot.id, item);
}

function talkTo(state, id) {
  if (id === 'oldTam') {
    state.flags.tamTalks += 1;
    const keys = ['tamTalk1', 'tamTalk2', 'tamTalk3'];
    say(state, keys[Math.min(state.flags.tamTalks - 1, 2)]);
    return 'talk';
  }
  if (id === 'harbourBell') { say(state, 'bellRing'); return 'bell'; }
  say(state, 'nothingTalk');
  return 'soft';
}

function takeFrom(state, id) {
  const f = state.flags;
  if (id === 'ropeCoil' && !f.ropeTaken) {
    f.ropeTaken = true; giveItem(state, 'ropeCoil'); say(state, 'ropeTake'); return 'pickup';
  }
  if (id === 'crankHandle' && !f.crankTaken) {
    f.crankTaken = true; giveItem(state, 'crankHandle'); say(state, 'crankTake'); return 'pickup';
  }
  if (id === 'shelfMatches' && !f.matchesTaken) {
    f.matchesTaken = true; giveItem(state, 'matches'); say(state, 'matchesTake'); return 'pickup';
  }
  if (id === 'starChart' && !f.chartTaken) {
    f.chartTaken = true; giveItem(state, 'starChart'); say(state, 'chartTake'); return 'pickup';
  }
  say(state, 'nothingTake');
  return 'soft';
}

const LOOK_LINES = {
  oldTam: 'tamLook', ropeCoil: 'ropeLook', tideGate: 'gateLook',
  harbourBell: 'bellLook', fleetLights: 'fleetLook', greatLensDark: 'lensDarkLook',
  workbench: 'benchLook', crankHandle: 'crankLook', shelfMatches: 'matchesLook',
  starChart: 'chartLook', greatLamp: 'lampLook', winch: 'winchLook',
  greatLens: 'lensLook', galleryWindow: 'windowLook', logbook: 'logbookLook',
  copperPipes: 'pipesLook',
};

function lookAt(state, id) {
  if (id === 'tideGate') say(state, state.flags.gateOpen ? 'gateLook' : 'gateLocked');
  else if (id === 'reservoir') say(state, state.flags.reservoirFilled ? 'reservoirFull' : 'reservoirLook');
  else if (id === 'observatoryDoor') say(state, state.flags.gateOpen ? 'doorEnter' : 'doorLocked');
  else say(state, LOOK_LINES[id] || 'nothingTalk');
  return 'soft';
}

function useOn(state, id, item) {
  const f = state.flags;
  // The puzzle chain, in order: key -> gate, oil -> reservoir,
  // crank -> winch, matches -> lamp. Doors and stairs are plain Use.
  if (id === 'tideGate') {
    if (f.gateOpen) { say(state, 'gateLook'); return 'soft'; }
    if (item === 'brassKey' || hasItem(state, 'brassKey')) {
      f.gateOpen = true; say(state, 'gateUnlock'); return 'unlock';
    }
    say(state, 'gateLocked'); return 'locked';
  }
  if (id === 'observatoryDoor') {
    if (!f.gateOpen) { say(state, 'doorLocked'); return 'locked'; }
    goToScene(state, 'workshop', 'doorEnter'); return 'door';
  }
  if (id === 'pierDoor') { goToScene(state, 'pier', 'pierDoor'); return 'door'; }
  if (id === 'spiralStairs') { goToScene(state, 'lens', 'stairsUp'); return 'door'; }
  if (id === 'stairsDown') { goToScene(state, 'workshop', 'stairsDown'); return 'door'; }
  if (id === 'reservoir') {
    if (f.reservoirFilled) { say(state, 'reservoirFull'); return 'soft'; }
    if (item === 'oilFlask' || hasItem(state, 'oilFlask')) {
      f.reservoirFilled = true;
      removeItem(state, 'oilFlask');
      giveItem(state, 'emptyFlask');
      say(state, 'reservoirFill'); return 'pour';
    }
    say(state, 'reservoirLook'); return 'soft';
  }
  if (id === 'winch') {
    if (f.lensRaised) { say(state, 'winchDone'); return 'soft'; }
    if (item === 'crankHandle' || hasItem(state, 'crankHandle')) {
      f.lensRaised = true; say(state, 'winchCrank'); return 'crank';
    }
    say(state, 'winchLook'); return 'locked';
  }
  if (id === 'greatLamp' || id === 'greatLens') {
    if (f.lampLit) { say(state, 'ending'); return 'soft'; }
    if (!f.reservoirFilled) { say(state, 'lampNoOil'); return 'locked'; }
    if (!f.lensRaised) { say(state, 'lampNoRaise'); return 'locked'; }
    if (item === 'matches' || hasItem(state, 'matches')) {
      f.lampLit = true;
      state.ending = true;
      say(state, 'lampLit');
      return 'ignite';
    }
    say(state, 'lampLook'); return 'soft';
  }
  if (id === 'harbourBell') { say(state, 'bellRing'); return 'bell'; }
  if (item) { say(state, 'wrongItem'); return 'soft'; }
  return lookAt(state, id);
}

// Walking: Mara strides toward her target on the scene floor line.
export function stepWalker(state, dt) {
  const dx = state.maraTargetX - state.maraX;
  if (Math.abs(dx) < 4) {
    state.maraX = state.maraTargetX;
    const arrived = state.walking;
    state.walking = false;
    return arrived;
  }
  state.walking = true;
  state.maraFacing = dx > 0 ? 1 : -1;
  state.maraX += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
  return false;
}

export function walkTo(state, x) {
  const clamped = Math.max(STAGE.walkMinX, Math.min(STAGE.walkMaxX, x));
  state.maraTargetX = clamped;
  state.walking = Math.abs(clamped - state.maraX) >= 4;
  if (state.walking) state.maraFacing = clamped > state.maraX ? 1 : -1;
}

export function saveProgress(state) {
  try {
    const data = {
      scene: state.scene, verb: state.verb, inventory: state.inventory,
      flags: state.flags, maraX: state.maraX, ending: state.ending,
      dialogue: state.dialogue, moves: state.moves,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (err) {
    // Private mode or a full store: the game plays on unsaved.
  }
}

export function loadProgress(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !data.flags) return false;
    state.scene = sceneById(data.scene).id;
    state.verb = data.verb || 'look';
    state.inventory = Array.isArray(data.inventory) ? data.inventory.filter((id) => ITEMS[id]) : [...STARTING_INVENTORY];
    Object.assign(state.flags, data.flags);
    state.maraX = typeof data.maraX === 'number' ? data.maraX : 300;
    state.maraTargetX = state.maraX;
    state.ending = Boolean(data.ending);
    if (data.dialogue) state.dialogue = data.dialogue;
    state.moves = data.moves || 0;
    return true;
  } catch (err) {
    return false;
  }
}

export function clearProgress() {
  try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* unsaved anyway */ }
}

// Deterministic staging for screenshots (?shot=cover|workshop|lens|ending):
// a real state of the real game, reached by setting the same flags play sets.
export function stageShot(state, shot) {
  if (shot === 'cover' || shot === 'pier') {
    state.scene = 'pier'; state.maraX = 408; state.maraTargetX = 408;
    state.verb = 'use'; state.selectedItem = 'brassKey';
    state.hoverHotspot = 'tideGate'; state.cursorX = 635; state.cursorY = 428;
    say(state, 'intro');
  } else if (shot === 'workshop') {
    state.scene = 'workshop'; state.maraX = 705; state.maraTargetX = 705;
    state.flags.gateOpen = true; state.flags.enteredWorkshop = true;
    state.verb = 'take'; state.hoverHotspot = 'crankHandle';
    state.cursorX = 275; state.cursorY = 352;
    state.dialogue = { speaker: 'Mara', text: 'Crank on the bench, matches on the shelf, reservoir thirsty. One thing at a time.' };
  } else if (shot === 'lens') {
    state.scene = 'lens'; state.maraX = 500; state.maraTargetX = 500;
    Object.assign(state.flags, { gateOpen: true, enteredWorkshop: true, enteredLens: true, crankTaken: true, matchesTaken: true, reservoirFilled: true, lensRaised: true });
    state.inventory = ['brassKey', 'emptyFlask', 'crankHandle', 'matches'];
    state.verb = 'use'; state.selectedItem = 'matches'; state.hoverHotspot = 'greatLamp';
    state.cursorX = 688; state.cursorY = 438;
    state.dialogue = { speaker: 'Mara', text: 'Oil below, lens raised, match in hand. Fleet, look up.' };
  } else if (shot === 'ending') {
    state.scene = 'lens'; state.maraX = 500; state.maraTargetX = 500;
    Object.assign(state.flags, { gateOpen: true, enteredWorkshop: true, enteredLens: true, crankTaken: true, matchesTaken: true, reservoirFilled: true, lensRaised: true, lampLit: true });
    state.inventory = ['brassKey', 'emptyFlask', 'crankHandle', 'matches'];
    state.ending = true; state.verb = 'look'; state.hoverHotspot = 'greatLens';
    state.cursorX = 742; state.cursorY = 252;
    say(state, 'ending');
  }
  state.walking = false;
  return state;
}
