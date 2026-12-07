// Mouse, keyboard and the inventory bar. The canvas fills the window and the
// game is letterboxed inside it, so client pixels are converted back to game
// space before anything else sees them.
import { HEIGHT, WIDTH } from './config.js';
import { sfx, startRain, toggleMute } from './audio.js';

const INVENTORY_TOP = 640;
const SLOT_W = 150;
const SLOT_X0 = 150;

function toGame(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / WIDTH, rect.height / HEIGHT);
  const ox = (rect.width - WIDTH * scale) / 2;
  const oy = (rect.height - HEIGHT * scale) / 2;
  return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
}

export function createInput(canvas, world, hooks) {
  let mouse = { x: -1, y: -1 };

  function inventoryHit(x, y) {
    if (y < INVENTORY_TOP) return null;
    const items = world.state.inventory;
    for (let i = 0; i < items.length; i += 1) {
      const sx = SLOT_X0 + i * SLOT_W;
      if (x >= sx && x <= sx + 140 && y >= INVENTORY_TOP + 8 && y <= INVENTORY_TOP + 64) return items[i];
    }
    return null;
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = toGame(canvas, event.clientX, event.clientY);
    const hit = inventoryHit(mouse.x, mouse.y);
    const hot = hit ? { id: hit, label: world.items[hit].name, kind: 'item' } : world.hoverAt(mouse.x, mouse.y);
    canvas.style.cursor = hot ? 'pointer' : 'default';
  });

  canvas.addEventListener('mousedown', (event) => {
    startRain();
    sfx('click');
    const p = toGame(canvas, event.clientX, event.clientY);
    const hit = inventoryHit(p.x, p.y);
    if (hit) {
      world.selectItem(hit);
      return;
    }
    if (p.y >= INVENTORY_TOP) return;
    world.clickAt(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'm') {
      toggleMute();
    } else if (key === 'p' || key === 'escape') {
      if (key === 'escape' && world.state.selected) {
        world.state.selected = null;
        return;
      }
      hooks.onPause();
    } else if (key === 'r') {
      hooks.onRestart();
    } else if (key === 'h') {
      const t = world.state.tomas;
      world.clickAt(t.x, (world.state.scene === 'lamp' ? 580 : 560) - 46);
    }
  });

  return {
    mouse: () => mouse,
  };
}
