// Lamplight — The Keeper of Greywidow Light.
// Shared constants: canvas size, timing, palette, items, hotspots and dialogue.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const FLOOR_QUARTERS = 560;
export const FLOOR_LAMP = 580;
export const WALK_SPEED = 260;

export const COLORS = {
  ink: '#10141c',
  wall: '#2b2620',
  wallDark: '#211d18',
  wood: '#5a3d24',
  woodDark: '#3d2a18',
  woodLight: '#7a5a34',
  brass: '#c9a227',
  brassDark: '#8a6d1c',
  brassLight: '#f2d06b',
  glass: '#9fd8e8',
  sea: '#0e2a3d',
  seaDark: '#081826',
  storm: '#1a2433',
  lampGlow: '#ffd97a',
  cream: '#f4ead2',
  parchment: '#e8d9b0',
  red: '#c0392b',
  green: '#27ae60',
  blue: '#2471a3',
  amber: '#e67e22',
  cat: '#8a7a5a',
  coat: '#232a35',
  coatLight: '#38445a',
  skin: '#e8b98a',
  hat: '#1a1e26',
};

// Items the keeper can carry. icon is the inventory drawing key.
export const ITEMS = {
  'brass-key': { name: 'Brass Key', icon: 'key', blurb: 'Cold as the sea. Opens the lamp-room door.' },
  'oil-can': { name: 'Oil Can', icon: 'can', blurb: 'Heavy and full. It sloshes like the sea in a bottle.' },
  matches: { name: 'Matches', icon: 'matches', blurb: 'Dry as tinder. The strike strip is worn, but it will do.' },
};

// Hotspot layout. rect is [x, y, w, h] in game space; standX is where Tomas
// stands to use it. kind: take | talk | examine | use | door | travel | prism.
export const HOTSPOTS = {
  quarters: [
    { id: 'logbook', label: 'Logbook', rect: [360, 330, 110, 45], standX: 415, kind: 'examine' },
    { id: 'drawer', label: 'Desk drawer', rect: [400, 420, 100, 60], standX: 450, kind: 'take' },
    { id: 'matches', label: 'Matches', rect: [120, 238, 80, 62], standX: 160, kind: 'take' },
    { id: 'radio', label: 'Radio', rect: [858, 378, 95, 62], standX: 905, kind: 'talk' },
    { id: 'cat', label: 'Miso the cat', rect: [638, 556, 105, 62], standX: 690, kind: 'talk' },
    { id: 'window', label: 'Storm window', rect: [560, 110, 320, 180], standX: 720, kind: 'examine' },
    { id: 'oilcan', label: 'Oil can', rect: [955, 512, 55, 48], standX: 982, kind: 'take' },
    { id: 'door', label: 'Lamp-room door', rect: [1020, 170, 160, 390], standX: 1100, kind: 'door' },
  ],
  lamp: [
    { id: 'prism-blue', label: 'Blue prism', rect: [612, 167, 56, 56], standX: 640, kind: 'prism', prism: 'blue' },
    { id: 'prism-amber', label: 'Amber prism', rect: [472, 297, 56, 56], standX: 500, kind: 'prism', prism: 'amber' },
    { id: 'prism-green', label: 'Green prism', rect: [752, 297, 56, 56], standX: 780, kind: 'prism', prism: 'green' },
    { id: 'filler', label: 'Oil filler', rect: [608, 453, 64, 40], standX: 640, kind: 'use' },
    { id: 'lamp', label: 'The great lamp', rect: [556, 215, 168, 280], standX: 640, kind: 'use' },
    { id: 'crank', label: 'Lens crank', rect: [118, 378, 84, 92], standX: 160, kind: 'examine' },
    { id: 'bellrope', label: 'Fog bell rope', rect: [1168, 250, 54, 220], standX: 1195, kind: 'examine' },
    { id: 'stairs', label: 'Stairs down', rect: [60, 470, 160, 110], standX: 140, kind: 'travel' },
  ],
};

export const PRISM_ORDER = ['amber', 'green', 'blue'];
export const PRISM_COLORS = { amber: '#e67e22', green: '#27ae60', blue: '#2471a3' };
export const PRISM_NAMES = { amber: 'Amber prism', green: 'Green prism', blue: 'Blue prism' };

// Every dialogue line in the game, keyed by situation. The radio keeper
// remembers what Tomas has done: each milestone changes what he says.
export const LINES = {
  intro: {
    speaker: 'Tomas Hale',
    text: "Storm's coming in off the strait. If Greywidow stays dark tonight, ships will find the rocks instead of the harbour.",
  },
  logbook: {
    speaker: 'Logbook',
    text: "In the old keeper's hand: 'Prisms slipped again. Turn them in the order of the sunset — amber, then green, then blue. And never light her dry.'",
  },
  logbookAgain: {
    speaker: 'Logbook',
    text: "'Amber, then green, then blue. And never light her dry.' The ink is faded, but the warning is not.",
  },
  drawerKey: {
    speaker: 'Tomas Hale',
    text: 'Inside the drawer: the brass key to the lamp room, cold as the sea. The old keeper never trusted his own memory.',
  },
  drawerEmpty: {
    speaker: 'Tomas Hale',
    text: 'Only dust and a pencil stub now.',
  },
  matchesTake: {
    speaker: 'Tomas Hale',
    text: 'A box of matches, dry as tinder. The strike strip is worn, but it will do.',
  },
  oilTake: {
    speaker: 'Tomas Hale',
    text: 'The oil can, heavy and full. It sloshes like the sea in a bottle.',
  },
  radioStart: {
    speaker: 'Harbourmaster (radio)',
    text: "Greywidow, do you copy? The barometer's falling off the table. Light that lamp, Tomas.",
  },
  radioLog: {
    speaker: 'Harbourmaster (radio)',
    text: "The old keeper's log? Sunset order, Tomas — amber, green, blue. Don't rush the prisms.",
  },
  radioFueled: {
    speaker: 'Harbourmaster (radio)',
    text: 'I can see her flicker from the harbour wall. Nearly there, keeper!',
  },
  radioAligned: {
    speaker: 'Harbourmaster (radio)',
    text: "That's the prisms singing true. Now the flame — light her!",
  },
  radioWon: {
    speaker: 'Harbourmaster (radio)',
    text: 'There she is! The whole coast can see Greywidow tonight. Well kept, Tomas.',
  },
  catFirst: {
    speaker: 'Miso the cat',
    text: 'Miso opens one eye, judges you, and goes back to sleep.',
  },
  catWon: {
    speaker: 'Miso the cat',
    text: 'Miso purrs against the warm glass, unimpressed and entirely pleased.',
  },
  window: {
    speaker: 'Tomas Hale',
    text: 'Rain hammers the glass. Beyond it the strait is black as spilled ink — no lights out there at all.',
  },
  doorLocked: {
    speaker: 'Tomas Hale',
    text: 'Locked. The brass key is in the desk drawer — the old keeper never trusted his own memory.',
  },
  doorUnlocked: {
    speaker: 'Tomas Hale',
    text: 'The key turns with a clunk. Cold air and the smell of brass rush down the stairs.',
  },
  doorOpen: {
    speaker: 'Tomas Hale',
    text: 'Up the stairs — the lamp room waits.',
  },
  fillerDry: {
    speaker: 'Tomas Hale',
    text: 'The filler cap, brass and stiff. The lamp is dry as a bone.',
  },
  fillerFuel: {
    speaker: 'Tomas Hale',
    text: 'You pour the oil in, slow and steady. The lamp drinks it down.',
  },
  lampDry: {
    speaker: 'Tomas Hale',
    text: 'The great lamp stands dark, its glass cold. She needs oil first — and the prisms true.',
  },
  lampUnaligned: {
    speaker: 'Tomas Hale',
    text: 'The lamp is full, but the prisms are out of true. Turn them in sunset order.',
  },
  lampNoMatch: {
    speaker: 'Tomas Hale',
    text: 'Prisms true, lamp full. All she needs now is a flame — the matches are on the mantel, downstairs.',
  },
  prismAmber: {
    speaker: 'Tomas Hale',
    text: 'The amber prism clicks into true, catching the grey light.',
  },
  prismGreen: {
    speaker: 'Tomas Hale',
    text: 'The green prism clicks into true, steady as a held breath.',
  },
  prismBlue: {
    speaker: 'Tomas Hale',
    text: 'The blue prism clicks into true. The three of them hum together, low and sweet.',
  },
  prismWrong: {
    speaker: 'Tomas Hale',
    text: 'A dull clunk — the prisms fall out of true again. Sunset order, the logbook said.',
  },
  prismDone: {
    speaker: 'Tomas Hale',
    text: 'The prisms are already true, humming low and sweet.',
  },
  crank: {
    speaker: 'Tomas Hale',
    text: 'The crank turns the lens housing with a slow, oiled groan.',
  },
  bell: {
    speaker: 'Tomas Hale',
    text: 'The fog bell tolls once, low and long, out over the water.',
  },
  wrongItem: {
    speaker: 'Tomas Hale',
    text: "That won't work here.",
  },
  hintStart: {
    speaker: 'Tomas Hale',
    text: 'Start with the logbook. The old keeper wrote everything down — he never trusted his own memory, either.',
  },
  hintKey: {
    speaker: 'Tomas Hale',
    text: 'The lamp room is up those stairs. The lamp needs oil, and the prisms need turning.',
  },
  hintFuel: {
    speaker: 'Tomas Hale',
    text: "Oil's in. Now the prisms — sunset order. Amber, green, blue.",
  },
  hintLight: {
    speaker: 'Tomas Hale',
    text: 'Prisms true. Strike a match and light her.',
  },
  win: {
    speaker: 'Greywidow Light',
    text: 'THE LIGHT IS LIT. The beam sweeps the strait, and the coast is safe tonight.',
  },
};
