// Sunnypatch Garden — fixed garden states for the entry's screenshots.
// ?shot=1..4 in the page URL jumps straight into a staged, playable garden
// so each screenshot shows the game at its best. Real play ignores this.

import { newGameState } from './state.js';

function setPlot(state, index, crop, growth, moisture) {
  const plot = state.plots[index];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.wateredToday = moisture > 0;
}

/** Stage a garden: beds with crops at several growth stages, can in hand. */
export function applyShot(state, shot) {
  state.screen = 'play';
  state.tool = 'can';
  state.timeOfDay = 0.3;
  if (shot === 1) {
    // Cover: high summer, every bed busy, stages 0-3 side by side.
    state.seasonIndex = 1;
    state.day = 6;
    state.coins = 84;
    state.seeds = { lettuce: 3, carrot: 5, sunflower: 4, tomato: 6, strawberry: 2, pumpkin: 2 };
    state.basket = { tomato: 3, carrot: 4, sunflower: 2 };
    state.harvestedThisSeason = 9;
    setPlot(state, 0, 'tomato', 0, 2);
    setPlot(state, 1, 'tomato', 1, 2);
    setPlot(state, 2, 'tomato', 2, 2);
    setPlot(state, 3, 'tomato', 3, 1);
    setPlot(state, 4, 'sunflower', 2, 2);
    setPlot(state, 5, 'sunflower', 1, 0);
    setPlot(state, 6, 'carrot', 3, 1);
    setPlot(state, 7, 'carrot', 2, 2);
    setPlot(state, 8, 'carrot', 1, 2);
    setPlot(state, 9, 'lettuce', 1, 2);
    setPlot(state, 10, 'lettuce', 0, 0);
    setPlot(state, 11, 'pumpkin', 2, 2);
    setPlot(state, 12, 'pumpkin', 3, 1);
    setPlot(state, 13, 'pumpkin', 1, 2);
    setPlot(state, 14, 'strawberry', 2, 2);
    setPlot(state, 15, 'strawberry', 3, 1);
    setPlot(state, 16, 'tomato', 2, 0);
    setPlot(state, 17, 'sunflower', 0, 2);
    setPlot(state, 19, 'carrot', 0, 2);
    setPlot(state, 20, 'lettuce', 1, 2);
    setPlot(state, 22, 'tomato', 1, 2);
    state.mouse = { x: 560, y: 330, inside: true };
    state.hoverPlot = 12;
  } else if (shot === 2) {
    // Watering in action: spring morning, droplets over a thirsty bed.
    state.seasonIndex = 0;
    state.day = 4;
    state.coins = 47;
    state.seeds = { lettuce: 5, carrot: 4, sunflower: 1, tomato: 1, strawberry: 2, pumpkin: 0 };
    state.basket = { lettuce: 2, carrot: 1 };
    state.harvestedThisSeason = 3;
    setPlot(state, 0, 'lettuce', 0, 2);
    setPlot(state, 1, 'lettuce', 1, 2);
    setPlot(state, 2, 'carrot', 1, 0);
    setPlot(state, 3, 'carrot', 2, 0);
    setPlot(state, 4, 'carrot', 0, 2);
    setPlot(state, 5, 'strawberry', 1, 2);
    setPlot(state, 6, 'strawberry', 0, 0);
    setPlot(state, 8, 'lettuce', 1, 0);
    setPlot(state, 9, 'carrot', 1, 2);
    setPlot(state, 10, 'lettuce', 0, 2);
    setPlot(state, 16, 'strawberry', 2, 0);
    setPlot(state, 17, 'carrot', 2, 2);
    state.mouse = { x: 320, y: 200, inside: true };
    state.hoverPlot = 3;
    state.wateringDemo = true;
    // Mid-water: droplets already falling over the hovered bed.
    for (let i = 0; i < 14; i++) {
      state.particles.push({
        kind: 'drop',
        x: 300 + Math.random() * 80,
        y: 150 + Math.random() * 40,
        vy: 120,
        vx: (Math.random() - 0.5) * 20,
        life: 0.8,
        age: Math.random() * 0.3,
      });
    }
  } else if (shot === 3) {
    // Autumn harvest: a full basket, pumpkins ripe, seeds well stocked.
    state.seasonIndex = 2;
    state.day = 8;
    state.coins = 126;
    state.seeds = { lettuce: 6, carrot: 8, sunflower: 3, tomato: 4, strawberry: 5, pumpkin: 4 };
    state.basket = { pumpkin: 4, strawberry: 5, tomato: 3, carrot: 6, lettuce: 2, sunflower: 2 };
    state.harvestedThisSeason = 10;
    state.seasonGoalMet = true;
    setPlot(state, 0, 'pumpkin', 5, 1);
    setPlot(state, 1, 'pumpkin', 5, 1);
    setPlot(state, 2, 'pumpkin', 4, 2);
    setPlot(state, 3, 'pumpkin', 3, 2);
    setPlot(state, 4, 'strawberry', 4, 1);
    setPlot(state, 5, 'strawberry', 4, 1);
    setPlot(state, 6, 'strawberry', 3, 2);
    setPlot(state, 7, 'carrot', 2, 2);
    setPlot(state, 8, 'carrot', 1, 2);
    setPlot(state, 9, 'carrot', 2, 0);
    setPlot(state, 10, 'lettuce', 1, 2);
    setPlot(state, 11, 'tomato', 3, 1);
    setPlot(state, 12, 'tomato', 2, 2);
    setPlot(state, 16, 'pumpkin', 2, 2);
    setPlot(state, 17, 'strawberry', 1, 2);
    setPlot(state, 18, 'carrot', 0, 2);
    setPlot(state, 20, 'lettuce', 0, 2);
    state.mouse = { x: 200, y: 200, inside: true };
    state.hoverPlot = 0;
  } else {
    // Winter: the calendar turns, hardy crops keep going under snow.
    state.seasonIndex = 3;
    state.day = 2;
    state.coins = 58;
    state.seeds = { lettuce: 4, carrot: 6, sunflower: 0, tomato: 0, strawberry: 1, pumpkin: 0 };
    state.basket = { carrot: 3, lettuce: 2 };
    state.harvestedThisSeason = 2;
    setPlot(state, 0, 'carrot', 1, 2);
    setPlot(state, 1, 'carrot', 2, 2);
    setPlot(state, 2, 'lettuce', 1, 2);
    setPlot(state, 3, 'lettuce', 0, 0);
    setPlot(state, 8, 'carrot', 0, 2);
    setPlot(state, 9, 'lettuce', 1, 0);
    setPlot(state, 16, 'carrot', 2, 1);
    setPlot(state, 17, 'carrot', 1, 2);
    state.mouse = { x: 700, y: 470, inside: true };
    state.hoverPlot = 17;
  }
  state.message = '';
  return state;
}

export function shotState(shot) {
  return applyShot(newGameState(), shot);
}
