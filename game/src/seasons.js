// seasons.js — the year: four seasons, seven days each, and the frost.
// The calendar strip in the HUD is the season's face: every day a cell,
// today ringed in gold, past days ticked, the frost day marked with a flake.
import { CONFIG } from './config.js';
import { seasonOf, dayInSeason } from './world.js';

export const SEASON_COLORS = ['#7bc96f', '#ffd23d', '#f28c13', '#8d9bbd'];
export const SEASON_EMBLEMS = ['sprout', 'sun', 'leaf', 'flake'];

export function seasonInfo(day) {
  const season = seasonOf(day);
  return {
    index: season,
    name: CONFIG.seasons[season],
    dayInSeason: dayInSeason(day),
    daysLeftInSeason: CONFIG.daysPerSeason - dayInSeason(day) + 1,
    daysLeftInYear: CONFIG.totalDays - day + 1,
    isFrostEve: season === 2 && dayInSeason(day) === CONFIG.daysPerSeason,
    color: SEASON_COLORS[season],
    emblem: SEASON_EMBLEMS[season],
  };
}

// Human line for the HUD, e.g. "Summer — Day 3 of 7".
export function seasonLabel(day) {
  const info = seasonInfo(day);
  return `${info.name} — Day ${info.dayInSeason} of ${CONFIG.daysPerSeason}`;
}
