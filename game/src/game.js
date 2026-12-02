// Sunnypatch Garden — the rules of play: planting, watering, harvesting,
// buying seeds, selling the basket, and ending the day.

import { CROPS, cropById, seasonOf, seasonRate, isMature, growthStage } from './config.js';
import { advanceOneDay, basketValue, checkSeasonGoal, seasonGoal } from './state.js';
import {
  playPlant, playWater, playHarvest, playCoin, playDayChime, playError, playClick, playSeasonFanfare,
} from './audio.js';
import { plotIndexAt, plotRect, pointInRect } from './input.js';
import {
  topBarRects, calendarRect, seedRowRect, sellButtonRect, toolButtonRect, toolCount,
  titleButtonRect, winButtonRect,
} from './layout.js';

export function setMessage(state, text, seconds = 2.5) {
  state.message = text;
  state.messageUntil = performance.now() / 1000 + seconds;
}

function spawnDrops(state, rect) {
  for (let i = 0; i < 14; i++) {
    state.particles.push({
      kind: 'drop',
      x: rect.x + 8 + Math.random() * (rect.w - 16),
      y: rect.y - 6 - Math.random() * 26,
      vy: 90 + Math.random() * 80,
      vx: (Math.random() - 0.5) * 24,
      life: 0.5 + Math.random() * 0.25,
      age: 0,
    });
  }
}

function spawnSparkles(state, rect) {
  for (let i = 0; i < 10; i++) {
    state.particles.push({
      kind: 'spark',
      x: rect.x + rect.w / 2 + (Math.random() - 0.5) * rect.w * 0.7,
      y: rect.y + rect.h / 2 + (Math.random() - 0.5) * rect.h * 0.6,
      vy: -40 - Math.random() * 40,
      vx: (Math.random() - 0.5) * 30,
      life: 0.6,
      age: 0,
    });
  }
}

function addFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color, life: 1.2, age: 0 });
}

export function plantSeed(state, index) {
  const plot = state.plots[index];
  if (plot.crop) return false;
  const crop = cropById(state.selectedSeed);
  if (!crop) return false;
  if ((state.seeds[crop.id] ?? 0) <= 0) {
    setMessage(state, `No ${crop.name} seeds left — buy more in the seed shop!`);
    playError();
    return false;
  }
  if (seasonRate(crop, seasonOf(state).id) === 0) {
    setMessage(state, `${crop.name} will not grow in ${seasonOf(state).name} — too cold!`);
    playError();
    return false;
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.moisture = 0;
  plot.wateredToday = false;
  state.totalPlanted += 1;
  playPlant();
  const r = plotRect(index);
  addFloat(state, r.x + r.w / 2, r.y + 8, crop.name, '#ffffff');
  return true;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop) {
    setMessage(state, 'Nothing planted here yet — pick a seed first!');
    playError();
    return false;
  }
  if (plot.wateredToday) {
    setMessage(state, 'Already watered today — it will drink overnight.');
    playError();
    return false;
  }
  plot.moisture = 2;
  plot.wateredToday = true;
  playWater();
  spawnDrops(state, plotRect(index));
  return true;
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot.crop || !isMature(plot)) return false;
  const crop = cropById(plot.crop);
  state.basket[crop.id] = (state.basket[crop.id] ?? 0) + 1;
  state.harvestedThisSeason += 1;
  state.totalHarvested += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 0;
  plot.wateredToday = false;
  playHarvest();
  const r = plotRect(index);
  spawnSparkles(state, r);
  addFloat(state, r.x + r.w / 2, r.y + 6, `+1 ${crop.name}`, '#ffe14d');
  const bonus = checkSeasonGoal(state);
  if (bonus > 0) {
    setMessage(state, `Season goal met! Bonus +${bonus} coins!`, 3.5);
    playSeasonFanfare();
  }
  return true;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.seedPrice) {
    setMessage(state, `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c). Sell your harvest!`);
    playError();
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.selectedSeed = cropId;
  state.tool = `seed:${cropId}`;
  playCoin();
  return true;
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) {
    setMessage(state, 'Your harvest basket is empty — pick ripe crops first!');
    playError();
    return false;
  }
  state.coins += value;
  state.totalEarned += value;
  for (const id of Object.keys(state.basket)) state.basket[id] = 0;
  playCoin();
  setMessage(state, `Sold the harvest for ${value} coins!`, 3);
  return true;
}

export function endDay(state) {
  state.nightFade = 1;
  const result = advanceOneDay(state);
  playDayChime();
  if (result.yearDone) {
    playSeasonFanfare();
    return;
  }
  if (result.seasonChanged) {
    setMessage(state, `Welcome to ${seasonOf(state).name}! New goal: harvest ${seasonGoal(state)} crops.`, 4);
    playSeasonFanfare();
  } else if (result.grew > 0) {
    setMessage(state, `Morning! ${result.grew} crop${result.grew === 1 ? '' : 's'} grew overnight.`, 3);
  } else {
    setMessage(state, 'Morning! Water your crops so they grow tonight.', 3);
  }
}

/** One click in the garden: tools, seeds, plots, buttons. */
export function handleClick(state, x, y) {
  if (state.screen === 'title') {
    if (pointInRect(x, y, titleButtonRect())) {
      state.screen = 'play';
      playClick();
    }
    return;
  }
  if (state.screen === 'win') {
    if (pointInRect(x, y, winButtonRect())) {
      playClick();
      return 'restart';
    }
    return;
  }
  if (state.screen === 'pause') {
    const bar = topBarRects();
    if (pointInRect(x, y, bar.pause)) {
      state.screen = 'play';
      playClick();
    }
    return;
  }

  const bar = topBarRects();
  if (pointInRect(x, y, bar.endDay)) {
    endDay(state);
    return;
  }
  if (pointInRect(x, y, bar.pause)) {
    state.screen = 'pause';
    playClick();
    return;
  }
  if (pointInRect(x, y, bar.sound)) {
    state.muted = !state.muted;
    playClick();
    return;
  }
  if (pointInRect(x, y, sellButtonRect())) {
    sellBasket(state);
    return;
  }
  // Seed rows double as the shop: click a row to buy one seed of that crop.
  for (let i = 0; i < CROPS.length; i++) {
    if (pointInRect(x, y, seedRowRect(i))) {
      buySeed(state, CROPS[i].id);
      return;
    }
  }
  // Bottom tool bar.
  for (let i = 0; i < toolCount(); i++) {
    if (pointInRect(x, y, toolButtonRect(i))) {
      if (i === 0) { state.tool = 'hand'; playClick(); }
      else if (i === 1) { state.tool = 'can'; playClick(); }
      else {
        const crop = CROPS[i - 2];
        state.selectedSeed = crop.id;
        state.tool = `seed:${crop.id}`;
        playClick();
      }
      return;
    }
  }
  // The beds themselves.
  const index = plotIndexAt(x, y);
  if (index >= 0) {
    const plot = state.plots[index];
    if (plot.crop && isMature(plot)) {
      harvestPlot(state, index);
    } else if (state.tool === 'can') {
      waterPlot(state, index);
    } else if (state.tool.startsWith('seed:')) {
      plantSeed(state, index);
    } else if (plot.crop) {
      setMessage(state, 'Pick the watering can (or press C) to water this crop.');
      playError();
    } else {
      setMessage(state, 'Pick a seed below, then click a bed to plant it.');
      playError();
    }
  }
}

/** One key press. Returns 'restart' when the player asks for a new game. */
export function handleKey(state, key) {
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (state.screen === 'title') {
    if (k === 'Enter' || k === ' ') { state.screen = 'play'; playClick(); }
    return;
  }
  if (state.screen === 'win') {
    if (k === 'Enter' || k === 'r' || k === ' ') return 'restart';
    return;
  }
  if (k === 'p' || k === 'Escape') {
    state.screen = state.screen === 'pause' ? 'play' : 'pause';
    playClick();
    return;
  }
  if (state.screen === 'pause') return;
  if (k === 'm') { state.muted = !state.muted; return; }
  if (k === ' ' || k === 'Enter' || k === 'n') { endDay(state); return; }
  if (k === 's') { sellBasket(state); return; }
  if (k === 'c') { state.tool = 'can'; playClick(); return; }
  if (k === 'x' || k === 'h') { state.tool = 'hand'; playClick(); return; }
  const digit = Number.parseInt(k, 10);
  if (digit >= 1 && digit <= CROPS.length) {
    const crop = CROPS[digit - 1];
    state.selectedSeed = crop.id;
    state.tool = `seed:${crop.id}`;
    playClick();
  }
}

/** Advance particles, floating texts, the clock and the night fade. */
export function updateWorld(state, dt) {
  const now = performance.now() / 1000;
  if (state.message && now > state.messageUntil) state.message = '';
  for (const p of state.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'drop') p.vy += 260 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const f of state.floats) {
    f.age += dt;
    f.y -= 34 * dt;
  }
  state.floats = state.floats.filter((f) => f.age < f.life);
  // Screenshot staging keeps the watering demo alive: fresh droplets keep
  // falling over the hovered bed while the shot is being taken.
  if (state.wateringDemo && state.hoverPlot >= 0) {
    const r = plotRect(state.hoverPlot);
    for (let i = 0; i < 2; i++) {
      state.particles.push({
        kind: 'drop',
        x: r.x + 10 + Math.random() * (r.w - 20),
        y: r.y - 4 - Math.random() * 18,
        vy: 130,
        vx: (Math.random() - 0.5) * 16,
        life: 0.55,
        age: 0,
      });
    }
  }
  if (state.screen === 'play') {
    state.timeOfDay = Math.min(1, state.timeOfDay + dt / 240);
  }
  if (state.nightFade > 0) state.nightFade = Math.max(0, state.nightFade - dt * 1.4);
}

export { growthStage };
