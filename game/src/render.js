// Lamplight — every pixel the game paints, Canvas 2D, no images, no fonts
// loaded from anywhere: backgrounds, the keeper, the cat, the lamp and the
// inventory are all drawn from paths and gradients.
import { COLORS, FLOOR_LAMP, FLOOR_QUARTERS, HEIGHT, ITEMS, PRISM_COLORS, WIDTH } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_PAUSED = 'paused';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function star(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

function woodPanel(ctx, x, y, w, h, base) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let px = x + 64; px < x + w; px += 64) {
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,150,0.08)';
  ctx.beginPath();
  ctx.moveTo(x, y + 2);
  ctx.lineTo(x + w, y + 2);
  ctx.stroke();
}

function seaAndSky(ctx, x, y, w, h, t) {
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#0b1526');
  sky.addColorStop(0.55, '#14263e');
  sky.addColorStop(0.56, '#0e2a3d');
  sky.addColorStop(1, '#081826');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Moon glow.
  const moon = ctx.createRadialGradient(x + w * 0.78, y + h * 0.22, 4, x + w * 0.78, y + h * 0.22, 60);
  moon.addColorStop(0, 'rgba(240,230,190,0.9)');
  moon.addColorStop(0.25, 'rgba(240,230,190,0.25)');
  moon.addColorStop(1, 'rgba(240,230,190,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e8dfae';
  ctx.beginPath();
  ctx.arc(x + w * 0.78, y + h * 0.22, 14, 0, Math.PI * 2);
  ctx.fill();
  // Waves.
  ctx.strokeStyle = 'rgba(160,210,235,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = y + h * (0.62 + i * 0.1);
    ctx.beginPath();
    for (let wx = x; wx <= x + w; wx += 16) {
      const yo = Math.sin((wx + t * 40 + i * 90) * 0.03) * 3;
      if (wx === x) ctx.moveTo(wx, wy + yo);
      else ctx.lineTo(wx, wy + yo);
    }
    ctx.stroke();
  }
}

function rainIn(ctx, x, y, w, h, drops, color) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of drops) {
    if (d.x < x - 20 || d.x > x + w + 20 || d.y < y - 20 || d.y > y + h + 20) continue;
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - 4, d.y + d.len);
  }
  ctx.stroke();
  ctx.restore();
}

function drawTomas(ctx, x, floorY, dir, bob, lit) {
  const lift = Math.abs(Math.sin(bob)) * 3;
  const y = floorY - lift;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Lantern glow.
  const glow = ctx.createRadialGradient(26, -46, 4, 26, -46, 90);
  glow.addColorStop(0, lit ? 'rgba(255,215,120,0.5)' : 'rgba(255,215,120,0.28)');
  glow.addColorStop(1, 'rgba(255,215,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-70, -140, 200, 180);
  // Legs.
  ctx.fillStyle = '#151a22';
  ctx.fillRect(-12, -26, 9, 26);
  ctx.fillRect(4, -26, 9, 26);
  // Coat.
  ctx.fillStyle = COLORS.coat;
  ctx.beginPath();
  ctx.moveTo(-20, -30);
  ctx.quadraticCurveTo(-24, -78, -12, -80);
  ctx.lineTo(12, -80);
  ctx.quadraticCurveTo(24, -78, 20, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.coatLight;
  ctx.fillRect(-2, -78, 4, 48);
  // Arm + lantern.
  ctx.strokeStyle = COLORS.coat;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -70);
  ctx.lineTo(24, -52);
  ctx.stroke();
  ctx.fillStyle = COLORS.brass;
  ctx.fillRect(19, -52, 10, 14);
  ctx.fillStyle = lit ? '#ffe9a8' : '#c9a227';
  ctx.fillRect(21, -49, 6, 8);
  // Head.
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(0, -88, 11, 0, Math.PI * 2);
  ctx.fill();
  // Hat: wide brim, dome.
  ctx.fillStyle = COLORS.hat;
  ctx.beginPath();
  ctx.ellipse(2, -96, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -98, 10, Math.PI, 0);
  ctx.fill();
  ctx.restore();
}

function drawCat(ctx, x, y, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = COLORS.cat;
  ellipse(ctx, 0, 0, 34, 16);
  ctx.fill();
  ellipse(ctx, 26, -10, 12, 11);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -18);
  ctx.lineTo(21, -28);
  ctx.lineTo(26, -18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(28, -19);
  ctx.lineTo(32, -28);
  ctx.lineTo(36, -18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d4f38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 6);
  ctx.quadraticCurveTo(-52, 2, -48, -16);
  ctx.stroke();
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, -12);
  ctx.lineTo(30, -12);
  ctx.stroke();
  if (lit) {
    star(ctx, 40, -26, 5, '#ffd97a', 0.9);
  }
  ctx.restore();
}

function drawItemIcon(ctx, icon, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (icon === 'key') {
    ctx.strokeStyle = COLORS.brassLight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 8);
    ctx.moveTo(21, 0);
    ctx.lineTo(21, 8);
    ctx.stroke();
  } else if (icon === 'can') {
    ctx.fillStyle = '#7a8894';
    roundRect(ctx, -12, -8, 24, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#5a686f';
    ctx.fillRect(-14, -2, 6, 8);
    ctx.strokeStyle = '#5a686f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.quadraticCurveTo(20, -16, 24, -6);
    ctx.stroke();
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(-4, -12, 8, 5);
  } else if (icon === 'matches') {
    ctx.fillStyle = '#a33327';
    roundRect(ctx, -14, -9, 28, 18, 3);
    ctx.fill();
    ctx.fillStyle = COLORS.cream;
    ctx.fillRect(-14, -9, 28, 6);
    ctx.fillStyle = '#3d2a18';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(-10 + i * 9, 2, 6, 2);
  }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    const scale = Math.min(canvas.width / WIDTH, canvas.height / HEIGHT);
    const ox = (canvas.width - WIDTH * scale) / 2;
    const oy = (canvas.height - HEIGHT * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
    return { scale, ox, oy };
  }

  function panel(ctx, x, y, w, h, fill, stroke) {
    ctx.fillStyle = fill;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, w, h, 10);
      ctx.stroke();
    }
  }

  function text(ctx, str, x, y, font, color, align = 'left') {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(str, x, y);
  }

  function drawObjectiveBar(state, screen) {
    const f = state.flags;
    let goal = 'Light the lamp before the storm breaks.';
    if (state.won) goal = 'The light is lit — the coast is safe tonight.';
    else if (f.prismStep === 3) goal = 'Prisms true. Strike a match and light the lamp.';
    else if (f.fueled) goal = 'Lamp full. Turn the prisms in sunset order: amber, green, blue.';
    else if (f.doorUnlocked) goal = 'The lamp room is open. The lamp needs oil — and the prisms need turning.';
    else if (f.logRead) goal = 'The logbook holds the secret. Find the brass key.';
    panel(ctx, 16, 12, WIDTH - 32, 52, 'rgba(10,12,18,0.82)', 'rgba(201,162,39,0.5)');
    text(ctx, 'LAMPLIGHT', 36, 46, 'bold 22px Georgia, serif', COLORS.brassLight);
    text(ctx, goal, 200, 46, '17px Georgia, serif', COLORS.cream);
    const right = `Prisms ${f.prismStep}/3  •  Lamp ${f.fueled ? 'full' : 'dry'}  •  ${state.scene === 'lamp' ? 'Lamp Room' : "Keeper's Quarters"}`;
    text(ctx, right, WIDTH - 36, 46, '15px Georgia, serif', '#b8c4c9', 'right');
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    if (!d) return;
    const shown = d.text.slice(0, Math.floor(d.shown));
    panel(ctx, 16, 76, WIDTH - 32, 64, 'rgba(16,18,26,0.88)', 'rgba(201,162,39,0.55)');
    text(ctx, d.speaker, 36, 102, 'bold 16px Georgia, serif', COLORS.brassLight);
    text(ctx, shown, 36, 126, '17px Georgia, serif', COLORS.cream);
    if (!d.done) text(ctx, '▸', WIDTH - 40, 126, '16px Georgia, serif', COLORS.brassLight, 'right');
  }

  function drawInventory(state) {
    panel(ctx, 0, 640, WIDTH, 80, '#171208', 'rgba(201,162,39,0.45)');
    ctx.fillStyle = '#171208';
    ctx.fillRect(0, 640, WIDTH, 3);
    text(ctx, 'INVENTORY', 16, 672, 'bold 14px Georgia, serif', '#8a7a4a');
    text(ctx, 'click an item, then click where to use it  •  H hint  •  M sound  •  P pause', WIDTH - 16, 684, '13px Georgia, serif', '#6f6a58', 'right');
    state.inventory.forEach((id, i) => {
      const sx = 150 + i * 150;
      const sy = 648;
      const selected = state.selected === id;
      panel(ctx, sx, sy, 140, 64, selected ? 'rgba(201,162,39,0.28)' : 'rgba(255,240,200,0.07)', selected ? COLORS.brassLight : 'rgba(201,162,39,0.35)');
      drawItemIcon(ctx, ITEMS[id].icon, sx + 30, sy + 34, 1.15);
      text(ctx, ITEMS[id].name, sx + 58, sy + 30, 'bold 15px Georgia, serif', COLORS.cream);
      text(ctx, selected ? 'selected — click a target' : 'click to select', sx + 58, sy + 50, '12px Georgia, serif', '#a89a6a');
    });
    if (state.inventory.length === 0) {
      text(ctx, 'empty — look around the room', 170, 684, 'italic 15px Georgia, serif', '#8a7a5a');
    }
  }

  function drawHover(state) {
    const h = state.hover;
    if (!h || h.kind === 'item') return;
    const rect = h.id === 'tomas'
      ? [state.tomas.x - 30, (state.scene === 'lamp' ? 580 : 560) - 96, 60, 100]
      : h.rect;
    ctx.save();
    ctx.strokeStyle = 'rgba(242,208,107,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, rect[0] - 4, rect[1] - 4, rect[2] + 8, rect[3] + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    const label = h.label;
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(label).width + 24;
    const lx = Math.max(8, Math.min(WIDTH - w - 8, state.mouse.x - w / 2));
    const ly = Math.max(76, state.mouse.y - 44);
    panel(ctx, lx, ly, w, 30, 'rgba(10,12,18,0.9)', COLORS.brass);
    text(ctx, label, lx + 12, ly + 20, 'bold 15px Georgia, serif', COLORS.brassLight);
    ctx.restore();
  }

  function drawGlints(state, t) {
    const f = state.flags;
    const glint = (x, y, on) => {
      if (!on) return;
      star(ctx, x, y, 6 + Math.sin(t * 3 + x) * 2, '#ffe9a8', 0.55 + 0.35 * Math.sin(t * 3 + x));
    };
    if (state.scene === 'quarters') {
      glint(415, 318, !f.logRead);
      glint(450, 412, !f.keyTaken);
      glint(160, 232, !f.matchesTaken);
      glint(982, 505, !f.oilTaken);
    } else {
      glint(500, 287, !f.prisms.amber);
      glint(780, 287, !f.prisms.green);
      glint(640, 157, !f.prisms.blue);
      glint(640, 445, !f.fueled);
    }
  }

  function drawQuarters(state, t) {
    const f = state.flags;
    // Wall and floor.
    woodPanel(ctx, 0, 0, WIDTH, 560, COLORS.wall);
    ctx.fillStyle = COLORS.woodDark;
    ctx.fillRect(0, 540, WIDTH, 100);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    for (let x = 0; x < WIDTH; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 560);
      ctx.lineTo(x - 30, 640);
      ctx.stroke();
    }
    // Window: the storm outside.
    ctx.fillStyle = '#0a0f16';
    roundRect(ctx, 552, 102, 336, 196, 8);
    ctx.fill();
    seaAndSky(ctx, 560, 110, 320, 180, t);
    rainIn(ctx, 560, 110, 320, 180, state.rain, 'rgba(190,220,240,0.5)');
    ctx.strokeStyle = COLORS.woodLight;
    ctx.lineWidth = 6;
    roundRect(ctx, 552, 102, 336, 196, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(720, 110);
    ctx.lineTo(720, 290);
    ctx.moveTo(560, 200);
    ctx.lineTo(880, 200);
    ctx.stroke();
    // Fireplace and mantel.
    ctx.fillStyle = '#241d16';
    ctx.fillRect(52, 300, 220, 240);
    ctx.fillStyle = '#120d08';
    ctx.fillRect(92, 380, 140, 160);
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.ellipse(162, 500, 46, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(162, 505, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    woodPanel(ctx, 40, 268, 244, 26, COLORS.woodLight);
    if (!f.matchesTaken) {
      ctx.fillStyle = '#a33327';
      roundRect(ctx, 128, 244, 44, 22, 3);
      ctx.fill();
      ctx.fillStyle = COLORS.cream;
      ctx.fillRect(128, 244, 44, 8);
    }
    // Desk with logbook and drawer.
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(300, 380, 240, 20);
    ctx.fillStyle = COLORS.woodDark;
    ctx.fillRect(312, 400, 14, 140);
    ctx.fillRect(514, 400, 14, 140);
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(340, 400, 200, 90);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.strokeRect(340, 400, 200, 90);
    ctx.fillStyle = COLORS.brass;
    ctx.beginPath();
    ctx.arc(440, 445, 7, 0, Math.PI * 2);
    ctx.fill();
    // Logbook, open.
    ctx.fillStyle = COLORS.parchment;
    ctx.beginPath();
    ctx.moveTo(360, 352);
    ctx.lineTo(415, 340);
    ctx.lineTo(470, 352);
    ctx.lineTo(470, 376);
    ctx.lineTo(415, 364);
    ctx.lineTo(360, 376);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a7a4a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(368, 350 + i * 7);
      ctx.lineTo(408, 344 + i * 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(422, 344 + i * 7);
      ctx.lineTo(462, 350 + i * 7);
      ctx.stroke();
    }
    // Rug and the cat.
    ctx.fillStyle = '#5d2f27';
    ellipse(ctx, 690, 600, 130, 26);
    ctx.fill();
    ctx.strokeStyle = '#8a5a3a';
    ctx.lineWidth = 3;
    ellipse(ctx, 690, 600, 108, 19);
    ctx.stroke();
    drawCat(ctx, 690, 592, f.lit);
    // Radio table and radio.
    ctx.fillStyle = COLORS.wood;
    ctx.fillRect(830, 440, 160, 14);
    ctx.fillStyle = COLORS.woodDark;
    ctx.fillRect(846, 454, 12, 86);
    ctx.fillRect(962, 454, 12, 86);
    ctx.fillStyle = '#3a2c1c';
    roundRect(ctx, 858, 382, 95, 60, 6);
    ctx.fill();
    ctx.fillStyle = '#d8c690';
    ctx.beginPath();
    ctx.arc(884, 408, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6d1c';
    ctx.beginPath();
    ctx.moveTo(884, 408);
    ctx.lineTo(884, 394);
    ctx.stroke();
    ctx.fillStyle = COLORS.brassLight;
    ctx.fillRect(906, 398, 34, 8);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(940, 382);
    ctx.lineTo(962, 340);
    ctx.stroke();
    // Oil can on the floor.
    if (!f.oilTaken) {
      ctx.save();
      ctx.translate(982, 536);
      ctx.fillStyle = '#7a8894';
      roundRect(ctx, -16, -22, 32, 26, 4);
      ctx.fill();
      ctx.strokeStyle = '#5a686f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(14, -20);
      ctx.quadraticCurveTo(26, -30, 30, -18);
      ctx.stroke();
      ctx.restore();
    }
    // Lamp-room door.
    ctx.fillStyle = f.doorUnlocked ? '#3d2a18' : '#2a1f14';
    ctx.beginPath();
    ctx.moveTo(1020, 560);
    ctx.lineTo(1020, 260);
    ctx.quadraticCurveTo(1100, 170, 1180, 260);
    ctx.lineTo(1180, 560);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = COLORS.woodLight;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = f.doorUnlocked ? COLORS.brassLight : COLORS.brass;
    ctx.beginPath();
    ctx.arc(1152, 420, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1e26';
    ctx.beginPath();
    ctx.arc(1152, 448, 4, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'LAMP ROOM', 1100, 210, 'bold 13px Georgia, serif', '#8a7a4a', 'center');
    // Tomas.
    drawTomas(ctx, state.tomas.x, FLOOR_QUARTERS, state.tomas.dir, state.tomas.bob, f.lit);
  }

  function drawLampRoom(state, t) {
    const f = state.flags;
    // Round stone walls.
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 640);
    wallGrad.addColorStop(0, '#3a3f4a');
    wallGrad.addColorStop(1, '#23262e');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, WIDTH, 640);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let y = 90; y < 640; y += 86) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(WIDTH, y);
      ctx.stroke();
    }
    // Arched windows with the sea.
    for (const wx of [120, 1000]) {
      ctx.fillStyle = '#0a0f16';
      roundRect(ctx, wx, 120, 160, 220, 70);
      ctx.fill();
      ctx.save();
      roundRect(ctx, wx, 120, 160, 220, 70);
      ctx.clip();
      seaAndSky(ctx, wx, 120, 160, 220, t);
      rainIn(ctx, wx, 120, 160, 220, state.rain, 'rgba(190,220,240,0.5)');
      ctx.restore();
      ctx.strokeStyle = '#565d68';
      ctx.lineWidth = 6;
      roundRect(ctx, wx, 120, 160, 220, 70);
      ctx.stroke();
    }
    // Floor.
    ctx.fillStyle = '#1c1e24';
    ctx.fillRect(0, 580, WIDTH, 60);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < WIDTH; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, 580);
      ctx.lineTo(x - 40, 640);
      ctx.stroke();
    }
    // The beam, once lit, sweeping out over the sea.
    if (f.lit) {
      const ang = state.beamAngle;
      const bx = 640 + Math.cos(ang) * 900;
      const by = 330 + Math.sin(ang) * 420;
      const beam = ctx.createLinearGradient(640, 330, bx, by);
      beam.addColorStop(0, 'rgba(255,225,140,0.75)');
      beam.addColorStop(1, 'rgba(255,225,140,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(640, 330);
      ctx.lineTo(bx, by - 46);
      ctx.lineTo(bx, by + 46);
      ctx.closePath();
      ctx.fill();
    }
    // Bell rope, clear of the window.
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(1195, 250);
    ctx.lineTo(1195, 420);
    ctx.stroke();
    ctx.fillStyle = COLORS.brass;
    ctx.beginPath();
    ctx.arc(1195, 252, 18, 0, Math.PI * 2);
    ctx.fill();
    // Lens crank.
    ctx.strokeStyle = COLORS.brassDark;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(160, 424, 34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(160, 424);
      ctx.lineTo(160 + Math.cos(a) * 34, 424 + Math.sin(a) * 34);
      ctx.stroke();
    }
    ctx.fillStyle = COLORS.brass;
    ctx.beginPath();
    ctx.arc(160, 424, 10, 0, Math.PI * 2);
    ctx.fill();
    // Stairs down: a stone arch with steps falling away inside it.
    ctx.fillStyle = '#14161c';
    ctx.beginPath();
    ctx.moveTo(60, 580);
    ctx.lineTo(60, 520);
    ctx.quadraticCurveTo(140, 462, 220, 520);
    ctx.lineTo(220, 580);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#565d68';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#23262e';
    ctx.fillRect(84, 548, 112, 8);
    ctx.fillRect(98, 562, 84, 8);
    ctx.fillRect(112, 574, 56, 8);
    text(ctx, '▼ DOWN', 140, 508, 'bold 13px Georgia, serif', '#8a7a4a', 'center');
    // The great lamp.
    const lampGlow = f.lit ? 1 : 0.12;
    const glow = ctx.createRadialGradient(640, 330, 20, 640, 330, 260);
    glow.addColorStop(0, `rgba(255,215,120,${0.55 * lampGlow + 0.05})`);
    glow.addColorStop(1, 'rgba(255,215,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(340, 70, 600, 520);
    // Brass housing.
    ctx.fillStyle = COLORS.brassDark;
    ctx.fillRect(556, 425, 168, 70);
    ctx.fillStyle = COLORS.brass;
    ctx.fillRect(556, 425, 168, 10);
    ctx.fillStyle = COLORS.brassDark;
    ctx.beginPath();
    ctx.moveTo(556, 225);
    ctx.lineTo(724, 225);
    ctx.lineTo(700, 195);
    ctx.lineTo(580, 195);
    ctx.closePath();
    ctx.fill();
    // Glass.
    ctx.fillStyle = f.lit ? 'rgba(255,236,170,0.92)' : 'rgba(159,216,232,0.25)';
    roundRect(ctx, 566, 230, 148, 195, 20);
    ctx.fill();
    ctx.strokeStyle = COLORS.brass;
    ctx.lineWidth = 4;
    roundRect(ctx, 566, 230, 148, 195, 20);
    ctx.stroke();
    // Inner flame.
    if (f.lit) {
      const fl = 1 + Math.sin(t * 9) * 0.08;
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(640, 355, 16 * fl, 42 * fl, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9d2e';
      ctx.beginPath();
      ctx.ellipse(640, 370, 9 * fl, 24 * fl, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Oil filler cap.
    ctx.fillStyle = f.fueled ? COLORS.brassLight : COLORS.brassDark;
    ctx.beginPath();
    ctx.arc(640, 473, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d4a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(640, 473, 12, 0, Math.PI * 2);
    ctx.stroke();
    // Prisms on their mounts.
    const prismPos = { amber: [500, 325], green: [780, 325], blue: [640, 195] };
    for (const color of ['amber', 'green', 'blue']) {
      const [px, py] = prismPos[color];
      const aligned = f.prisms[color];
      ctx.fillStyle = '#2c2f36';
      ctx.beginPath();
      ctx.arc(px, py, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.brassDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PRISM_COLORS[color];
      ctx.globalAlpha = aligned ? 0.95 : 0.45;
      ctx.beginPath();
      ctx.moveTo(px, py - 20);
      ctx.lineTo(px + 18, py + 14);
      ctx.lineTo(px - 18, py + 14);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      if (aligned) {
        ctx.strokeStyle = PRISM_COLORS[color];
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(640, 330);
        ctx.stroke();
        star(ctx, px, py - 34, 6, '#ffe9a8', 0.8);
      }
    }
    // Tomas.
    drawTomas(ctx, state.tomas.x, FLOOR_LAMP, state.tomas.dir, state.tomas.bob, f.lit);
  }

  function drawTitle(state, t) {
    drawQuarters({ ...state, dialogue: null, hover: null }, t);
    ctx.fillStyle = 'rgba(8,10,16,0.62)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    text(ctx, 'LAMPLIGHT', 640, 250, 'bold 92px Georgia, serif', COLORS.brassLight, 'center');
    text(ctx, 'The Keeper of Greywidow Light', 640, 305, 'italic 30px Georgia, serif', COLORS.cream, 'center');
    ctx.strokeStyle = COLORS.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(440, 335);
    ctx.lineTo(840, 335);
    ctx.stroke();
    text(ctx, 'A point and click adventure — light the lamp before the storm breaks.', 640, 375, '20px Georgia, serif', '#cfd6da', 'center');
    const pulse = 0.6 + 0.4 * Math.sin(t * 3);
    text(ctx, 'CLICK TO BEGIN', 640, 450, 'bold 26px Georgia, serif', `rgba(242,208,107,${pulse})`, 'center');
    text(ctx, 'Click what you see. Walk by clicking the floor. H hint  •  M sound  •  P pause', 640, 500, '16px Georgia, serif', '#9aa5ad', 'center');
  }

  function drawWin(state, t) {
    drawLampRoom(state, t);
    ctx.fillStyle = 'rgba(8,10,16,0.45)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    text(ctx, 'THE LIGHT IS LIT', 640, 220, 'bold 64px Georgia, serif', COLORS.brassLight, 'center');
    text(ctx, 'Greywidow’s beam sweeps the strait, and the coast is safe tonight.', 640, 270, 'italic 24px Georgia, serif', COLORS.cream, 'center');
    const mm = String(Math.floor(state.winTime / 60)).padStart(2, '0');
    const ss = String(Math.floor(state.winTime % 60)).padStart(2, '0');
    const stats = `Time ${mm}:${ss}   •   Clicks ${state.clicks}   •   Hints ${state.hints}`;
    ctx.font = '20px Georgia, serif';
    const sw = ctx.measureText(stats).width + 36;
    panel(ctx, 640 - sw / 2, 306, sw, 40, 'rgba(8,10,16,0.72)', 'rgba(201,162,39,0.4)');
    text(ctx, stats, 640, 333, '20px Georgia, serif', '#cfd6da', 'center');
    const pulse = 0.6 + 0.4 * Math.sin(t * 3);
    text(ctx, 'Press R to play again', 640, 400, 'bold 22px Georgia, serif', `rgba(242,208,107,${pulse})`, 'center');
  }

  function draw(state, screen) {
    const t = state.time;
    fit();
    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, t);
    } else if (screen === SCREEN_WIN) {
      drawWin(state, t);
    } else {
      if (state.scene === 'lamp') drawLampRoom(state, t);
      else drawQuarters(state, t);
      drawObjectiveBar(state, screen);
      drawDialogue(state);
      drawInventory(state);
      drawGlints(state, t);
      drawHover(state);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(8,10,16,0.6)';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        text(ctx, 'PAUSED', 640, 330, 'bold 56px Georgia, serif', COLORS.cream, 'center');
        text(ctx, 'P to resume  •  R to restart', 640, 380, '20px Georgia, serif', '#cfd6da', 'center');
      }
    }
  }

  return { draw };
}
