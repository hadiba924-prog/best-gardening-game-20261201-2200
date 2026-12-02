// Sunnypatch Garden — the game's state: a fresh garden, the calendar,
// and the small helpers that move a day forward.

import {
  BEDS, PLOTS_PER_BED, PLOT_COUNT, SEASONS, START_COINS, START_SEEDS,
  cropById, seasonOf, seasonRate,
} from './config.js';

export function newGameState() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({ crop: null, growth: 0, moisture: 0, wateredToday: false });
  }
  const seeds = {};
  const basket = {};
  for (const [id, n] of Object.entries(START_SEEDS)) seeds[id] = n;
  return {
    screen: 'title', // title | play | pause | win
    seasonIndex: 0,
    day: 1, // day inside the season, 1..10
    yearDay: 1,
    coins: START_COINS,
    seeds,
    basket,
    plots,
    tool: 'can', // 'can' | 'hand' | 'seed:<cropId>'
    selectedSeed: 'lettuce',
    harvestedThisSeason: 0,
    seasonGoalMet: false,
    totalHarvested: 0,
    totalEarned: 0,
    totalPlanted: 0,
    timeOfDay: 0.25, // 0 = dawn, 1 = dusk
    muted: false,
    mouse: { x: -100, y: -100, inside: false },
    hoverPlot: -1,
    particles: [],
    floats: [],
    message: '',
    messageUntil: 0,
    nightFade: 0, // 0..1 while the night overlay is up
    nightTimer: 0,
    won: false,
    seasonSummary: null,
    bestSeasonHarvest: 0,
  };
}

export function seasonName(state) {
  return seasonOf(state).name;
}

export function seasonGoal(state) {
  return seasonOf(state).goal;
}

export function seedsTotal(state) {
  return Object.values(state.seeds).reduce((a, b) => a + b, 0);
}

export function basketTotal(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  let total = 0;
  for (const [id, n] of Object.entries(state.basket)) {
    const crop = cropById(id);
    if (crop) total += crop.sellPrice * n;
  }
  return total;
}

export function plotAt(state, bed, col) {
  return state.plots[bed * PLOTS_PER_BED + col];
}

/** What one night does: watered crops grow, soil dries, the calendar moves. */
export function advanceOneDay(state) {
  const season = seasonOf(state);
  let grew = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = cropById(plot.crop);
    const rate = seasonRate(crop, season.id);
    if (plot.moisture > 0 && rate > 0) {
      plot.growth = Math.min(crop.growDays, plot.growth + rate);
      grew++;
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
    plot.wateredToday = false;
  }
  state.day += 1;
  state.yearDay += 1;
  state.timeOfDay = 0.08;
  if (state.day > season.days) {
    state.day = 1;
    state.seasonIndex += 1;
    if (state.seasonIndex >= SEASONS.length) {
      state.won = true;
      state.screen = 'win';
      return { grew, seasonChanged: true, yearDone: true };
    }
    state.harvestedThisSeason = 0;
    state.seasonGoalMet = false;
    return { grew, seasonChanged: true, yearDone: false };
  }
  return { grew, seasonChanged: false, yearDone: false };
}

export function checkSeasonGoal(state) {
  if (!state.seasonGoalMet && state.harvestedThisSeason >= seasonGoal(state)) {
    state.seasonGoalMet = true;
    state.coins += seasonOf(state).bonus;
    state.totalEarned += seasonOf(state).bonus;
    return seasonOf(state).bonus;
  }
  return 0;
}
