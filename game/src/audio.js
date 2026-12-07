// Synthesized sound, WebAudio only, no audio files. Everything is created lazily
// on the first user gesture (browsers block audio before one); in screenshot
// mode no gesture ever happens, so nothing is created at all.
let ctx = null;
let muted = false;
let rainNodes = null;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  if (muted) return;
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain, filterFreq, when = 0) {
  if (muted) return;
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime + when;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(c.destination);
  src.start(t0);
}

export function sfx(name) {
  switch (name) {
    case 'click': tone(660, 0.06, 'square', 0.04); break;
    case 'pickup': tone(523, 0.09, 'sine', 0.08); tone(784, 0.14, 'sine', 0.08, 0.08); break;
    case 'door': tone(140, 0.5, 'sawtooth', 0.05, 0, 70); break;
    case 'prism': tone(880, 0.25, 'sine', 0.07); tone(1320, 0.3, 'sine', 0.04, 0.02); break;
    case 'prismWrong': tone(220, 0.25, 'sawtooth', 0.06, 0, 160); break;
    case 'match': noise(0.18, 0.12, 4000); break;
    case 'ignite': noise(0.9, 0.1, 900); tone(98, 0.9, 'sine', 0.06, 0.1, 196); break;
    case 'bell': tone(196, 1.6, 'sine', 0.1); tone(294, 1.4, 'sine', 0.06, 0.02); tone(392, 1.0, 'sine', 0.03, 0.04); break;
    case 'radio': tone(1200, 0.05, 'square', 0.03); tone(900, 0.05, 'square', 0.03, 0.07); break;
    case 'win': tone(523, 0.4, 'sine', 0.08); tone(659, 0.4, 'sine', 0.08, 0.15); tone(784, 0.7, 'sine', 0.09, 0.3); break;
    default: break;
  }
}

// Quiet rain ambience, started once (after the first gesture) and left running.
export function startRain() {
  if (muted || rainNodes) return;
  const c = ensure();
  if (!c) return;
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 700;
  const g = c.createGain();
  g.gain.value = 0.015;
  src.connect(filter).connect(g).connect(c.destination);
  src.start();
  rainNodes = { src, g };
}

export function toggleMute() {
  muted = !muted;
  if (rainNodes) rainNodes.g.gain.value = muted ? 0 : 0.015;
  return muted;
}

export function isMuted() {
  return muted;
}
