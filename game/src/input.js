// input.js — mouse + keyboard. The mouse is the gardener's hand:
// click a plot to plant, water or harvest; click the seed basket to choose
// a seed; click the pond to refill the can. Keys: 1-9,0,-,= pick seeds,
// C takes the can, H takes the hand, Space ends the day, R refills.
import { CONFIG } from './config.js';
import { CROPS } from './crops.js';

export function newInput() {
  return { mouseX: -1, mouseY: -1, hoverPlot: null, hoverSeed: -1, hoverPond: false, hoverNextDay: false };
}

export function plotRect(bed, slot) {
  const g = CONFIG.garden;
  const plotW = (g.bedWidth - (CONFIG.plotsPerBed + 1) * g.plotGap) / CONFIG.plotsPerBed;
  const x = g.x + g.plotGap + slot * (plotW + g.plotGap);
  const y = g.y + bed * (g.bedHeight + g.bedGap);
  return { x, y, w: plotW, h: g.bedHeight - 8 };
}

export function plotAt(x, y) {
  for (let b = 0; b < CONFIG.beds; b++) {
    for (let s = 0; s < CONFIG.plotsPerBed; s++) {
      const r = plotRect(b, s);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { bed: b, slot: s };
    }
  }
  return null;
}

export const POND = { x: 1090, y: 640, w: 150, h: 110 };
export const NEXT_DAY = { x: 1090, y: 560, w: 150, h: 64 };

export function seedRect(i) {
  // Seed basket panel: left column, two per row.
  const x = 24 + (i % 2) * 128;
  const y = 206 + Math.floor(i / 2) * 84;
  return { x, y, w: 120, h: 76 };
}

export function seedAt(x, y) {
  for (let i = 0; i < CROPS.length; i++) {
    const r = seedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export const KEY_SEEDS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];

export function keySeedIndex(key) {
  const i = KEY_SEEDS.indexOf(key);
  return i === -1 ? -1 : i;
}
