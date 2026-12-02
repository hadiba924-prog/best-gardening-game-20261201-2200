// Sunnypatch Garden — keyboard and mouse input.
// The game reads clicks and keys through a tiny queue the main loop drains.

import { GARDEN, BEDS, PLOTS_PER_BED } from './config.js';

export function createInput(canvas, onKey) {
  const input = {
    clicks: [], // {x, y} in canvas pixels
    mouse: { x: -100, y: -100, inside: false },
  };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouse.inside = false;
  });
  canvas.addEventListener('click', (event) => {
    input.clicks.push(toCanvas(event));
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    onKey(event.key);
  });
  return input;
}

/** Which bed/plot (if any) sits under a canvas point. -1 when none. */
export function plotIndexAt(x, y) {
  const plotW = (GARDEN.bedW - (PLOTS_PER_BED - 1) * GARDEN.plotGap) / PLOTS_PER_BED;
  const plotH = GARDEN.bedH - 18;
  for (let bed = 0; bed < BEDS; bed++) {
    const bedY = GARDEN.y + bed * (GARDEN.bedH + GARDEN.bedGap);
    if (y < bedY + 8 || y > bedY + 8 + plotH) continue;
    if (x < GARDEN.x || x > GARDEN.x + GARDEN.bedW) continue;
    const col = Math.floor((x - GARDEN.x) / (plotW + GARDEN.plotGap));
    if (col < 0 || col >= PLOTS_PER_BED) continue;
    const px = GARDEN.x + col * (plotW + GARDEN.plotGap);
    if (x < px || x > px + plotW) continue;
    return bed * PLOTS_PER_BED + col;
  }
  return -1;
}

export function plotRect(index) {
  const bed = Math.floor(index / PLOTS_PER_BED);
  const col = index % PLOTS_PER_BED;
  const plotW = (GARDEN.bedW - (PLOTS_PER_BED - 1) * GARDEN.plotGap) / PLOTS_PER_BED;
  const plotH = GARDEN.bedH - 18;
  return {
    x: GARDEN.x + col * (plotW + GARDEN.plotGap),
    y: GARDEN.y + bed * (GARDEN.bedH + GARDEN.bedGap) + 8,
    w: plotW,
    h: plotH,
  };
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
