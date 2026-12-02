// Sunnypatch Garden — boot: canvas, input, the game loop, and the
// ?shot= staging hook the screenshots use.

import { CANVAS_W, CANVAS_H } from './config.js';
import { newGameState } from './state.js';
import { drawGame } from './render.js';
import { createInput, plotIndexAt } from './input.js';
import { handleClick, handleKey, updateWorld } from './game.js';
import { setMuted } from './audio.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const shot = Number.parseInt(params.get('shot') ?? '', 10);
let state = Number.isInteger(shot) && shot >= 1 && shot <= 4
  ? shotState(shot)
  : newGameState();

const input = createInput(canvas, (key) => {
  const result = handleKey(state, key);
  if (result === 'restart') state = newGameState();
});

function restart() {
  state = newGameState();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // A real mouse move adopts the cursor; a staged screenshot keeps its own.
  if (input.mouse.inside) state.mouse = input.mouse;
  state.hoverPlot = state.screen === 'play' ? plotIndexAt(state.mouse.x, state.mouse.y) : -1;
  updateWorld(state, dt);
  while (input.clicks.length > 0) {
    const click = input.clicks.shift();
    const result = handleClick(state, click.x, click.y);
    if (result === 'restart') restart();
  }
  setMuted(state.muted);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
