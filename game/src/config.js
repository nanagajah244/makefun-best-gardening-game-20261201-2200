// config.js — the one place for every number that tunes GOLDEN HARVEST.
// A small allotment garden through a full year: 4 beds x 6 plots, 4 seasons,
// 7 days a season, frost on the last night of autumn.
export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 800,
  beds: 4,
  plotsPerBed: 6,
  daysPerSeason: 7,
  seasons: ['Spring', 'Summer', 'Autumn', 'Winter'],
  totalDays: 28,
  frostDay: 28,
  goalCoins: 120,
  startCoins: 30,
  // Garden geometry (canvas pixels).
  garden: { x: 300, y: 150, bedWidth: 880, bedHeight: 118, bedGap: 14, plotGap: 8 },
  // Growth: a watered crop gains this much of its growth bar per day.
  wateredGrowth: 1,
  dryGrowth: 0.45,
  weedSpawnPerDay: 2,
  pestSpawnPerDay: 1,
  // A pest left alone for this many days eats one growth stage.
  pestDamageDays: 2,
  // Watering can: how many plots one fill waters before it must refill.
  canCapacity: 6,
};

// Warm watercolour / storybook palette: amber soil, green rows, indigo dusk.
export const PALETTE = {
  skySpring: ['#bfe3c0', '#eaf6d8'],
  skySummer: ['#ffd98a', '#fff3c4'],
  skyAutumn: ['#f7b267', '#f4845f'],
  skyWinter: ['#8d9bbd', '#e8ecf7'],
  hill: '#7fae6e',
  hillFar: '#a8c69f',
  fence: '#8a6b4f',
  soil: '#6b4a2f',
  soilDark: '#54371f',
  soilWet: '#4a2f1a',
  bedEdge: '#8a6b4f',
  leaf: '#3f8f3a',
  leafDark: '#2c6b28',
  sprout: '#7bc96f',
  weed: '#2e5d23',
  panel: '#fff8e7',
  panelEdge: '#c9a86a',
  ink: '#3a2a1a',
  gold: '#d9a441',
  frost: '#cfe4f7',
};

// Deterministic RNG (mulberry32) so staged screenshots reproduce exactly.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
