// Sunpetal Hollow — the garden's state: one object the whole game reads and
// writes, so a day, a click and a screenshot all agree about the garden.

import {
  COLS, ROWS, START_COINS, SEASON_DAYS, CROPS,
} from './config.js';

export function createEmptyPlot() {
  return {
    crop: null, // { type, growth } once a seed is planted
    moisture: 55, // 0..100, soil water that carries between days
    pest: false,
    dryDays: 0,
    withered: false,
  };
}

export function createInitialState() {
  const plots = [];
  for (let i = 0; i < ROWS * COLS; i++) plots.push(createEmptyPlot());
  const seeds = {};
  const basket = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 0;
    basket[crop.id] = 0;
  }
  // A starter handful so the first day can be played, not just shopped.
  seeds.sunpetal = 3;
  seeds.starcarrot = 2;
  return {
    day: 1,
    coins: START_COINS,
    coinsEarned: 0,
    harvested: 0,
    seeds,
    basket,
    plots,
    weatherToday: 'sunny',
    weatherTomorrow: 'cloudy',
    weatherLog: {}, // day -> weather id, drives the season calendar
    selectedCrop: 'sunpetal',
    tool: 'water',
    hoverPlot: -1,
    mouse: { x: -1, y: -1, inside: false },
    message: 'Welcome to Sunpetal Hollow! Pick a seed, plant it, water it.',
    log: ['Day 1 — Spring begins. The soil is soft and ready.'],
    over: false,
    won: false,
    stars: 0,
    showHelp: false,
    muted: false,
    plantedTotal: 0,
    wateredTotal: 0,
  };
}

export function seasonOver(state) {
  return state.day > SEASON_DAYS;
}

export function peakMultiplier(state, crop) {
  return state.day >= crop.peakStart && state.day <= crop.peakEnd ? 1.5 : 1;
}

export function cropSellPrice(state, crop) {
  return Math.round(crop.sellPrice * peakMultiplier(state, crop));
}

export function isRipe(plot) {
  if (!plot.crop) return false;
  const crop = CROPS.find((c) => c.id === plot.crop.type);
  return plot.crop.growth >= crop.growDays;
}

// 0 sprout, 1 stem, 2 budding, 3 ripe — the four looks a crop wears.
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS.find((c) => c.id === plot.crop.type);
  if (plot.crop.growth >= crop.growDays) return 3;
  return Math.min(2, Math.floor((plot.crop.growth / crop.growDays) * 3));
}
