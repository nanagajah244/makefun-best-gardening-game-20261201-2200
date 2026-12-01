// world.js — the garden itself: beds, plots, weeds, pests, harvest.
// One plot holds at most one crop. A plot is { crop, growth, watered,
// weed, pest, pestDays, withered }.
import { CONFIG } from './config.js';
import { CROPS, CROP_BY_ID, stageOf } from './crops.js';

export function newWorld() {
  const plots = [];
  for (let b = 0; b < CONFIG.beds; b++) {
    for (let p = 0; p < CONFIG.plotsPerBed; p++) {
      plots.push({ bed: b, slot: p, crop: null, growth: 0, watered: false, weed: false, pest: false, pestDays: 0, withered: false });
    }
  }
  return {
    plots,
    day: 1,
    coins: CONFIG.startCoins,
    harvested: {}, // crop id -> count
    harvestedTotal: 0,
    plantedTotal: 0,
    weedsPulled: 0,
    pestsSquashed: 0,
    wateredTotal: 0,
    canLevel: CONFIG.canCapacity,
    selectedSeed: 0, // index into CROPS, -1 = no seed selected
    tool: 'seed', // 'seed' | 'can' | 'hand'
    message: 'Plant your first seeds — click a seed, then a plot.',
    over: false,
    won: false,
    frosted: false,
  };
}

export function seasonOf(day) {
  return Math.min(3, Math.floor((day - 1) / CONFIG.daysPerSeason));
}

export function dayInSeason(day) {
  return ((day - 1) % CONFIG.daysPerSeason) + 1;
}

// Plant the selected seed in an empty plot. Returns a message for the HUD.
export function plantSeed(world, plot) {
  if (world.over) return 'The year is over — the frost has come.';
  if (plot.crop) return 'Something already grows here.';
  if (plot.withered) return 'Frost killed this plot. Clear it with the hand.';
  const crop = CROPS[world.selectedSeed];
  if (!crop) return 'Pick a seed from the basket first.';
  if (world.coins < crop.cost) return `Not enough coins for ${crop.name} seeds (${crop.cost}c).`;
  world.coins -= crop.cost;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.watered = false;
  plot.weed = false;
  plot.pest = false;
  plot.pestDays = 0;
  world.plantedTotal++;
  return `Planted ${crop.name} — water it so it grows.`;
}

// Water one plot from the can. Returns a message.
export function waterPlot(world, plot) {
  if (world.over) return 'The year is over — the frost has come.';
  if (world.canLevel <= 0) return 'The can is empty! Click the pond to refill.';
  if (!plot.crop) return 'Nothing to water here — plant a seed first.';
  if (plot.withered) return 'Frost killed this crop. It cannot be saved.';
  if (plot.watered) return 'Already watered today.';
  plot.watered = true;
  world.canLevel--;
  world.wateredTotal++;
  return `Watered the ${CROP_BY_ID[plot.crop].name}.`;
}

// Harvest a ripe crop. Returns a message.
export function harvestPlot(world, plot) {
  if (!plot.crop) return 'Nothing to harvest here.';
  if (plot.withered) {
    plot.crop = null;
    plot.withered = false;
    plot.growth = 0;
    return 'Cleared a frost-bitten plant.';
  }
  if (stageOf(plot.growth) < 3) {
    const crop = CROP_BY_ID[plot.crop];
    return `${crop.name} is ${['a sprout', 'leafy', 'flowering'][stageOf(plot.growth)]} — not ripe yet.`;
  }
  const crop = CROP_BY_ID[plot.crop];
  world.coins += crop.value;
  world.harvested[crop.id] = (world.harvested[crop.id] || 0) + 1;
  world.harvestedTotal++;
  plot.crop = null;
  plot.growth = 0;
  plot.watered = false;
  return `Harvested ${crop.name} — +${crop.value} coins!`;
}

// The hand tool: harvest ripe, pull weeds, squash pests, clear withered.
export function handPlot(world, plot) {
  if (plot.weed) {
    plot.weed = false;
    world.weedsPulled++;
    return 'Pulled a weed. The beds breathe again.';
  }
  if (plot.pest) {
    plot.pest = false;
    plot.pestDays = 0;
    world.pestsSquashed++;
    return 'Squashed an aphid before it could feast.';
  }
  return harvestPlot(world, plot);
}

// Advance one day: crops grow, weeds and pests arrive, the season may turn.
export function nextDay(world, rng) {
  if (world.over) return;
  const season = seasonOf(world.day);
  for (const plot of world.plots) {
    if (plot.crop && !plot.withered) {
      const crop = CROP_BY_ID[plot.crop];
      const favoured = crop.season === season ? 1.25 : 1;
      const rate = (plot.watered ? CONFIG.wateredGrowth : CONFIG.dryGrowth) * favoured;
      plot.growth = Math.min(1, plot.growth + rate / crop.days);
      if (plot.pest) {
        plot.pestDays++;
        if (plot.pestDays >= CONFIG.pestDamageDays) {
          plot.growth = Math.max(0, plot.growth - 1 / crop.days);
          plot.pestDays = 0;
        }
      }
    }
    plot.watered = false;
  }
  // Weeds creep in on empty-ish plots; aphids land on growing crops.
  const empties = world.plots.filter((p) => !p.weed && !p.withered);
  for (let i = 0; i < CONFIG.weedSpawnPerDay && empties.length; i++) {
    empties.splice(Math.floor(rng() * empties.length), 1)[0].weed = true;
  }
  const growing = world.plots.filter((p) => p.crop && !p.pest && !p.withered);
  for (let i = 0; i < CONFIG.pestSpawnPerDay && growing.length; i++) {
    growing.splice(Math.floor(rng() * growing.length), 1)[0].pest = true;
  }
  world.canLevel = CONFIG.canCapacity;
  world.day++;
  if (world.day > CONFIG.totalDays) {
    endYear(world);
    return;
  }
  const newSeason = seasonOf(world.day);
  world.message =
    newSeason !== season
      ? `${CONFIG.seasons[newSeason]} has arrived — ${seasonTip(newSeason)}`
      : dayInSeason(world.day) === CONFIG.daysPerSeason && season === 2
        ? 'Tomorrow the frost comes. Harvest everything ripe!'
        : 'A new day in the garden.';
}

function seasonTip(season) {
  return [
    'sow early crops while the soil is soft.',
    'water often — the sun is strong now.',
    'pumpkins and eggplants love the amber light.',
    'the frost is coming. Harvest what you can.',
  ][season];
}

// The last night of autumn: frost withers every unharvested crop.
export function endYear(world) {
  world.over = true;
  world.frosted = true;
  let lost = 0;
  for (const plot of world.plots) {
    if (plot.crop) {
      plot.withered = true;
      lost++;
    }
  }
  world.won = world.coins >= CONFIG.goalCoins;
  world.message = world.won
    ? `A bountiful year! ${world.harvestedTotal} crops harvested, ${world.coins} coins.`
    : `The frost took ${lost} unharvested crops. ${world.coins} coins — short of ${CONFIG.goalCoins}.`;
}

export function harvestValue(world) {
  return Object.entries(world.harvested).reduce(
    (sum, [id, n]) => sum + n * CROP_BY_ID[id].value,
    0,
  );
}
