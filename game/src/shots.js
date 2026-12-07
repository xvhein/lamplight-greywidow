// The screenshot scenes behind ?shot=start|play|lamp|end. Each one plays the
// real rules forward from a fresh world — the same clickAt path a player uses,
// with walking made instant — so the frame is what a real game looks like and
// the same seed always gives the same frame.
import { STEP } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const SETTLE_STEPS = 90;

function finishDialogue(world) {
  const d = world.state.dialogue;
  if (d) {
    d.shown = d.text.length;
    d.done = true;
  }
}

function settle(world, steps = SETTLE_STEPS) {
  for (let i = 0; i < steps; i += 1) world.step(STEP);
  finishDialogue(world);
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: the title. play: the quarters mid-game, key and oil in hand, the
 * harbourmaster's clue on the line, the logbook lit under the cursor.
 * lamp: the lamp room, oil in, amber prism true, the green prism waiting.
 * end: the lamp lit, the beam sweeping, the win screen.
 */
export function stageShot(name, world) {
  world.reset();
  world.state.instant = true;
  // A click while a line is still typing only finishes the line, so each
  // scripted click finishes the last line first, exactly as a player would.
  const click = (x, y) => {
    finishDialogue(world);
    world.clickAt(x, y);
  };
  if (name === 'play') {
    click(415, 352); // read the logbook
    click(450, 445); // take the brass key
    click(982, 536); // take the oil can
    click(905, 408); // the harbourmaster answers
    world.hoverAt(415, 352);
    settle(world);
    world.state.instant = false;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'lamp') {
    click(415, 352);
    click(450, 445);
    click(982, 536);
    click(160, 265); // take the matches
    world.selectItem('brass-key');
    click(1100, 420); // unlock the door
    click(1100, 420); // climb to the lamp room
    world.selectItem('oil-can');
    click(640, 473); // fuel the lamp
    click(500, 325); // turn the amber prism true
    world.hoverAt(780, 325);
    settle(world);
    world.state.instant = false;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    click(415, 352);
    click(450, 445);
    click(982, 536);
    click(160, 265);
    world.selectItem('brass-key');
    click(1100, 420);
    click(1100, 420);
    world.selectItem('oil-can');
    click(640, 473);
    click(500, 325);
    click(780, 325);
    click(640, 195);
    // A real playthrough takes minutes; let the staged clock run a while so
    // the win screen's time reads like the game it came from.
    settle(world, 1800);
    world.selectItem('matches');
    click(640, 330); // light the lamp
    settle(world, 150);
    world.state.instant = false;
    return { screen: SCREEN_WIN };
  }
  settle(world, 30);
  world.state.instant = false;
  return { screen: SCREEN_TITLE };
}
