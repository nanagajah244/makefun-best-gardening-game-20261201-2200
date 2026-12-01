// crops.js — the 12 crops of GOLDEN HARVEST.
// Each crop: its name, the season it loves (grows a day faster there),
// days to ripen, seed cost, harvest value, and the colours its fruit wears.
// Growth stages: 0 sprout, 1 leafy, 2 flowering, 3 fruiting (ripe).
export const CROPS = [
  { id: 'tomato', name: 'Tomato', season: 1, days: 5, cost: 4, value: 9, fruit: '#e23b2e', flower: '#ffd94d', leaf: '#3f8f3a' },
  { id: 'carrot', name: 'Carrot', season: 0, days: 4, cost: 2, value: 6, fruit: '#f47c20', flower: '#ffffff', leaf: '#4da34a' },
  { id: 'lettuce', name: 'Lettuce', season: 0, days: 3, cost: 2, value: 5, fruit: '#8fce62', flower: '#fff3b0', leaf: '#6db35a' },
  { id: 'pumpkin', name: 'Pumpkin', season: 2, days: 6, cost: 5, value: 12, fruit: '#f28c13', flower: '#ffcf3d', leaf: '#3c7d33' },
  { id: 'corn', name: 'Sweetcorn', season: 1, days: 6, cost: 4, value: 11, fruit: '#ffd23d', flower: '#fff0a0', leaf: '#4c9a3f' },
  { id: 'strawberry', name: 'Strawberry', season: 0, days: 4, cost: 3, value: 8, fruit: '#e63956', flower: '#ffffff', leaf: '#3f8f3a' },
  { id: 'potato', name: 'Potato', season: 0, days: 5, cost: 3, value: 8, fruit: '#d9b380', flower: '#e8d8ff', leaf: '#4a7d3a' },
  { id: 'cucumber', name: 'Cucumber', season: 1, days: 4, cost: 3, value: 7, fruit: '#5da244', flower: '#ffe066', leaf: '#3e8e37' },
  { id: 'pepper', name: 'Pepper', season: 1, days: 5, cost: 4, value: 10, fruit: '#d7263d', flower: '#ffffff', leaf: '#357c2e' },
  { id: 'eggplant', name: 'Eggplant', season: 2, days: 6, cost: 4, value: 10, fruit: '#6d28a8', flower: '#c9a0e8', leaf: '#3f7d36' },
  { id: 'bean', name: 'Runner Bean', season: 1, days: 4, cost: 2, value: 6, fruit: '#2fae5f', flower: '#ff5d8f', leaf: '#3a8a34' },
  { id: 'sunflower', name: 'Sunflower', season: 1, days: 6, cost: 3, value: 9, fruit: '#6b4423', flower: '#ffc93d', leaf: '#4c8f3e' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Stage thresholds on the 0..1 growth bar: sprout, leafy, flowering, fruiting.
export function stageOf(growth) {
  if (growth >= 1) return 3;
  if (growth >= 0.66) return 2;
  if (growth >= 0.33) return 1;
  return 0;
}

export const STAGE_NAMES = ['Sprout', 'Leafy', 'Flowering', 'Ripe!'];
