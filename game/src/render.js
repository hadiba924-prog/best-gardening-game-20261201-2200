// Sunnypatch Garden — everything the player sees, drawn on one canvas.
// Beds and plants are the hero; the panels carry the calendar, seeds and basket.

import {
  CANVAS_W, CANVAS_H, SEASONS, CROPS, GARDEN, PANEL, TOPBAR, BOTTOMBAR,
  cropById, seasonOf, seasonRate, growthStage, isMature,
} from './config.js';
import { basketTotal, basketValue, seasonGoal, seedsTotal } from './state.js';
import { plotRect } from './input.js';
import {
  topBarRects, calendarRect, seedsRect, seedRowRect, basketRect, sellButtonRect,
  toolButtonRect, titleButtonRect, winButtonRect,
} from './layout.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The watering can, drawn at (x, y) pointing down-right. */
export function drawWateringCan(ctx, x, y, s, tilt = 0.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  // Spout with rose head.
  ctx.strokeStyle = '#5b7d8a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(52, -26);
  ctx.stroke();
  ctx.fillStyle = '#7fa6b5';
  ctx.beginPath();
  ctx.arc(56, -28, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a6b78';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(52 + i * 3, -32 + (i % 2) * 6, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body.
  ctx.fillStyle = '#3f9e4d';
  rr(ctx, -26, -22, 52, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#57b866';
  rr(ctx, -22, -18, 44, 16, 8);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2c7a35';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-26, 0, 16, Math.PI * 0.55, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawSeedPacket(ctx, crop, x, y, w, h) {
  ctx.fillStyle = '#fff8e6';
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = crop.dark;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 4);
  ctx.stroke();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2 - 3, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2 - 3, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.arc(x + w / 2 - 1.5, y + h / 2 - 4.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

/** One crop at one growth stage, rooted at (cx, baseY) inside a plot. */
function drawPlant(ctx, crop, stage, cx, baseY, scale) {
  const s = scale;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    ctx.fillStyle = '#5d3a1e';
    ctx.beginPath();
    ctx.ellipse(0, -2 * s, 12 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, -4 * s, -4 * s, 10 * s, -0.7, crop.leaf);
    leaf(ctx, 4 * s, -4 * s, 10 * s, 0.7, crop.leaf);
    ctx.restore();
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = crop.dark;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(2 * s, -14 * s, 0, -24 * s);
    ctx.stroke();
    leaf(ctx, -3 * s, -12 * s, 14 * s, -0.9, crop.leaf);
    leaf(ctx, 3 * s, -16 * s, 14 * s, 0.9, crop.leaf);
    leaf(ctx, 0, -24 * s, 12 * s, 0, crop.leaf);
    ctx.restore();
    return;
  }
  // Stages 2 and 3 share a body; stage 3 adds the fruit.
  const big = stage === 3;
  if (crop.id === 'sunflower') {
    ctx.strokeStyle = crop.dark;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4 * s, -30 * s, 2 * s, big ? -58 * s : -42 * s);
    ctx.stroke();
    leaf(ctx, -4 * s, -20 * s, 16 * s, -1.0, crop.leaf);
    leaf(ctx, 6 * s, -30 * s, 16 * s, 1.0, crop.leaf);
    if (big) {
      const hy = -62 * s;
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(2 * s + Math.cos(a) * 13 * s, hy + Math.sin(a) * 13 * s, 7 * s, 4 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a12';
      ctx.beginPath();
      ctx.arc(2 * s, hy, 10 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'pumpkin') {
    ctx.strokeStyle = crop.dark;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(-14 * s, 0);
    ctx.quadraticCurveTo(0, -16 * s, 16 * s, -4 * s);
    ctx.stroke();
    leaf(ctx, -8 * s, -10 * s, 15 * s, -0.8, crop.leaf);
    leaf(ctx, 8 * s, -8 * s, 15 * s, 0.8, crop.leaf);
    if (big) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(2 * s, -12 * s, 17 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d95f00';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.ellipse(2 * s, -12 * s, 9 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = crop.dark;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(2 * s, -24 * s);
      ctx.quadraticCurveTo(6 * s, -30 * s, 10 * s, -28 * s);
      ctx.stroke();
    }
  } else if (crop.id === 'carrot') {
    for (let i = -2; i <= 2; i++) {
      leaf(ctx, i * 5 * s, -6 * s, big ? 26 * s : 18 * s, i * 0.35, i % 2 === 0 ? crop.leaf : crop.dark);
    }
    if (big) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(-7 * s, -4 * s);
      ctx.lineTo(7 * s, -4 * s);
      ctx.lineTo(0, 8 * s);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.id === 'lettuce') {
    ctx.fillStyle = crop.leaf;
    const r = big ? 20 * s : 13 * s;
    for (const [dx, dy, rad] of [[-8, -8, 0.7], [8, -8, 0.7], [0, -14, 0.8], [-4, -4, 0.75], [5, -4, 0.75]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, rad * r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, -10 * s, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Tomato and strawberry: leafy bush, fruit at stage 3.
    ctx.fillStyle = crop.leaf;
    const r = big ? 18 * s : 12 * s;
    for (const [dx, dy, rad] of [[-10, -8, 0.8], [10, -8, 0.8], [0, -16, 0.9], [0, -6, 0.85], [-13, -2, 0.6], [13, -2, 0.6]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, rad * r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (big) {
      ctx.fillStyle = crop.fruit;
      const spots = crop.id === 'tomato'
        ? [[-9, -12, 5.5], [8, -14, 5], [0, -4, 5.5], [12, -4, 4]]
        : [[-8, -10, 3.5], [7, -13, 3.5], [1, -3, 3.5], [11, -2, 3]];
      for (const [dx, dy, rad] of spots) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, rad * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawSky(ctx, state, now) {
  const season = seasonOf(state);
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, season.skyTop);
  g.addColorStop(0.55, season.skyMid);
  g.addColorStop(1, season.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Sun rides across the sky as the day passes.
  const t = state.timeOfDay;
  const sunX = 120 + t * 1040;
  const sunY = 150 - Math.sin(t * Math.PI) * 90;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 77, 0.35)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((now * 6 + i * 430) % 1500) - 120;
    const cy = 56 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Season drift: petals, leaves or snow.
  const driftColor = season.id === 'winter' ? 'rgba(255,255,255,0.9)' : season.id === 'autumn' ? '#e07840' : season.id === 'spring' ? '#f7b8d0' : 'rgba(255,255,255,0.5)';
  ctx.fillStyle = driftColor;
  for (let i = 0; i < 14; i++) {
    const dx = ((now * (10 + i * 2) + i * 173) % 1400) - 60;
    const dy = ((now * (16 + i * 3) + i * 97) % 760) - 20;
    ctx.beginPath();
    ctx.arc(dx, dy, season.id === 'winter' ? 3 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBeds(ctx, state) {
  const season = seasonOf(state);
  for (let bed = 0; bed < 3; bed++) {
    const bedY = GARDEN.y + bed * (GARDEN.bedH + GARDEN.bedGap);
    text(ctx, `BED ${bed + 1}`, GARDEN.x + 4, bedY - 8, 13, 'rgba(60,40,20,0.75)');
    // Wooden frame.
    ctx.fillStyle = '#8a5a33';
    rr(ctx, GARDEN.x - 6, bedY - 2, GARDEN.bedW + 12, GARDEN.bedH + 4, 10);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    rr(ctx, GARDEN.x - 3, bedY + 1, GARDEN.bedW + 6, GARDEN.bedH - 2, 8);
    ctx.fill();
    for (let col = 0; col < 8; col++) {
      const index = bed * 8 + col;
      const plot = state.plots[index];
      const r = plotRect(index);
      const moist = plot.moisture > 0;
      ctx.fillStyle = moist ? '#4a2c14' : season.soil;
      rr(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 3; f++) {
        const fy = r.y + (r.h / 4) * f;
        ctx.beginPath();
        ctx.moveTo(r.x + 8, fy);
        ctx.lineTo(r.x + r.w - 8, fy);
        ctx.stroke();
      }
      if (plot.crop) {
        const crop = cropById(plot.crop);
        const stage = growthStage(crop, plot.growth);
        drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 12, 1.05);
        if (isMature(plot)) {
          const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 280);
          ctx.strokeStyle = `rgba(255, 215, 0, ${0.55 + 0.4 * pulse})`;
          ctx.lineWidth = 3;
          rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
          ctx.stroke();
          text(ctx, 'READY!', r.x + r.w / 2, r.y + 14, 11, '#ffe14d', 'bold', 'center');
        } else if (plot.wateredToday) {
          // Small drawn droplet badge: this bed was watered today.
          ctx.fillStyle = '#5ec8f2';
          ctx.beginPath();
          ctx.arc(r.x + r.w - 13, r.y + 14, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(r.x + r.w - 13, r.y + 8);
          ctx.quadraticCurveTo(r.x + r.w - 9, r.y + 14, r.x + r.w - 13, r.y + 17);
          ctx.quadraticCurveTo(r.x + r.w - 17, r.y + 14, r.x + r.w - 13, r.y + 8);
          ctx.fill();
        }
      } else {
        text(ctx, '+', r.x + r.w / 2, r.y + r.h / 2, 30, 'rgba(255,255,255,0.35)', 'bold', 'center');
      }
      if (state.hoverPlot === index && state.screen === 'play') {
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 3;
        rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8);
        ctx.stroke();
      }
    }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(40, 60, 30, 0.88)';
  ctx.fillRect(0, 0, CANVAS_W, TOPBAR.h);
  text(ctx, '🌻 SUNNYPATCH GARDEN', 24, 31, 24, '#ffe14d');
  text(ctx, `🪙 ${state.coins}`, 420, 31, 22, '#ffffff');
  const season = seasonOf(state);
  text(ctx, `${season.name}  •  Day ${state.day} / ${season.days}`, 620, 31, 20, '#ffffff', 'bold', 'center');
  // Season goal progress.
  const goal = seasonGoal(state);
  const done = Math.min(state.harvestedThisSeason, goal);
  const gx = 760;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, gx, 20, 150, 20, 10);
  ctx.fill();
  ctx.fillStyle = state.seasonGoalMet ? '#7ed957' : '#ffb703';
  rr(ctx, gx, 20, Math.max(20, (150 * done) / goal), 20, 10);
  ctx.fill();
  text(ctx, `Goal ${done}/${goal} 🍅`, gx + 75, 31, 14, '#ffffff', 'bold', 'center');
  const bar = topBarRects();
  ctx.fillStyle = '#ffb703';
  rr(ctx, bar.endDay.x, bar.endDay.y, bar.endDay.w, bar.endDay.h, 10);
  ctx.fill();
  text(ctx, 'END DAY ⏰', bar.endDay.x + bar.endDay.w / 2, bar.endDay.y + 21, 15, '#4a2c00', 'bold', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, bar.pause.x, bar.pause.y, bar.pause.w, bar.pause.h, 10);
  ctx.fill();
  text(ctx, 'II', bar.pause.x + 20, bar.pause.y + 21, 16, '#ffffff', 'bold', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, bar.sound.x, bar.sound.y, bar.sound.w, bar.sound.h, 10);
  ctx.fill();
  text(ctx, state.muted ? '🔇' : '🔊', bar.sound.x + 20, bar.sound.y + 21, 16, '#ffffff', 'bold', 'center');
}

function drawCalendar(ctx, state) {
  const r = calendarRect();
  const season = seasonOf(state);
  ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  text(ctx, '📅  SEASON CALENDAR', r.x + 14, r.y + 20, 16, '#7a4a12');
  text(ctx, season.name, r.x + 14, r.y + 52, 30, '#3d6b1e');
  text(ctx, `Day ${state.day} of ${season.days}`, r.x + 150, r.y + 46, 16, '#5a4632');
  const next = SEASONS[(state.seasonIndex + 1) % SEASONS.length];
  text(ctx, `Next: ${next.name}`, r.x + 150, r.y + 70, 14, '#8a6a3a');
  // Ten day cells.
  for (let d = 1; d <= season.days; d++) {
    const cx = r.x + 14 + ((d - 1) % 5) * 66;
    const cy = r.y + 88 + Math.floor((d - 1) / 5) * 26;
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.fillStyle = isToday ? '#ffb703' : isPast ? '#c9e7a8' : '#ffffff';
    rr(ctx, cx, cy, 58, 20, 6);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#7a4a12' : '#d9c9a8';
    ctx.lineWidth = isToday ? 2.5 : 1;
    rr(ctx, cx, cy, 58, 20, 6);
    ctx.stroke();
    text(ctx, isToday ? `★ ${d}` : `${d}`, cx + 29, cy + 11, 13, isToday ? '#4a2c00' : '#5a4632', 'bold', 'center');
  }
  text(ctx, state.seasonGoalMet ? '✓ Season goal met!' : `Harvest ${seasonGoal(state) - state.harvestedThisSeason} more for the bonus`, r.x + 14, r.y + 148, 13, state.seasonGoalMet ? '#3d8f2f' : '#7a4a12');
}

function drawSeeds(ctx, state) {
  const r = seedsRect();
  const season = seasonOf(state);
  ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  text(ctx, '🌱  SEED SHOP  —  click a row to buy', r.x + 14, r.y + 18, 15, '#7a4a12');
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const row = seedRowRect(i);
    const selected = state.tool === `seed:${crop.id}`;
    const rate = seasonRate(crop, season.id);
    if (selected) {
      ctx.fillStyle = '#ffe9a8';
      rr(ctx, row.x, row.y, row.w, row.h, 6);
      ctx.fill();
    }
    drawSeedPacket(ctx, crop, row.x + 4, row.y + 3, 18, 18);
    text(ctx, crop.name, row.x + 30, row.y + 13, 14, '#3d2c14');
    const rateMark = rate === 1 ? '★' : rate >= 0.5 ? '◐' : rate > 0 ? '△' : '✕';
    const rateColor = rate === 1 ? '#3d8f2f' : rate >= 0.5 ? '#b8860b' : '#c0392b';
    text(ctx, rateMark, row.x + 150, row.y + 13, 14, rateColor, 'bold', 'center');
    text(ctx, `x${state.seeds[crop.id] ?? 0}`, row.x + 210, row.y + 13, 14, '#3d2c14', 'bold', 'center');
    text(ctx, `${crop.seedPrice}c`, row.x + 262, row.y + 13, 14, '#8a6a3a', 'bold', 'center');
    text(ctx, `${crop.growDays}d`, row.x + 306, row.y + 13, 13, '#8a6a3a', 'bold', 'center');
  }
}

function drawBasket(ctx, state) {
  const r = basketRect();
  ctx.fillStyle = 'rgba(255, 251, 235, 0.96)';
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  text(ctx, '🧺  HARVEST BASKET', r.x + 14, r.y + 18, 15, '#7a4a12');
  const items = CROPS.filter((c) => (state.basket[c.id] ?? 0) > 0);
  if (items.length === 0) {
    text(ctx, 'Empty — harvest ripe crops!', r.x + 14, r.y + 48, 14, '#8a6a3a');
  } else {
    let x = r.x + 14;
    let y = r.y + 48;
    for (const crop of items) {
      const n = state.basket[crop.id];
      drawSeedPacket(ctx, crop, x, y, 20, 20);
      text(ctx, `x${n}`, x + 26, y + 11, 14, '#3d2c14', 'bold');
      x += 62;
      if (x > r.x + r.w - 70) { x = r.x + 14; y += 28; }
    }
  }
  const sell = sellButtonRect();
  const value = basketValue(state);
  ctx.fillStyle = value > 0 ? '#3d8f2f' : '#b9b09a';
  rr(ctx, sell.x, sell.y, sell.w, sell.h, 8);
  ctx.fill();
  text(ctx, `SELL  ${value}c`, sell.x + sell.w / 2, sell.y + 14, 14, '#ffffff', 'bold', 'center');
  text(ctx, `Basket: ${basketTotal(state)}  •  Seeds: ${seedsTotal(state)}`, r.x + 14, r.y + r.h - 14, 13, '#5a4632');
}

function drawInHand(ctx, state) {
  const y = PANEL.y + 504;
  ctx.fillStyle = 'rgba(40, 60, 30, 0.85)';
  rr(ctx, PANEL.x, y, PANEL.w, 56, 12);
  ctx.fill();
  text(ctx, 'IN HAND:', PANEL.x + 14, y + 15, 13, '#cfe8b8');
  if (state.tool === 'can') {
    drawWateringCan(ctx, PANEL.x + 52, y + 36, 0.62, 0.2);
    text(ctx, 'Watering Can', PANEL.x + 100, y + 19, 15, '#ffffff');
    text(ctx, 'Click a planted bed to water it', PANEL.x + 104, y + 40, 13, '#cfe8b8');
  } else if (state.tool.startsWith('seed:')) {
    const crop = cropById(state.selectedSeed);
    if (crop) {
      drawSeedPacket(ctx, crop, PANEL.x + 52, y + 15, 26, 26);
      text(ctx, `${crop.name} seeds`, PANEL.x + 96, y + 19, 15, '#ffffff');
      text(ctx, 'Click an empty bed to plant', PANEL.x + 96, y + 40, 13, '#cfe8b8');
    }
  } else {
    text(ctx, 'Hand', PANEL.x + 104, y + 19, 15, '#ffffff');
    text(ctx, 'Click ripe crops to harvest', PANEL.x + 104, y + 40, 13, '#cfe8b8');
  }
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = 'rgba(40, 60, 30, 0.88)';
  ctx.fillRect(0, BOTTOMBAR.y, CANVAS_W, BOTTOMBAR.h);
  for (let i = 0; i < 2 + CROPS.length; i++) {
    const r = toolButtonRect(i);
    const active = i === 0 ? state.tool === 'hand' : i === 1 ? state.tool === 'can' : state.tool === `seed:${CROPS[i - 2].id}`;
    ctx.fillStyle = active ? '#ffb703' : 'rgba(255,255,255,0.16)';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    const label = i === 0 ? '✋ Hand' : i === 1 ? '🚿 Can' : CROPS[i - 2].name;
    const key = i === 0 ? 'X' : i === 1 ? 'C' : `${i - 1}`;
    text(ctx, label, r.x + r.w / 2, r.y + 16, 14, active ? '#4a2c00' : '#ffffff', 'bold', 'center');
    text(ctx, `[${key}]`, r.x + r.w / 2, r.y + 33, 11, active ? '#4a2c00' : 'rgba(255,255,255,0.65)', 'bold', 'center');
  }
  text(ctx, 'Click a bed to plant • water daily • Space = End Day', 1256, BOTTOMBAR.y + 27, 13, 'rgba(255,255,255,0.8)', 'bold', 'right');
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const alpha = Math.max(0, 1 - p.age / p.life);
    if (p.kind === 'drop') {
      ctx.fillStyle = `rgba(94, 200, 242, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.age * 6);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
  }
  for (const f of state.floats) {
    const alpha = Math.max(0, 1 - f.age / f.life);
    ctx.globalAlpha = alpha;
    text(ctx, f.text, f.x, f.y, 16, f.color, 'bold', 'center');
    ctx.globalAlpha = 1;
  }
}

function drawMessage(ctx, state) {
  if (!state.message) return;
  ctx.font = "bold 16px system-ui, sans-serif";
  const w = ctx.measureText(state.message).width + 36;
  const x = (CANVAS_W - w) / 2;
  ctx.fillStyle = 'rgba(40, 60, 30, 0.92)';
  rr(ctx, x, 72, w, 36, 18);
  ctx.fill();
  text(ctx, state.message, CANVAS_W / 2, 91, 16, '#ffffff', 'bold', 'center');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(30, 50, 25, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, '🌻', CANVAS_W / 2, 150, 90, '#ffe14d', 'bold', 'center');
  text(ctx, 'SUNNYPATCH GARDEN', CANVAS_W / 2, 240, 58, '#ffffff', 'bold', 'center');
  text(ctx, 'Grow a whole year of seasons — plant, water, harvest, sell!', CANVAS_W / 2, 292, 22, '#ffe9a8', 'bold', 'center');
  text(ctx, 'Pick a seed, click an empty bed to plant it. Water it every day with the can.', CANVAS_W / 2, 340, 18, '#ffffff', 'bold', 'center');
  text(ctx, 'Harvest when a crop says READY, sell the basket, and meet each season’s goal.', CANVAS_W / 2, 368, 18, '#ffffff', 'bold', 'center');
  text(ctx, 'Some crops love summer, some love autumn — plant what the season rewards.', CANVAS_W / 2, 396, 18, '#ffffff', 'bold', 'center');
  text(ctx, 'Keys: 1–6 seeds  •  C watering can  •  Space end day  •  S sell  •  P pause', CANVAS_W / 2, 440, 16, '#cfe8b8', 'bold', 'center');
  const b = titleButtonRect();
  ctx.fillStyle = '#ffb703';
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.fill();
  text(ctx, '▶  START GARDENING', b.x + b.w / 2, b.y + 33, 22, '#4a2c00', 'bold', 'center');
  text(ctx, 'An original game — every plant, sound and pixel drawn in code.', CANVAS_W / 2, 640, 14, 'rgba(255,255,255,0.75)', 'bold', 'center');
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'PAUSED', CANVAS_W / 2, 330, 52, '#ffffff', 'bold', 'center');
  text(ctx, 'Press P or click II to keep gardening', CANVAS_W / 2, 384, 20, '#ffe9a8', 'bold', 'center');
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(30, 50, 25, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, '🎉  YEAR COMPLETE!  🎉', CANVAS_W / 2, 220, 52, '#ffe14d', 'bold', 'center');
  text(ctx, 'Four seasons of Sunnypatch Garden — well grown!', CANVAS_W / 2, 272, 22, '#ffffff', 'bold', 'center');
  text(ctx, `Crops harvested: ${state.totalHarvested}`, CANVAS_W / 2, 340, 22, '#ffffff', 'bold', 'center');
  text(ctx, `Seeds planted: ${state.totalPlanted}`, CANVAS_W / 2, 376, 22, '#ffffff', 'bold', 'center');
  text(ctx, `Coins earned: ${state.totalEarned}   •   Coins in pocket: ${state.coins}`, CANVAS_W / 2, 412, 22, '#ffffff', 'bold', 'center');
  const b = winButtonRect();
  ctx.fillStyle = '#ffb703';
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.fill();
  text(ctx, '↻  PLAY ANOTHER YEAR', b.x + b.w / 2, b.y + 33, 22, '#4a2c00', 'bold', 'center');
}

export function drawGame(ctx, state) {
  const now = performance.now() / 1000;
  drawSky(ctx, state, now);
  // Soft grass strip behind the beds.
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(0, GARDEN.y - 30, CANVAS_W, 560);
  drawBeds(ctx, state);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawSeeds(ctx, state);
  drawBasket(ctx, state);
  drawInHand(ctx, state);
  drawBottomBar(ctx, state);
  drawParticles(ctx, state);
  drawMessage(ctx, state);
  // Watering can follows the mouse while the can is in hand.
  if (state.screen === 'play' && state.tool === 'can' && state.mouse.inside) {
    drawWateringCan(ctx, state.mouse.x - 8, state.mouse.y - 6, 0.9, 0.3);
  }
  if (state.screen === 'play' && state.tool.startsWith('seed:') && state.mouse.inside) {
    const crop = cropById(state.selectedSeed);
    if (crop) drawSeedPacket(ctx, crop, state.mouse.x - 12, state.mouse.y - 30, 24, 24);
  }
  if (state.nightFade > 0) {
    ctx.fillStyle = `rgba(10, 16, 40, ${state.nightFade * 0.55})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    if (state.nightFade > 0.6) text(ctx, '🌙  Night falls over Sunnypatch…', CANVAS_W / 2, 360, 30, '#ffffff', 'bold', 'center');
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'pause') drawPause(ctx);
  if (state.screen === 'win') drawWin(ctx, state);
}
