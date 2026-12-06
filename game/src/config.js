// config.js — fixed stage geometry, palette, verbs and inventory item catalogue.
// One clear job: constants every other module shares, so layout never drifts.

export const STAGE = {
  width: 1280,
  height: 800,
  titleBarHeight: 50,
  sceneTop: 50,
  sceneBottom: 598,
  dialogueTop: 598,
  dialogueHeight: 72,
  verbBarTop: 670,
  floorY: 548,
  walkMinX: 70,
  walkMaxX: 1210,
};

export const PALETTE = {
  ink: '#10142e',
  deepSea: '#123a5c',
  sea: '#1d5f7a',
  foam: '#bfe8dd',
  brass: '#d9a441',
  brassLight: '#ffd97a',
  lantern: '#ffb84d',
  ember: '#ff7a3c',
  parchment: '#f4e3bb',
  parchmentDim: '#cbb98d',
  tealGlow: '#7fe7d2',
  plum: '#3a2a5e',
  stone: '#4a4a68',
  stoneDark: '#2c2c48',
  wood: '#6b4630',
  woodDark: '#452c1e',
  cloak: '#b8452e',
  cloakDark: '#7e2c1e',
  skin: '#f2c49b',
};

export const VERBS = [
  { id: 'look', label: 'Look', key: '1', icon: 'eye' },
  { id: 'take', label: 'Take', key: '2', icon: 'hand' },
  { id: 'use', label: 'Use', key: '3', icon: 'gear' },
  { id: 'talk', label: 'Talk', key: '4', icon: 'speech' },
];

// Inventory catalogue. The strip starts with exactly two objects: the brass
// key and the oil flask the brief demands be visible in the cover shot.
export const ITEMS = {
  brassKey: {
    id: 'brassKey',
    name: 'Brass Key',
    blurb: 'Warm from your pocket. Teeth like a tiny harbour skyline.',
    icon: 'key',
  },
  oilFlask: {
    id: 'oilFlask',
    name: 'Oil Flask',
    blurb: 'Whale-oil substitute, smells of pine and patience. Full.',
    icon: 'flask',
  },
  emptyFlask: {
    id: 'emptyFlask',
    name: 'Empty Flask',
    blurb: 'Drained into the reservoir. Still smells hopeful.',
    icon: 'flaskEmpty',
  },
  ropeCoil: {
    id: 'ropeCoil',
    name: 'Rope Coil',
    blurb: 'Salt-stiff rope, strong enough to argue with the tide.',
    icon: 'rope',
  },
  crankHandle: {
    id: 'crankHandle',
    name: 'Crank Handle',
    blurb: 'Iron crank, square socket. It wants a winch to turn.',
    icon: 'crank',
  },
  matches: {
    id: 'matches',
    name: 'Matches',
    blurb: 'A dry tin of storm matches. Three left, no pressure.',
    icon: 'matches',
  },
  starChart: {
    id: 'starChart',
    name: 'Star Chart',
    blurb: 'Tonight circled in red: the fleet rides the ebb home.',
    icon: 'chart',
  },
};

export const STARTING_INVENTORY = ['brassKey', 'oilFlask'];

export const SAVE_KEY = 'salt-and-cinder-save-v1';

export const OBJECTIVES = [
  'Unlock the tide gate with the brass key',
  'Enter the workshop through the observatory door',
  'Find a crank handle and storm matches',
  'Fill the brass reservoir with lamp oil',
  'Climb to the lens chamber',
  'Raise the great lens with the winch',
  'Light the great lamp before the fleet returns',
  'The lens is lit — the fleet can find its way home',
];

export const HINTS = [
  'Select Use, then click the Tide Gate. Mara is already carrying the brass key.',
  'The observatory door on the right of the pier is open now. Click it with Use.',
  'Search the workshop: the workbench holds a crank, the shelf holds matches.',
  'Select the Oil Flask in your inventory, then Use it on the Brass Reservoir.',
  'The spiral stairs in the workshop lead up to the lens chamber.',
  'Select the Crank Handle, then Use it on the Winch beside the lens.',
  'Select the Matches, then Use them on the Great Lamp. Oil first, courage second.',
  'You did it. Click New Game (R) to play the night again.',
];

export const WALK_SPEED = 340; // pixels per second along the scene floor

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
