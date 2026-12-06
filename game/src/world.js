// world.js — the three connected scenes and every labeled hotspot in them.
// One clear job: data. Painting lives in paint.js, rules live in state.js.

export const SCENES = {
  pier: {
    id: 'pier',
    name: 'Salt Pier — Observatory Exterior',
    entryX: 300,
    hotspots: [
      { id: 'oldTam', label: 'Old Tam', x: 118, y: 356, w: 110, h: 190, standX: 262, person: true },
      { id: 'ropeCoil', label: 'Rope Coil', x: 330, y: 486, w: 118, h: 62, standX: 392 },
      { id: 'tideGate', label: 'Tide Gate', x: 560, y: 300, w: 150, h: 248, standX: 535 },
      { id: 'observatoryDoor', label: 'Observatory Door', x: 1012, y: 322, w: 132, h: 226, standX: 985 },
      { id: 'harbourBell', label: 'Harbour Bell', x: 452, y: 250, w: 92, h: 120, standX: 500 },
      { id: 'fleetLights', label: 'Fleet Lights', x: 60, y: 262, w: 320, h: 104, standX: 300 },
      { id: 'greatLensDark', label: 'Dark Great Lens', x: 880, y: 96, w: 190, h: 150, standX: 900 },
    ],
  },
  workshop: {
    id: 'workshop',
    name: 'Keeper\u2019s Workshop',
    entryX: 220,
    hotspots: [
      { id: 'workbench', label: 'Workbench', x: 120, y: 380, w: 300, h: 150, standX: 300 },
      { id: 'crankHandle', label: 'Crank Handle', x: 210, y: 322, w: 130, h: 66, standX: 290 },
      { id: 'shelfMatches', label: 'Shelf & Matches', x: 500, y: 220, w: 210, h: 130, standX: 600 },
      { id: 'reservoir', label: 'Brass Reservoir', x: 790, y: 330, w: 170, h: 200, standX: 770 },
      { id: 'starChart', label: 'Star Chart', x: 282, y: 112, w: 190, h: 150, standX: 380 },
      { id: 'spiralStairs', label: 'Spiral Stairs', x: 1030, y: 210, w: 180, h: 340, standX: 1010 },
      { id: 'pierDoor', label: 'Door to Pier', x: 36, y: 330, w: 96, h: 220, standX: 160 },
    ],
  },
  lens: {
    id: 'lens',
    name: 'Lens Chamber',
    entryX: 260,
    hotspots: [
      { id: 'greatLamp', label: 'Great Lamp', x: 520, y: 300, w: 240, h: 190, standX: 500 },
      { id: 'winch', label: 'Winch', x: 830, y: 360, w: 170, h: 170, standX: 815 },
      { id: 'greatLens', label: 'Great Lens', x: 470, y: 82, w: 340, h: 198, standX: 640 },
      { id: 'galleryWindow', label: 'Gallery Window', x: 90, y: 130, w: 240, h: 250, standX: 330 },
      { id: 'logbook', label: 'Keeper\u2019s Logbook', x: 160, y: 430, w: 180, h: 90, standX: 360 },
      { id: 'stairsDown', label: 'Stairs Down', x: 1070, y: 300, w: 150, h: 250, standX: 1050 },
      { id: 'copperPipes', label: 'Copper Pipes', x: 900, y: 120, w: 260, h: 150, standX: 940 },
    ],
  },
};

export const SCENE_ORDER = ['pier', 'workshop', 'lens'];

export function sceneById(id) {
  return SCENES[id] || SCENES.pier;
}

export function hotspotAt(sceneId, x, y) {
  const spots = sceneById(sceneId).hotspots;
  // Smallest box wins, so the crank on the workbench beats the workbench.
  let best = null;
  for (const spot of spots) {
    const inside = x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h;
    if (inside && (!best || spot.w * spot.h < best.w * best.h)) best = spot;
  }
  return best;
}

export function hotspotById(sceneId, id) {
  return sceneById(sceneId).hotspots.find((spot) => spot.id === id) || null;
}

// Dialogue lines: speaker + text. Mara is the apprentice; Old Tam keeps the
// pier and the exposition. Every interaction answers in a named voice.
export const LINES = {
  intro: ['Mara', 'Tide\u2019s locked the observatory dark, and the fleet rides home on the ebb. Key first, Mara. Then light.'],
  tamTalk1: ['Old Tam', 'Keeper\u2019s taken ill, lens is cold, and the fleet\u2019s out past the reef. You\u2019re the light tonight, apprentice.'],
  tamTalk2: ['Old Tam', 'Brass key opens the tide gate. Oil in the reservoir, crank on the winch, match to the lamp. In that order, mind.'],
  tamTalk3: ['Old Tam', 'I\u2019ll keep the bell quiet till your lens sings. Go on — the sea\u2019s listening.'],
  tamLook: ['Mara', 'Old Tam: forty years of storms in one oilskin coat.'],
  ropeTake: ['Mara', 'Salt-stiff and strong. Into the satchel it goes.'],
  ropeLook: ['Mara', 'A coil of pier rope, tarred against the weather.'],
  gateLocked: ['Mara', 'Locked fast. The brass key in my satchel should argue it open.'],
  gateUnlock: ['Mara', 'There — tumblers like gulls settling. The tide gate is open.'],
  gateLook: ['Mara', 'Iron bars, green with salt. Beyond it, the observatory door.'],
  doorLocked: ['Mara', 'The door won\u2019t budge while the tide gate bars the way.'],
  doorEnter: ['Mara', 'Workshop smells of pine oil and old starlight.'],
  bellRing: ['Old Tam', 'Easy with that bell! Save the ringing for when the fleet sees your light.'],
  bellLook: ['Mara', 'The harbour bell. One ring for fog, two for home.'],
  fleetLook: ['Mara', 'Seven lanterns past the reef, waiting on one light: mine.'],
  lensDarkLook: ['Mara', 'The great lens, dark as a held breath. Not for long.'],
  benchLook: ['Mara', 'Tools laid out like cutlery for giants. The keeper is tidy even ill.'],
  crankTake: ['Mara', 'Crank handle — square socket, iron heft. The winch will love this.'],
  crankLook: ['Mara', 'A crank handle resting on the workbench.'],
  matchesTake: ['Mara', 'Storm matches, dry as kindling. Three chances to be brave.'],
  matchesLook: ['Mara', 'Jars, twine, and a tin of storm matches on the shelf.'],
  reservoirLook: ['Mara', 'The brass reservoir feeds the great lamp above. Empty, by the echo.'],
  reservoirFill: ['Mara', 'Oil glugs down like the reservoir was thirsty. Lamp\u2019s fed.'],
  reservoirFull: ['Mara', 'Full and gleaming. It hums a little, or that\u2019s me.'],
  chartTake: ['Mara', 'Tonight circled red. I\u2019ll carry the sky with me.'],
  chartLook: ['Mara', 'Star chart: the fleet\u2019s road home, drawn in silver ink.'],
  stairsUp: ['Mara', 'Up we go. Mind the third step — it sings.'],
  stairsDown: ['Mara', 'Down to the workshop, then.'],
  pierDoor: ['Mara', 'Back out to the salt and the waiting sea.'],
  lampLook: ['Mara', 'The great lamp, cold wick, patient brass.'],
  lampNoOil: ['Mara', 'A match on a dry wick is just a sigh. Oil first — the reservoir below.'],
  lampNoRaise: ['Mara', 'The lens sits low in its cradle. Crank the winch to raise it first.'],
  lampLit: ['Mara', 'Catch… catch… YES. Burn, you beautiful borrowed sun.'],
  winchLook: ['Mara', 'The winch raises the lens into the gallery. Its crank is missing.'],
  winchCrank: ['Mara', 'Heave — gears groan, chains sing, and the lens rises to meet the night.'],
  winchDone: ['Mara', 'Lens raised and locked. All it needs now is fire.'],
  lensLook: ['Mara', 'A hundred prisms holding their breath.'],
  windowLook: ['Mara', 'Through the gallery glass: reef, fleet, and all that dark water.'],
  logbookLook: ['Mara', '\u201cLight kept, whatever the weather.\u201d — every keeper, every night.'],
  pipesLook: ['Mara', 'Copper pipes carry oil from the reservoir to the lamp. Warm already.'],
  ending: ['Old Tam', 'THERE she is! Lens lit, fleet turning for home — Mara, you kept the light!'],
  nothingTake: ['Mara', 'That stays where it is. The keeper would know.'],
  nothingTalk: ['Mara', 'It declines to answer. Fair enough.'],
  wrongItem: ['Mara', 'That combination belongs in a much stranger story.'],
  hintPrefix: ['Mara', 'Think, Mara: '],
  ropeUse: ['Mara', 'The rope is for emergencies. This is merely a dark observatory and a waiting fleet.'],
};
