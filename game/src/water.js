// water.js — the watering can: the tool in the player's hand.
// The can holds 6 waterings; when it runs dry the player refills at the
// pond (bottom-right of the garden). Watering throws a little arc of
// droplets — drawn by render.js from the droplet list kept here.
import { CONFIG } from './config.js';

export function newWater() {
  return { droplets: [], splash: null };
}

// Start a droplet arc from the can's spout toward a plot centre.
export function pour(water, fromX, fromY, toX, toY, rng) {
  water.droplets = [];
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    water.droplets.push({
      x: fromX + (toX - fromX) * t + (rng() - 0.5) * 26,
      y: fromY + (toY - fromY) * t - Math.sin(t * Math.PI) * 46 + (rng() - 0.5) * 10,
      r: 2 + rng() * 2.5,
      fixed: true,
    });
  }
  water.splash = { x: toX, y: toY, age: 0 };
}

// A staged, frozen droplet arc for screenshots: same shape, no animation.
export function stagePour(water, fromX, fromY, toX, toY) {
  const rng = (() => {
    let s = 12345;
    return () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
  })();
  pour(water, fromX, fromY, toX, toY, rng);
}

export function refill(world) {
  if (world.canLevel >= CONFIG.canCapacity) return 'The can is already full.';
  world.canLevel = CONFIG.canCapacity;
  return 'Can refilled at the pond — 6 waterings ready.';
}

export function canLabel(world) {
  return `Can ${world.canLevel}/${CONFIG.canCapacity}`;
}
