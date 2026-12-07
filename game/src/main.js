// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, win and paused.
//
// ?seed=N fixes the rain. ?shot=start|play|lamp|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { sfx } from './audio.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

// What each world event sounds like.
const SOUNDS = {
  pickup: 'pickup',
  door: 'door',
  prism: 'prism',
  prismWrong: 'prismWrong',
  bell: 'bell',
  radio: 'radio',
  win: ['ignite', 'win'],
  travel: 'click',
  examine: 'click',
  talk: 'click',
  hint: 'click',
  fuel: 'pickup',
  unlock: 'door',
  light: 'win',
};

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function playEvent(event) {
  if (!event) return;
  const sound = SOUNDS[event];
  if (!sound) return;
  if (Array.isArray(sound)) sound.forEach((name) => sfx(name));
  else sfx(sound);
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Light the lamp before the storm breaks.');
  }

  const input = createInput(canvas, world, {
    onPause: () => {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    },
    onRestart: () => {
      startGame();
    },
  });

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_TITLE) {
      world.step(STEP);
      renderer.draw(world.state, SCREEN_TITLE);
      return;
    }
    if (screen === SCREEN_WIN) {
      world.step(STEP);
      renderer.draw(world.state, SCREEN_WIN);
      return;
    }
    if (screen === SCREEN_PAUSED) {
      renderer.draw(world.state, SCREEN_PAUSED);
      return;
    }
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    if (world.state.lastEvent) {
      playEvent(world.state.lastEvent);
      world.state.lastEvent = null;
    }
    if (world.state.won) {
      screen = SCREEN_WIN;
      announce('The light is lit. The coast is safe tonight.');
    }
    renderer.draw(world.state, SCREEN_PLAY);
  }

  canvas.addEventListener('mousedown', () => {
    if (screen === SCREEN_TITLE) startGame();
  });

  announce('Lamplight. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
