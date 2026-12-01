// shots.js — deterministic staging for the screenshots.
// ?shot=start  — a thriving spring garden behind the title banner (COVER).
// ?shot=play   — mid-summer, can in hand, droplets mid-air over a plot.
// ?shot=harvest — late autumn, ripe crops everywhere, basket full.
// ?shot=end    — the frost has come; end panel over a withered garden.
// Every staged state is built from a seeded RNG, so the same URL always
// renders the same picture.
import { CONFIG, mulberry32 } from './config.js';
import { CROPS } from './crops.js';
import { stagePour } from './water.js';
import { plotRect } from './input.js';

function setPlot(world, bed, slot, cropId, growth, opts = {}) {
  const plot = world.plots[bed * CONFIG.plotsPerBed + slot];
  plot.crop = cropId;
  plot.growth = growth;
  plot.watered = !!opts.watered;
  plot.weed = !!opts.weed;
  plot.pest = !!opts.pest;
  plot.withered = !!opts.withered;
}

export function stageShot(shot, seed, world, water, input) {
  const rng = mulberry32(seed || 1);
  if (shot === 'start') {
    world.day = 4;
    world.coins = 34;
    // A garden already alive: every growth stage on show.
    const plan = [
      [0, 0, 'tomato', 1.0], [0, 1, 'carrot', 0.5], [0, 2, 'lettuce', 1.0],
      [0, 3, 'pumpkin', 0.15], [0, 4, 'corn', 0.7], [0, 5, 'strawberry', 0.9],
      [1, 0, 'sunflower', 0.7], [1, 1, 'bean', 0.4], [1, 2, 'pepper', 1.0],
      [1, 3, 'cucumber', 0.2], [1, 4, 'potato', 0.55], [1, 5, 'eggplant', 0.85],
      [2, 0, 'carrot', 1.0], [2, 1, 'tomato', 0.35], [2, 2, 'corn', 1.0],
      [2, 3, 'lettuce', 0.6], [2, 4, 'strawberry', 0.25], [2, 5, 'bean', 1.0],
      [3, 0, 'pumpkin', 0.45], [3, 1, 'sunflower', 1.0], [3, 2, 'pepper', 0.3],
      [3, 3, 'potato', 0.8], [3, 4, 'cucumber', 1.0], [3, 5, 'eggplant', 0.1],
    ];
    for (const [b, s, id, g] of plan) setPlot(world, b, s, id, g, { watered: g < 1 && rng() > 0.5 });
    setPlot(world, 1, 3, 'cucumber', 0.2, { weed: true });
    setPlot(world, 2, 4, 'strawberry', 0.25, { pest: true });
    world.harvested = { tomato: 2, carrot: 1 };
    world.harvestedTotal = 3;
    world.plantedTotal = 24;
    world.tool = 'can';
    world.canLevel = 4;
    world.selectedSeed = 0;
    world.message = 'Spring — Day 4 of 7. Water, weed and harvest before the frost.';
    // Can in hand below the title banner, over the bottom bed, droplets arcing.
    input.mouseX = 900;
    input.mouseY = 600;
    const r = plotRect(3, 4);
    stagePour(water, 900, 592, r.x + r.w / 2, r.y + r.h / 2);
  } else if (shot === 'play') {
    world.day = 11; // Summer, day 4
    world.coins = 58;
    const plan = [
      [0, 0, 'tomato', 1.0], [0, 1, 'corn', 0.7], [0, 2, 'pepper', 0.5],
      [0, 3, 'sunflower', 0.9], [0, 4, 'bean', 1.0], [0, 5, 'cucumber', 0.35],
      [1, 0, 'pumpkin', 0.4], [1, 1, 'tomato', 0.6], [1, 2, 'eggplant', 0.75],
      [1, 3, 'corn', 0.2], [1, 4, 'strawberry', 1.0], [1, 5, 'potato', 0.55],
      [2, 0, 'carrot', 0.8], [2, 1, 'lettuce', 1.0], [2, 2, 'pepper', 1.0],
      [2, 3, 'bean', 0.3], [2, 4, 'sunflower', 0.6], [2, 5, 'pumpkin', 0.15],
      [3, 0, 'cucumber', 0.9], [3, 1, 'tomato', 0.45], [3, 2, 'corn', 1.0],
      [3, 3, 'eggplant', 0.35], [3, 4, 'potato', 1.0], [3, 5, 'carrot', 0.25],
    ];
    for (const [b, s, id, g] of plan) setPlot(world, b, s, id, g, { watered: rng() > 0.6 });
    setPlot(world, 0, 5, 'cucumber', 0.35, { weed: true });
    setPlot(world, 2, 3, 'bean', 0.3, { pest: true });
    world.harvested = { tomato: 3, bean: 2, lettuce: 1, corn: 1 };
    world.harvestedTotal = 7;
    world.plantedTotal = 24;
    world.tool = 'can';
    world.canLevel = 5;
    world.selectedSeed = 4;
    world.message = 'Summer — Day 4 of 7. The sun is strong: water often!';
    input.mouseX = 620;
    input.mouseY = 420;
    const r = plotRect(2, 1);
    stagePour(water, 620, 412, r.x + r.w / 2, r.y + r.h / 2);
  } else if (shot === 'harvest') {
    world.day = 21; // Autumn, day 7 — frost eve
    world.coins = 96;
    const ripe = ['tomato', 'pumpkin', 'corn', 'pepper', 'eggplant', 'potato', 'sunflower', 'bean'];
    for (let b = 0; b < 4; b++) {
      for (let s = 0; s < 6; s++) {
        const id = ripe[(b * 6 + s) % ripe.length];
        const g = s % 3 === 0 ? 0.7 : 1.0;
        setPlot(world, b, s, id, g, { watered: g < 1 });
      }
    }
    world.harvested = { tomato: 5, pumpkin: 2, corn: 3, pepper: 2, potato: 2, bean: 3, sunflower: 1 };
    world.harvestedTotal = 18;
    world.plantedTotal = 24;
    world.tool = 'hand';
    world.canLevel = 6;
    world.selectedSeed = 3;
    world.message = 'Autumn — Day 7 of 7. Harvest everything ripe before the frost!';
    input.mouseX = 700;
    input.mouseY = 300;
  } else if (shot === 'end') {
    world.day = 28;
    world.coins = 131;
    for (let b = 0; b < 4; b++) {
      for (let s = 0; s < 6; s++) {
        const id = CROPS[(b * 6 + s) % CROPS.length].id;
        setPlot(world, b, s, id, (b + s) % 3 === 0 ? 1.0 : 0.6, { withered: true });
      }
    }
    world.harvested = { tomato: 6, pumpkin: 3, corn: 4, pepper: 3, potato: 3, bean: 4, sunflower: 2, carrot: 2 };
    world.harvestedTotal = 27;
    world.plantedTotal = 30;
    world.weedsPulled = 11;
    world.pestsSquashed = 6;
    world.over = true;
    world.frosted = true;
    world.won = true;
    world.tool = 'hand';
    world.message = 'A bountiful year! 27 crops harvested, 131 coins.';
    input.mouseX = -1;
    input.mouseY = -1;
  }
}
