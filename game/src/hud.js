// hud.js — everything around the garden: the title banner, the season
// calendar strip, coins and goal, the seed basket, the harvest basket,
// the tool belt, the message bar, and the title / end-of-year panels.
import { CONFIG, PALETTE } from './config.js';
import { CROPS, CROP_BY_ID } from './crops.js';
import { seasonInfo, seasonLabel } from './seasons.js';
import { seedRect, NEXT_DAY, inRect } from './input.js';
import { canLabel } from './water.js';
import { harvestValue } from './world.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

export function drawHud(ctx, world, input, t) {
  // Top bar.
  ctx.fillStyle = 'rgba(58,42,26,0.92)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, 96);
  text(ctx, 'GOLDEN HARVEST', 24, 42, 34, '#ffd98a', 'left', true);
  text(ctx, 'plant 12 crops through 4 seasons', 24, 70, 15, '#f7e8c8');
  // Season calendar strip: 4 seasons x 7 days.
  const info = seasonInfo(world.day);
  const calX = 470;
  const calY = 14;
  const cell = 17;
  for (let s = 0; s < 4; s++) {
    text(ctx, CONFIG.seasons[s].slice(0, 3).toUpperCase(), calX + s * (7 * cell + 14), calY + 12, 11, s === info.index ? '#ffd23d' : '#cbb89a', 'left', s === info.index);
    for (let d = 0; d < 7; d++) {
      const dayNo = s * 7 + d + 1;
      const x = calX + s * (7 * cell + 14) + d * cell;
      const y = calY + 20;
      const past = dayNo < world.day;
      const today = dayNo === world.day;
      ctx.fillStyle = dayNo === CONFIG.frostDay ? '#8d9bbd' : past ? '#7bc96f' : today ? '#ffd23d' : '#fff8e7';
      ctx.beginPath();
      ctx.roundRect(x, y, 14, 14, 3);
      ctx.fill();
      if (today) {
        ctx.strokeStyle = '#3a2a1a';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (dayNo === CONFIG.frostDay) text(ctx, '❄', x + 7, y + 12, 10, '#ffffff', 'center');
      else if (past) text(ctx, '✓', x + 7, y + 12, 10, '#2c6b28', 'center');
    }
  }
  text(ctx, seasonLabel(world.day), calX, calY + 62, 14, '#ffd98a', 'left', true);
  // Coins + goal.
  const gx = 1010;
  text(ctx, `🪙 ${world.coins} coins`, gx, 36, 22, '#ffd98a', 'left', true);
  const goalW = 220;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(gx, 48, goalW, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath();
  ctx.roundRect(gx, 48, goalW * Math.min(1, world.coins / CONFIG.goalCoins), 12, 6);
  ctx.fill();
  text(ctx, `Goal ${CONFIG.goalCoins}c by the frost`, gx, 78, 13, '#f7e8c8');
  // Message bar.
  ctx.fillStyle = 'rgba(255,248,231,0.95)';
  ctx.beginPath();
  ctx.roundRect(300, 100, 880, 34, 8);
  ctx.fill();
  text(ctx, world.message, 316, 123, 16, PALETTE.ink);

  // Seed basket (left panel).
  panel(ctx, 16, 150, 264, 560);
  text(ctx, 'SEED BASKET', 28, 178, 17, PALETTE.ink, 'left', true);
  text(ctx, 'click a seed, then a plot', 28, 198, 12, '#7a6a55');
  for (let i = 0; i < CROPS.length; i++) {
    const r = seedRect(i);
    const crop = CROPS[i];
    const selected = world.tool === 'seed' && world.selectedSeed === i;
    const afford = world.coins >= crop.cost;
    ctx.fillStyle = selected ? '#ffe9a8' : afford ? '#ffffff' : '#efe6d4';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#d9a441' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    // Seed dot.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + 20, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(r.x + 18, r.y + 10, 5, 3, -0.6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, r.x + 32, r.y + 24, 14, PALETTE.ink, 'left', true);
    text(ctx, `${crop.cost}c · ${crop.days}d · ♥${crop.value}c`, r.x + 12, r.y + 46, 12, '#7a6a55');
    text(ctx, ['Spr', 'Sum', 'Aut', 'Win'][crop.season] + ' ★', r.x + 12, r.y + 64, 11, '#b07818');
    if (input.hoverSeed === i) {
      ctx.strokeStyle = '#ffd23d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4, 9);
      ctx.stroke();
    }
  }
  // Tool belt under the seeds.
  const tools = [
    { id: 'seed', label: 'Seeds (1-0)' },
    { id: 'can', label: `Can — ${canLabel(world)} (C)` },
    { id: 'hand', label: 'Hand — harvest (H)' },
  ];
  const beltY = 716;
  const beltW = [86, 150, 150];
  let bx = 24;
  tools.forEach((tool, i) => {
    const active = world.tool === tool.id;
    ctx.fillStyle = active ? '#ffd23d' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(bx, beltY, beltW[i], 30, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, tool.label, bx + beltW[i] / 2, beltY + 20, 12, PALETTE.ink, 'center', active);
    bx += beltW[i] + 8;
  });
  // Harvest basket (right panel, below pond).
  panel(ctx, 1078, 96, 186, 440);
  text(ctx, 'HARVEST BASKET', 1090, 124, 15, PALETTE.ink, 'left', true);
  const entries = Object.entries(world.harvested);
  if (entries.length === 0) {
    text(ctx, 'Nothing picked yet.', 1090, 150, 13, '#7a6a55');
    text(ctx, 'Ripe crops sparkle ✦', 1090, 170, 13, '#7a6a55');
    text(ctx, '— click them with', 1090, 188, 13, '#7a6a55');
    text(ctx, 'the hand to pick.', 1090, 206, 13, '#7a6a55');
  } else {
    let y = 150;
    for (const [id, n] of entries) {
      const crop = CROP_BY_ID[id];
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(1100, y - 4, 7, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, `${crop.name} × ${n}`, 1114, y, 14, PALETTE.ink);
      y += 24;
    }
    text(ctx, `Harvest value: ${harvestValue(world)}c`, 1090, y + 8, 13, '#7a6a55', 'left', true);
    text(ctx, `Picked: ${world.harvestedTotal}`, 1090, y + 28, 13, '#7a6a55');
    text(ctx, `Planted: ${world.plantedTotal}`, 1090, y + 48, 13, '#7a6a55');
  }
  // Next Day button.
  ctx.fillStyle = input.hoverNextDay ? '#ffd23d' : '#7bc96f';
  ctx.beginPath();
  ctx.roundRect(NEXT_DAY.x, NEXT_DAY.y, NEXT_DAY.w, NEXT_DAY.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#2c6b28';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, world.over ? 'Year over' : 'Next Day ➜', NEXT_DAY.x + NEXT_DAY.w / 2, NEXT_DAY.y + 26, 18, '#1d3d1a', 'center', true);
  text(ctx, 'or press Space', NEXT_DAY.x + NEXT_DAY.w / 2, NEXT_DAY.y + 46, 11, '#1d3d1a', 'center');
}

// Title panel: a parchment banner over the garden, garden still visible.
export function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(58,42,26,0.45)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  const w = 760;
  const h = 300;
  const x = (CONFIG.canvasWidth - w) / 2;
  const y = 170;
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, 'GOLDEN HARVEST', x + w / 2, y + 82, 56, PALETTE.ink, 'center', true);
  text(ctx, 'plant 12 crops through 4 seasons', x + w / 2, y + 122, 22, '#7a6a55', 'center');
  text(ctx, 'Water, weed and harvest before the frost.', x + w / 2, y + 158, 18, PALETTE.ink, 'center');
  text(ctx, 'Seeds cost coins · ripe crops earn coins · reach 120 coins', x + w / 2, y + 188, 16, '#7a6a55', 'center');
  text(ctx, 'Click anywhere to start gardening', x + w / 2, y + 238, 20, '#b07818', 'center', true);
}

// End-of-year panel over the frosted garden.
export function drawEnd(ctx, world) {
  ctx.fillStyle = 'rgba(30,40,70,0.55)';
  ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
  const w = 720;
  const h = 330;
  const x = (CONFIG.canvasWidth - w) / 2;
  const y = 180;
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = world.won ? PALETTE.gold : '#8d9bbd';
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, world.won ? 'A BOUNTIFUL YEAR!' : 'THE FROST CAME', x + w / 2, y + 78, 44, PALETTE.ink, 'center', true);
  text(ctx, world.won ? 'You beat the frost with a full basket.' : 'The frost took what was left unharvested.', x + w / 2, y + 118, 18, '#7a6a55', 'center');
  text(ctx, `Coins: ${world.coins}  (goal ${CONFIG.goalCoins})`, x + w / 2, y + 168, 22, PALETTE.ink, 'center', true);
  text(ctx, `Harvested ${world.harvestedTotal} crops · planted ${world.plantedTotal} · weeds pulled ${world.weedsPulled} · aphids squashed ${world.pestsSquashed}`, x + w / 2, y + 204, 16, PALETTE.ink, 'center');
  const best = Object.entries(world.harvested).sort((a, b) => b[1] - a[1])[0];
  text(ctx, best ? `Best crop: ${CROP_BY_ID[best[0]].name} × ${best[1]}` : 'No crop was harvested this year.', x + w / 2, y + 236, 16, '#7a6a55', 'center');
  text(ctx, 'Press R to garden another year', x + w / 2, y + 282, 18, '#b07818', 'center', true);
}
