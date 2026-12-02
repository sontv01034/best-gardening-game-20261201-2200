// Sunpetal Hollow — crop catalogue, weather and season constants.
// Every crop is an original invention: its own name, palette, schedule and
// peak window in the season, so the choice of what to plant is a real one.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const SEASON_DAYS = 28;
export const SEASON_NAME = 'Spring';
export const GOAL_COINS = 600;
export const START_COINS = 40;
export const ROWS = 4;
export const COLS = 6;
export const PLOT_COUNT = ROWS * COLS;

// A crop pays its sell price when harvested; inside its peak window the
// market pays 1.5x, so the season rewards planting the right crop at the
// right time instead of the same fast crop all month.
export const CROPS = [
  {
    id: 'sunpetal', name: 'Sunpetal', seedCost: 4, sellPrice: 9, growDays: 2,
    peakStart: 1, peakEnd: 9, leaf: '#3f9e4d', bloom: '#ffd23f', fruit: '#ff9f1c',
    blurb: 'Fast and cheerful. Pays a little, pays often.',
  },
  {
    id: 'starcarrot', name: 'Star Carrot', seedCost: 6, sellPrice: 15, growDays: 3,
    peakStart: 4, peakEnd: 13, leaf: '#4caf50', bloom: '#ff8c42', fruit: '#ff6b35',
    blurb: 'Sweet roots. Loves the early-season sun.',
  },
  {
    id: 'frostlettuce', name: 'Frost Lettuce', seedCost: 8, sellPrice: 19, growDays: 3,
    peakStart: 10, peakEnd: 18, leaf: '#7bc96f', bloom: '#b8e986', fruit: '#a8e063',
    blurb: 'Crisp leaves that fetch more as days warm up.',
  },
  {
    id: 'moonberry', name: 'Moonberry', seedCost: 12, sellPrice: 34, growDays: 5,
    peakStart: 8, peakEnd: 20, leaf: '#5b8c5a', bloom: '#b388eb', fruit: '#7b2fbe',
    blurb: 'Slow violet berries. Worth the wait.',
  },
  {
    id: 'dewberry', name: 'Dew Corn', seedCost: 15, sellPrice: 46, growDays: 6,
    peakStart: 14, peakEnd: 24, leaf: '#6ab04c', bloom: '#f7d774', fruit: '#f5c542',
    blurb: 'Tall golden stalks for the middle of the season.',
  },
  {
    id: 'embergourd', name: 'Ember Gourd', seedCost: 22, sellPrice: 78, growDays: 8,
    peakStart: 18, peakEnd: 28, leaf: '#2f7d32', bloom: '#ff7043', fruit: '#e65100',
    blurb: 'The season finale. Plant early, harvest rich.',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const WEATHER = {
  sunny: { label: 'Sunny', icon: '☀', rain: 0, growthBonus: 0 },
  cloudy: { label: 'Cloudy', icon: '☁', rain: 0, growthBonus: 0 },
  rain: { label: 'Rain', icon: '🌧', rain: 45, growthBonus: 0 },
  drizzle: { label: 'Drizzle', icon: '🌦', rain: 20, growthBonus: 0 },
};

// Chance a growing crop catches pests when a day ends, and the price of spray.
export const PEST_CHANCE = 0.08;
export const SPRAY_COST = 2;
// A plot left bone dry for this many day-ends withers its crop.
export const DRY_DAYS_TO_WITHER = 2;
// Moisture below this stops growth; at or above this the crop grows faster.
export const MOISTURE_MIN_GROW = 30;
export const MOISTURE_FAST_GROW = 70;

export const TOOL = {
  SEED: 'seed',
  WATER: 'water',
  HARVEST: 'harvest',
  TROWEL: 'trowel',
  SPRAY: 'spray',
};

export const TOOL_LABEL = {
  [TOOL.SEED]: 'Plant seed',
  [TOOL.WATER]: 'Watering can',
  [TOOL.HARVEST]: 'Harvest',
  [TOOL.TROWEL]: 'Trowel',
  [TOOL.SPRAY]: 'Bug spray',
};

// Star thresholds on coins earned by the end of the season.
export const STARS = [
  { coins: 600, stars: 1 },
  { coins: 950, stars: 2 },
  { coins: 1300, stars: 3 },
];
