// render.js — every pixel of GOLDEN HARVEST, drawn with canvas paths.
// Watercolour storybook look: soft sky per season, rolling hills, a wooden
// fence, amber beds, and crops drawn as simple vector plants — sprout,
// leafy, flowering, fruiting — so the growth stages read at a glance.
import { CONFIG, PALETTE } from './config.js';
import { CROP_BY_ID, stageOf } from './crops.js';
import { seasonOf } from './world.js';
import { seasonInfo } from './seasons.js';
import { plotRect, POND } from './input.js';

const SKIES = [PALETTE.skySpring, PALETTE.skySummer, PALETTE.skyAutumn, PALETTE.skyWinter];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, season, t) {
  const [top, bottom] = SKIES[season];
  const g = ctx.createLinearGradient(0, 0, 0, 340);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.canvasWidth, 340);
  // Sun or moon, drifting slowly with the day.
  const sunX = 1080 + Math.sin(t * 0.1) * 8;
  ctx.fillStyle = season === 3 ? '#f4f1de' : '#ffdf6b';
  ctx.beginPath();
  ctx.arc(sunX, 66, season === 3 ? 26 : 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, s] of [[220, 70, 1], [520, 46, 0.7], [820, 90, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(t * 0.05 + cx) * 6, cy, 52 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(320, 220, 640, 288);
  ctx.quadraticCurveTo(960, 340, 1280, 260);
  ctx.lineTo(1280, 340);
  ctx.lineTo(0, 340);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hill;
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(400, 280, 800, 322);
  ctx.quadraticCurveTo(1080, 348, 1280, 312);
  ctx.lineTo(1280, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();
  // Fence along the back of the garden.
  ctx.fillStyle = PALETTE.fence;
  for (let x = 300; x <= 1180; x += 88) ctx.fillRect(x, 108, 8, 44);
  ctx.fillRect(296, 118, 892, 6);
  ctx.fillRect(296, 138, 892, 6);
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

// One crop plant at its growth stage, rooted at (x, y) — the soil line.
function drawCrop(ctx, crop, stage, growth, cx, soilY, scale, withered) {
  const s = scale;
  ctx.save();
  ctx.translate(cx, soilY);
  if (withered) {
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-8 * s, -26 * s);
    ctx.moveTo(0, 0);
    ctx.lineTo(6 * s, -20 * s);
    ctx.moveTo(-4 * s, -14 * s);
    ctx.lineTo(-14 * s, -24 * s);
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (stage === 0) {
    ctx.strokeStyle = PALETTE.sprout;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12 * s);
    ctx.stroke();
    leaf(ctx, 0, -12 * s, 12 * s, -0.7, PALETTE.sprout);
    leaf(ctx, 0, -12 * s, 12 * s, 0.7, PALETTE.sprout);
  } else if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -20 * s);
    ctx.stroke();
    for (const a of [-1.1, -0.5, 0.5, 1.1]) leaf(ctx, 0, -16 * s, 20 * s, a, crop.leaf);
    leaf(ctx, 0, -24 * s, 18 * s, 0, crop.leaf);
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -26 * s);
    ctx.stroke();
    for (const a of [-1.1, -0.4, 0.4, 1.1]) leaf(ctx, 0, -20 * s, 22 * s, a, crop.leaf);
    // Blossom.
    ctx.fillStyle = crop.flower;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 7 * s, -30 * s + Math.sin(a) * 7 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff8d0';
    ctx.beginPath();
    ctx.arc(0, -30 * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -24 * s);
    ctx.stroke();
    for (const a of [-1.2, -0.5, 0.5, 1.2]) leaf(ctx, 0, -18 * s, 22 * s, a, crop.leaf);
    if (crop.id === 'sunflower') {
      ctx.fillStyle = crop.flower;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 13 * s, -34 * s + Math.sin(a) * 13 * s, 7 * s, 3.5 * s, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(0, -34 * s, 10 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'corn') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(-8 * s, -22 * s, 5 * s, 12 * s, 0.25, 0, Math.PI * 2);
      ctx.ellipse(8 * s, -22 * s, 5 * s, 12 * s, -0.25, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(0, -8 * s, 12 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96a00';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.arc(0, -8 * s, 7 * s, -1.2, 1.2);
      ctx.stroke();
    } else {
      // Round fruit hanging in a little cluster.
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, r] of [[-9, -24, 6], [9, -26, 6], [0, -32, 7]]) {
        ctx.beginPath();
        ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(-11 * s, -27 * s, 2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Growth bar under the plant.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-18 * s, 4, 36 * s, 4);
  ctx.fillStyle = stage === 3 ? '#ffd23d' : '#7bc96f';
  ctx.fillRect(-18 * s, 4, 36 * s * growth, 4);
  ctx.restore();
}

function drawWeed(ctx, cx, soilY) {
  ctx.strokeStyle = PALETTE.weed;
  ctx.lineWidth = 3;
  for (const dx of [-12, -4, 4, 12]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, soilY);
    ctx.quadraticCurveTo(cx + dx * 1.4, soilY - 16, cx + dx * 1.8, soilY - 26 - Math.abs(dx) * 0.3);
    ctx.stroke();
  }
}

function drawPest(ctx, cx, cy, t) {
  const wob = Math.sin(t * 6 + cx) * 2;
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.ellipse(cx + wob, cy, 6, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + wob + i * 3, cy - 3);
    ctx.lineTo(cx + wob + i * 4, cy - 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#e63956';
  ctx.beginPath();
  ctx.arc(cx + wob - 2, cy - 1, 1.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawPond(ctx, hover, t) {
  ctx.fillStyle = '#7ec8e3';
  ctx.beginPath();
  ctx.ellipse(POND.x + POND.w / 2, POND.y + POND.h / 2, POND.w / 2, POND.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hover ? '#ffd23d' : '#4a90b8';
  ctx.lineWidth = hover ? 4 : 2.5;
  ctx.beginPath();
  ctx.ellipse(POND.x + POND.w / 2, POND.y + POND.h / 2, POND.w / 2 - 3, POND.h / 2 - 3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y = POND.y + 26 + i * 26;
    ctx.beginPath();
    ctx.arc(POND.x + POND.w / 2 + Math.sin(t * 0.8 + i) * 8, y, 14 + i * 4, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('POND — refill the can', POND.x + POND.w / 2, POND.y + POND.h + 20);
}

// The watering can, drawn in the player's hand at the mouse.
export function drawCan(ctx, x, y, level) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5b8c5a';
  roundRect(ctx, -26, -14, 52, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#4a7a49';
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.lineTo(52, -26);
  ctx.lineTo(56, -18);
  ctx.lineTo(28, 2);
  ctx.closePath();
  ctx.fill();
  // Rose (sprinkler head).
  ctx.fillStyle = '#7fb069';
  ctx.beginPath();
  ctx.arc(56, -26, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a6b39';
  ctx.beginPath();
  ctx.arc(-30, 2, 12, Math.PI * 0.4, Math.PI * 1.6);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#3a6b39';
  ctx.stroke();
  // Water level window.
  ctx.fillStyle = '#cfe8ff';
  ctx.fillRect(-18, -8, 10, 18 * (level / CONFIG.canCapacity));
  ctx.restore();
}

export function drawWorld(ctx, world, input, water, t, frozen) {
  const season = seasonOf(world.day);
  drawSky(ctx, season, frozen ? 0 : t);
  // Garden ground.
  ctx.fillStyle = season === 3 ? '#b9c4d6' : '#8fbf7f';
  ctx.fillRect(0, 340, CONFIG.canvasWidth, CONFIG.canvasHeight - 340);
  // Beds.
  const g = CONFIG.garden;
  for (let b = 0; b < CONFIG.beds; b++) {
    const y = g.y + b * (g.bedHeight + g.bedGap);
    ctx.fillStyle = PALETTE.bedEdge;
    roundRect(ctx, g.x - 8, y - 6, g.bedWidth + 16, g.bedHeight + 4, 10);
    ctx.fill();
    for (let s = 0; s < CONFIG.plotsPerBed; s++) {
      const r = plotRect(b, s);
      const plot = world.plots[b * CONFIG.plotsPerBed + s];
      ctx.fillStyle = plot.watered ? PALETTE.soilWet : PALETTE.soil;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      // Soil furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 2; f++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 8, r.y + (r.h / 3) * f);
        ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * f);
        ctx.stroke();
      }
      const cx = r.x + r.w / 2;
      const soilY = r.y + r.h - 14;
      if (plot.crop) {
        const crop = CROP_BY_ID[plot.crop];
        const stage = stageOf(plot.growth);
        drawCrop(ctx, crop, stage, plot.growth, cx, soilY, 1.15, plot.withered);
        if (stage === 3 && !plot.withered) {
          // Ripe sparkle.
          const tw = frozen ? 0.8 : 0.5 + 0.5 * Math.sin(t * 4 + b * 7 + s);
          ctx.fillStyle = `rgba(255,210,61,${0.35 + 0.45 * tw})`;
          ctx.font = '16px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('✦', cx + 22, r.y + 22);
        }
      }
      if (plot.weed) drawWeed(ctx, cx - 18, soilY);
      if (plot.pest) drawPest(ctx, cx + 20, r.y + 26, frozen ? 0 : t);
      // Hover ring.
      if (input.hoverPlot && input.hoverPlot.bed === b && input.hoverPlot.slot === s) {
        ctx.strokeStyle = '#ffd23d';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
        ctx.stroke();
      }
    }
  }
  drawPond(ctx, input.hoverPond, frozen ? 0 : t);
  // Water droplets.
  for (const d of water.droplets) {
    ctx.fillStyle = 'rgba(120,190,235,0.9)';
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (water.splash) {
    ctx.strokeStyle = 'rgba(120,190,235,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(water.splash.x, water.splash.y, 10 + (frozen ? 4 : (water.splash.age % 10)), 0, Math.PI * 2);
    ctx.stroke();
  }
  // Frost glaze over everything when the year ends.
  if (world.frosted) {
    ctx.fillStyle = 'rgba(207,228,247,0.45)';
    ctx.fillRect(0, 0, CONFIG.canvasWidth, CONFIG.canvasHeight);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 40; i++) {
      const x = (i * 137) % CONFIG.canvasWidth;
      const y = (i * 89) % CONFIG.canvasHeight;
      ctx.fillText('❄', x, y);
    }
  }
  // The can in hand follows the mouse when the can tool is active.
  if (world.tool === 'can' && input.mouseX >= 0 && !world.over) {
    drawCan(ctx, input.mouseX, input.mouseY - 8, world.canLevel);
  }
}
