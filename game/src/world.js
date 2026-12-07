// Lamplight — the world: scenes, hotspots, inventory, puzzles, dialogue.
// Tomas walks to what you click, then the action answers: walking and using
// happen together, never one without the other.
import {
  FLOOR_LAMP, FLOOR_QUARTERS, HOTSPOTS, ITEMS, LINES, PRISM_ORDER,
  WALK_SPEED, WIDTH,
} from './config.js';

const TYPE_SPEED = 48; // dialogue characters per second

function sayLine(state, line) {
  state.dialogue = { speaker: line.speaker, text: line.text, shown: 0, done: false };
}

function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function createWorld(random) {
  const state = {
    scene: 'quarters',
    tomas: { x: 300, dir: 1, walking: false, targetX: null, pending: null, bob: 0 },
    inventory: [],
    selected: null,
    flags: {
      logRead: false, keyTaken: false, doorUnlocked: false, oilTaken: false,
      matchesTaken: false, fueled: false, prisms: { amber: false, green: false, blue: false },
      prismStep: 0, lit: false, bellRung: false,
    },
    dialogue: null,
    hover: null,
    mouse: { x: -1, y: -1 },
    time: 0,
    clicks: 0,
    hints: 0,
    won: false,
    winTime: 0,
    beamAngle: -0.6,
    instant: false,
    lastEvent: null,
    rain: [],
  };

  for (let i = 0; i < 70; i += 1) {
    state.rain.push({
      x: random() * WIDTH, y: random() * 720, len: 10 + random() * 14, speed: 420 + random() * 260,
    });
  }

  function floorY() {
    return state.scene === 'lamp' ? FLOOR_LAMP : FLOOR_QUARTERS;
  }

  function reset() {
    state.scene = 'quarters';
    state.tomas = { x: 300, dir: 1, walking: false, targetX: null, pending: null, bob: 0 };
    state.inventory = [];
    state.selected = null;
    state.flags = {
      logRead: false, keyTaken: false, doorUnlocked: false, oilTaken: false,
      matchesTaken: false, fueled: false, prisms: { amber: false, green: false, blue: false },
      prismStep: 0, lit: false, bellRung: false,
    };
    state.dialogue = null;
    state.hover = null;
    state.time = 0;
    state.clicks = 0;
    state.hints = 0;
    state.won = false;
    state.winTime = 0;
    state.beamAngle = -0.6;
    sayLine(state, LINES.intro);
  }

  function hotspots() {
    return HOTSPOTS[state.scene];
  }

  function hotspotAt(x, y) {
    // Tomas himself is clickable, for hints.
    const t = state.tomas;
    if (x >= t.x - 28 && x <= t.x + 28 && y >= floorY() - 92 && y <= floorY() + 4) {
      return { id: 'tomas', label: 'Tomas Hale', kind: 'hint', standX: t.x };
    }
    for (const h of hotspots()) {
      const [hx, hy, hw, hh] = h.rect;
      if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
    }
    return null;
  }

  function hoverAt(x, y) {
    state.mouse = { x, y };
    state.hover = hotspotAt(x, y);
    return state.hover;
  }

  function walkTo(x, pending) {
    const t = state.tomas;
    t.targetX = Math.max(70, Math.min(WIDTH - 70, x));
    t.pending = pending;
    if (state.instant) {
      t.x = t.targetX;
      t.walking = false;
      t.targetX = null;
      const p = t.pending;
      t.pending = null;
      if (p) runPending(p);
    } else {
      t.walking = true;
    }
  }

  function clickAt(x, y) {
    if (state.won) return;
    // A line still typing out: the click finishes it instead of acting.
    if (state.dialogue && !state.dialogue.done) {
      state.dialogue.shown = state.dialogue.text.length;
      state.dialogue.done = true;
      return;
    }
    state.clicks += 1;
    const h = hotspotAt(x, y);
    if (h) {
      walkTo(h.standX, { kind: 'hotspot', id: h.id });
      return;
    }
    // Empty floor: just walk there.
    if (y > floorY() - 120) walkTo(x, null);
  }

  function selectItem(id) {
    state.selected = state.selected === id ? null : id;
  }

  function useSelectedOn(hotspot) {
    const item = state.selected;
    if (!item) return false;
    if (hotspot.id === 'filler' && item === 'oil-can') return 'fuel';
    if (hotspot.id === 'door' && item === 'brass-key') return 'unlock';
    if (hotspot.id === 'lamp' && item === 'matches') return 'light';
    return 'wrong';
  }

  function doPrism(color) {
    const f = state.flags;
    if (f.prisms[color]) {
      sayLine(state, LINES.prismDone);
      return 'done';
    }
    if (PRISM_ORDER[f.prismStep] === color) {
      f.prisms[color] = true;
      f.prismStep += 1;
      sayLine(state, LINES['prism' + color[0].toUpperCase() + color.slice(1)]);
      return 'aligned';
    }
    f.prisms = { amber: false, green: false, blue: false };
    f.prismStep = 0;
    sayLine(state, LINES.prismWrong);
    return 'wrong';
  }

  function doHint() {
    const f = state.flags;
    state.hints += 1;
    if (!f.logRead) sayLine(state, LINES.hintStart);
    else if (!f.doorUnlocked) sayLine(state, LINES.hintKey);
    else if (!f.fueled) sayLine(state, LINES.hintFuel);
    else if (f.prismStep < 3) sayLine(state, LINES.hintFuel);
    else sayLine(state, LINES.hintLight);
  }

  function doRadio() {
    const f = state.flags;
    if (f.lit) sayLine(state, LINES.radioWon);
    else if (f.prismStep === 3) sayLine(state, LINES.radioAligned);
    else if (f.fueled) sayLine(state, LINES.radioFueled);
    else if (f.logRead) sayLine(state, LINES.radioLog);
    else sayLine(state, LINES.radioStart);
    return 'radio';
  }

  // The last thing that happened, for the main loop to turn into sound.
  // runPending records it; main.js reads it once per frame and clears it.
  function runPending(p) {
    const result = runPendingInner(p);
    if (result && result !== 'none') state.lastEvent = result;
    return result;
  }

  function runPendingInner(p) {
    if (!p || p.kind !== 'hotspot') return 'none';
    const f = state.flags;
    const id = p.id;
    if (id === 'tomas') {
      doHint();
      return 'hint';
    }
    // An item selected: try to use it here first.
    if (state.selected) {
      const h = hotspots().find((x) => x.id === id);
      const verdict = useSelectedOn(h);
      state.selected = null;
      if (verdict === 'fuel') {
        f.fueled = true;
        sayLine(state, LINES.fillerFuel);
        return 'fuel';
      }
      if (verdict === 'unlock') {
        f.doorUnlocked = true;
        sayLine(state, LINES.doorUnlocked);
        return 'unlock';
      }
      if (verdict === 'light') {
        return lightLamp();
      }
      sayLine(state, LINES.wrongItem);
      return 'wrong';
    }
    switch (id) {
      case 'logbook':
        if (!f.logRead) { f.logRead = true; sayLine(state, LINES.logbook); }
        else sayLine(state, LINES.logbookAgain);
        return 'examine';
      case 'drawer':
        if (!f.keyTaken) {
          f.keyTaken = true;
          addItem(state, 'brass-key');
          sayLine(state, LINES.drawerKey);
          return 'pickup';
        }
        sayLine(state, LINES.drawerEmpty);
        return 'examine';
      case 'matches':
        if (!f.matchesTaken) {
          f.matchesTaken = true;
          addItem(state, 'matches');
          sayLine(state, LINES.matchesTake);
          return 'pickup';
        }
        sayLine(state, LINES.window);
        return 'examine';
      case 'oilcan':
        if (!f.oilTaken) {
          f.oilTaken = true;
          addItem(state, 'oil-can');
          sayLine(state, LINES.oilTake);
          return 'pickup';
        }
        sayLine(state, LINES.window);
        return 'examine';
      case 'radio': return doRadio();
      case 'cat':
        sayLine(state, f.lit ? LINES.catWon : LINES.catFirst);
        return 'talk';
      case 'window': sayLine(state, LINES.window); return 'examine';
      case 'door':
        if (!f.doorUnlocked) {
          sayLine(state, LINES.doorLocked);
          return 'examine';
        }
        sayLine(state, LINES.doorOpen);
        state.scene = 'lamp';
        state.tomas.x = 140;
        state.tomas.targetX = null;
        state.tomas.pending = null;
        state.tomas.walking = false;
        return 'travel';
      case 'filler': sayLine(state, LINES.fillerDry); return 'examine';
      case 'lamp':
        if (!f.fueled) sayLine(state, LINES.lampDry);
        else if (f.prismStep < 3) sayLine(state, LINES.lampUnaligned);
        else sayLine(state, LINES.lampNoMatch);
        return 'examine';
      case 'prism-amber': return doPrism('amber') === 'aligned' ? 'prism' : 'prismWrong';
      case 'prism-green': return doPrism('green') === 'aligned' ? 'prism' : 'prismWrong';
      case 'prism-blue': return doPrism('blue') === 'aligned' ? 'prism' : 'prismWrong';
      case 'crank': sayLine(state, LINES.crank); return 'examine';
      case 'bellrope':
        f.bellRung = true;
        sayLine(state, LINES.bell);
        return 'bell';
      case 'stairs':
        state.scene = 'quarters';
        state.tomas.x = 1100;
        state.tomas.targetX = null;
        state.tomas.pending = null;
        state.tomas.walking = false;
        return 'travel';
      default: return 'none';
    }
  }

  function lightLamp() {
    const f = state.flags;
    if (!f.fueled) {
      sayLine(state, LINES.lampDry);
      return 'examine';
    }
    if (f.prismStep < 3) {
      sayLine(state, LINES.lampUnaligned);
      return 'examine';
    }
    f.lit = true;
    state.won = true;
    state.winTime = state.time;
    sayLine(state, LINES.win);
    return 'win';
  }

  function step(dt) {
    state.time += dt;
    const t = state.tomas;
    if (t.walking && t.targetX !== null) {
      const dx = t.targetX - t.x;
      const move = WALK_SPEED * dt;
      if (Math.abs(dx) <= move) {
        t.x = t.targetX;
        t.walking = false;
        t.targetX = null;
        const p = t.pending;
        t.pending = null;
        if (p) runPending(p);
      } else {
        t.x += Math.sign(dx) * move;
        t.dir = Math.sign(dx);
        t.bob += dt * 14;
      }
    }
    if (state.dialogue && !state.dialogue.done) {
      state.dialogue.shown = Math.min(
        state.dialogue.text.length,
        state.dialogue.shown + TYPE_SPEED * dt,
      );
      if (state.dialogue.shown >= state.dialogue.text.length) state.dialogue.done = true;
    }
    for (const drop of state.rain) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * dt * 0.25;
      if (drop.y > 720) {
        drop.y = -20;
        drop.x = 40 + random() * (WIDTH - 40);
      }
      if (drop.x < 0) drop.x = WIDTH - 10;
    }
    if (state.flags.lit) state.beamAngle += dt * 0.35;
  }

  reset();

  return {
    state,
    reset,
    step,
    clickAt,
    hoverAt,
    selectItem,
    hotspots,
    floorY,
    items: ITEMS,
  };
}
