// main.js — the game loop and the gardener's hand.
// States: 'title' -> 'playing' -> 'over'. Clicks route by what is under
// the mouse: seed basket, pond, Next Day button, tool belt, or a plot.
// The loop draws every frame; animations are time-based, the world state
// only changes on player actions and day ticks, so screenshots are stable.
import { CONFIG } from './config.js';
import { CROPS } from './crops.js';
import { newWorld, plantSeed, waterPlot, handPlot, nextDay } from './world.js';
import { newWater, pour, refill } from './water.js';
import { newInput, plotAt, plotRect, seedAt, inRect, POND, NEXT_DAY, keySeedIndex } from './input.js';
import { drawWorld } from './render.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { newAudio, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');

const world = newWorld();
const water = newWater();
const input = newInput();
const audio = newAudio();
let state = 'title'; // 'title' | 'playing' | 'over'
let rngState = seed * 2654435761 >>> 0;
function rng() {
  rngState |= 0;
  rngState = (rngState + 0x6d2b79f5) | 0;
  let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function plotIndex(bed, slot) {
  return bed * CONFIG.plotsPerBed + slot;
}

function toolBeltAt(x, y) {
  // Same layout as hud.js draws it.
  const beltY = 716;
  const beltW = [86, 150, 150];
  let bx = 24;
  for (let i = 0; i < 3; i++) {
    if (x >= bx && x <= bx + beltW[i] && y >= beltY && y <= beltY + 30) return ['seed', 'can', 'hand'][i];
    bx += beltW[i] + 8;
  }
  return null;
}

function doClick(x, y) {
  if (state === 'title') {
    state = 'playing';
    world.message = 'Plant your first seeds — click a seed, then a plot.';
    sfx.day(audio);
    return;
  }
  if (state === 'over') return;
  const belt = toolBeltAt(x, y);
  if (belt) {
    world.tool = belt;
    world.message =
      belt === 'seed' ? 'Pick a seed, then click an empty plot.' :
      belt === 'can' ? 'Click a planted plot to water it.' :
      'Click a ripe crop to harvest, a weed to pull, a pest to squash.';
    return;
  }
  const si = seedAt(x, y);
  if (si >= 0) {
    world.selectedSeed = si;
    world.tool = 'seed';
    world.message = `${CROPS[si].name} seeds selected — click an empty plot to plant.`;
    return;
  }
  if (inRect(x, y, POND)) {
    world.message = refill(world);
    sfx.water(audio);
    return;
  }
  if (inRect(x, y, NEXT_DAY)) {
    if (!world.over) {
      nextDay(world, rng);
      if (world.over) {
        state = 'over';
        sfx.frost(audio);
      } else {
        sfx.day(audio);
      }
    }
    return;
  }
  const p = plotAt(x, y);
  if (p) {
    const plot = world.plots[plotIndex(p.bed, p.slot)];
    if (world.tool === 'seed') {
      const before = world.coins;
      world.message = plantSeed(world, plot);
      if (world.coins < before) sfx.plant(audio);
      else if (plot.crop === null) sfx.error(audio);
    } else if (world.tool === 'can') {
      const before = world.canLevel;
      world.message = waterPlot(world, plot);
      if (world.canLevel < before) {
        const rect = plotRect(p.bed, p.slot);
        pour(water, x, y - 8, rect.x + rect.w / 2, rect.y + rect.h / 2, rng);
        sfx.water(audio);
      } else {
        sfx.error(audio);
      }
    } else {
      const before = world.harvestedTotal + world.weedsPulled + world.pestsSquashed;
      world.message = handPlot(world, plot);
      if (world.harvestedTotal + world.weedsPulled + world.pestsSquashed > before) sfx.harvest(audio);
      else sfx.error(audio);
    }
  }
}

canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
  input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  input.hoverPlot = plotAt(input.mouseX, input.mouseY);
  input.hoverSeed = seedAt(input.mouseX, input.mouseY);
  input.hoverPond = inRect(input.mouseX, input.mouseY, POND);
  input.hoverNextDay = inRect(input.mouseX, input.mouseY, NEXT_DAY);
});

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (canvas.width / r.width);
  const y = (e.clientY - r.top) * (canvas.height / r.height);
  doClick(x, y);
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ') {
    e.preventDefault();
    if (state === 'playing' && !world.over) {
      nextDay(world, rng);
      if (world.over) {
        state = 'over';
        sfx.frost(audio);
      } else sfx.day(audio);
    }
    return;
  }
  const si = keySeedIndex(e.key);
  if (si >= 0 && si < CROPS.length) {
    world.selectedSeed = si;
    world.tool = 'seed';
    world.message = `${CROPS[si].name} seeds selected — click an empty plot to plant.`;
    return;
  }
  const k = e.key.toLowerCase();
  if (k === 'c') { world.tool = 'can'; world.message = 'Click a planted plot to water it.'; }
  if (k === 'h') { world.tool = 'hand'; world.message = 'Click a ripe crop to harvest.'; }
  if (k === 'r' && state === 'over') location.reload();
  if (k === 'm') { audio.muted = !audio.muted; world.message = audio.muted ? 'Sound off.' : 'Sound on.'; }
});

// Staged screenshots: ?shot=start|play|harvest|end&seed=N
const frozen = shot !== null;
if (shot) {
  stageShot(shot, seed, world, water, input);
  state = shot === 'start' ? 'title' : shot === 'end' ? 'over' : 'playing';
}

let start = null;
function frame(ts) {
  if (start === null) start = ts;
  const t = (ts - start) / 1000;
  drawWorld(ctx, world, input, water, t, frozen);
  drawHud(ctx, world, input, t);
  if (state === 'title') drawTitle(ctx, world);
  if (state === 'over') drawEnd(ctx, world);
  if (!frozen) requestAnimationFrame(frame);
  else if (water.splash) water.splash.age++;
}
if (frozen) {
  // One deterministic frame is enough for a staged shot.
  frame(0);
  frame(16);
} else {
  requestAnimationFrame(frame);
}

// Exposed for play-testing: the live world, so a test can drive clicks.
window.__goldenHarvest = { world, input, doClick, state: () => state };
