// Sunnypatch Garden — where every clickable panel and button sits.
// render.js draws them, game.js reads clicks against them; one source of truth.

import { PANEL, BOTTOMBAR, CROPS } from './config.js';

export function topBarRects() {
  return {
    endDay: { x: 1064, y: 10, w: 96, h: 40 },
    pause: { x: 1168, y: 10, w: 40, h: 40 },
    sound: { x: 1216, y: 10, w: 40, h: 40 },
  };
}

export function calendarRect() {
  return { x: PANEL.x, y: PANEL.y, w: PANEL.w, h: 160 };
}

export function seedsRect() {
  return { x: PANEL.x, y: PANEL.y + 170, w: PANEL.w, h: 196 };
}

export function seedRowRect(i) {
  const base = seedsRect();
  return { x: base.x + 8, y: base.y + 34 + i * 26, w: base.w - 16, h: 24 };
}

export function basketRect() {
  return { x: PANEL.x, y: PANEL.y + 376, w: PANEL.w, h: 118 };
}

export function sellButtonRect() {
  const b = basketRect();
  return { x: b.x + b.w - 118, y: b.y + b.h - 34, w: 108, h: 26 };
}

export function toolButtonRect(i) {
  // Bottom bar: hand, watering can, then one button per seed.
  const total = 2 + CROPS.length;
  const w = 104;
  const gap = 8;
  const startX = 24;
  return { x: startX + i * (w + gap), y: BOTTOMBAR.y + 4, w, h: 44 };
}

export function toolCount() {
  return 2 + CROPS.length;
}

export function titleButtonRect() {
  return { x: 490, y: 520, w: 300, h: 64 };
}

export function winButtonRect() {
  return { x: 490, y: 540, w: 300, h: 64 };
}
