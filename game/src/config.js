// Sunnypatch Garden — crop, season and tuning data.
// One crop's whole story lives here: what it costs, what it sells for,
// how many watered days it needs, and how much it likes each season.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 10, skyTop: '#8ec9ee', skyMid: '#cfeecb', skyBot: '#ffe9a8', soil: '#7a5230', grass: '#79b657', goal: 8, bonus: 20 },
  { id: 'summer', name: 'Summer', days: 10, skyTop: '#3f9be0', skyMid: '#a5dcf5', skyBot: '#fff3b0', soil: '#8a5a33', grass: '#5da244', goal: 12, bonus: 30 },
  { id: 'autumn', name: 'Autumn', days: 10, skyTop: '#e8a34c', skyMid: '#f6cf8a', skyBot: '#fbeec3', soil: '#6e4526', grass: '#b98a3e', goal: 10, bonus: 25 },
  { id: 'winter', name: 'Winter', days: 10, skyTop: '#9db8cc', skyMid: '#d7e4ec', skyBot: '#f4f7f8', soil: '#5d4632', grass: '#a9bfa4', goal: 6, bonus: 15 },
];

// Growth rate per watered day in each season. 1 = a full day of growth,
// 0.5 = half a day, 0 = too cold or too hot to grow at all.
export const CROPS = [
  {
    id: 'lettuce', name: 'Lettuce', seedPrice: 2, sellPrice: 5, growDays: 1,
    rates: { spring: 1, summer: 0.5, autumn: 1, winter: 0.5 },
    leaf: '#7ec850', dark: '#4d8f2f', fruit: '#a8e07a', blurb: 'Fast and forgiving.',
  },
  {
    id: 'carrot', name: 'Carrot', seedPrice: 3, sellPrice: 9, growDays: 2,
    rates: { spring: 1, summer: 1, autumn: 1, winter: 0.5 },
    leaf: '#3f9e4d', dark: '#2c7a35', fruit: '#ff8c2e', blurb: 'Grows in any season.',
  },
  {
    id: 'sunflower', name: 'Sunflower', seedPrice: 4, sellPrice: 11, growDays: 2,
    rates: { spring: 0.5, summer: 1, autumn: 0.5, winter: 0 },
    leaf: '#4d8f2f', dark: '#356b1e', fruit: '#ffd23e', blurb: 'Loves the summer sun.',
  },
  {
    id: 'tomato', name: 'Tomato', seedPrice: 5, sellPrice: 14, growDays: 3,
    rates: { spring: 0.5, summer: 1, autumn: 0.5, winter: 0 },
    leaf: '#3e8f3e', dark: '#2c6b2c', fruit: '#e63b2e', blurb: 'Summer star, slow in cold.',
  },
  {
    id: 'strawberry', name: 'Strawberry', seedPrice: 7, sellPrice: 22, growDays: 4,
    rates: { spring: 1, summer: 0.5, autumn: 1, winter: 0 },
    leaf: '#3f9e4d', dark: '#2c7a35', fruit: '#ff4d6d', blurb: 'Sweet, worth the wait.',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', seedPrice: 8, sellPrice: 28, growDays: 5,
    rates: { spring: 0.25, summer: 0.5, autumn: 1, winter: 0 },
    leaf: '#4d8f2f', dark: '#356b1e', fruit: '#ff7a1a', blurb: 'Autumn jackpot, needs patience.',
  },
];

export const BEDS = 3;
export const PLOTS_PER_BED = 8;
export const PLOT_COUNT = BEDS * PLOTS_PER_BED;

export const START_COINS = 30;
export const START_SEEDS = { lettuce: 4, carrot: 3, sunflower: 2, tomato: 2, strawberry: 1, pumpkin: 1 };

// Garden geometry: three long beds on the left, panels on the right.
export const GARDEN = { x: 24, y: 96, bedW: 852, bedH: 148, bedGap: 22, plotGap: 8 };
export const PANEL = { x: 900, y: 72, w: 356 };
export const TOPBAR = { h: 60 };
export const BOTTOMBAR = { y: 656, h: 52 };

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function seasonRate(crop, seasonId) {
  return crop.rates[seasonId] ?? 0;
}

/** Growth stage 0..3 from accumulated watered growth (0 = just sown). */
export function growthStage(crop, growth) {
  if (growth <= 0) return 0;
  if (growth >= crop.growDays) return 3;
  return Math.min(2, Math.floor((growth / crop.growDays) * 3));
}

export function isMature(plot) {
  if (!plot.crop) return false;
  return plot.growth >= cropById(plot.crop).growDays;
}
