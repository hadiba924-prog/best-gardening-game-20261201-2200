// Sunnypatch Garden — every sound is synthesized with WebAudio.
// No audio files: short oscillator blips and a little filtered noise.

let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  return muted;
}

export function isMuted() {
  return muted;
}

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, when = 0) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t0);
}

export function playClick() {
  tone(620, 0.06, 'triangle', 0.12);
}

export function playPlant() {
  tone(180, 0.12, 'sine', 0.25, 0, 120);
  noiseBurst(0.08, 0.1, 900);
}

export function playWater() {
  noiseBurst(0.28, 0.16, 2400);
  noiseBurst(0.22, 0.1, 3200, 0.1);
  tone(520, 0.1, 'sine', 0.05, 0.05, 700);
}

export function playHarvest() {
  tone(523, 0.09, 'triangle', 0.2);
  tone(659, 0.09, 'triangle', 0.2, 0.08);
  tone(784, 0.14, 'triangle', 0.22, 0.16);
}

export function playCoin() {
  tone(988, 0.08, 'square', 0.08);
  tone(1319, 0.16, 'square', 0.08, 0.07);
}

export function playDayChime() {
  tone(392, 0.12, 'sine', 0.16);
  tone(523, 0.12, 'sine', 0.16, 0.12);
  tone(659, 0.2, 'sine', 0.16, 0.24);
}

export function playError() {
  tone(160, 0.16, 'sawtooth', 0.1, 0, 110);
}

export function playSeasonFanfare() {
  tone(523, 0.12, 'triangle', 0.2);
  tone(659, 0.12, 'triangle', 0.2, 0.11);
  tone(784, 0.12, 'triangle', 0.2, 0.22);
  tone(1047, 0.26, 'triangle', 0.22, 0.33);
}
