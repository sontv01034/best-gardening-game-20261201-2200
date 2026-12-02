// Sunpetal Hollow — staged scenes for the maker's screenshots, and a
// scripted self-test that plays a whole season through the real rules.
// Screenshots are honest: every staged scene is a real game state, rendered
// by the same draw code the player sees.

import { CROP_BY_ID } from './config.js';
import { createInitialState } from './state.js';
import { endDay, plantSeed, waterPlot, harvestPlot, clearPlot, sprayPlot } from './world.js';

function setPlot(state, index, type, growth, moisture, pest = false) {
  const plot = state.plots[index];
  plot.crop = { type, growth };
  plot.moisture = moisture;
  plot.pest = pest;
  plot.dryDays = 0;
  plot.withered = false;
}

function emptySeeds() {
  return { sunpetal: 0, starcarrot: 0, frostlettuce: 0, moonberry: 0, dewberry: 0, embergourd: 0 };
}

// A garden mid-season: every growth stage on show at once, the watering can
// in hand, seeds and harvests in the panels, the calendar half full.
function stagePlay(state) {
  state.day = 12;
  state.coins = 187;
  state.coinsEarned = 320;
  state.harvested = 9;
  state.weatherToday = 'sunny';
  state.weatherTomorrow = 'rain';
  state.weatherLog = { 1: 'sunny', 2: 'cloudy', 3: 'rain', 4: 'sunny', 5: 'sunny', 6: 'drizzle', 7: 'cloudy', 8: 'rain', 9: 'sunny', 10: 'cloudy', 11: 'sunny' };
  state.seeds = { ...emptySeeds(), sunpetal: 4, starcarrot: 3, frostlettuce: 2, moonberry: 1, dewberry: 1 };
  state.basket = { ...emptySeeds(), sunpetal: 5, starcarrot: 3, frostlettuce: 1 };
  state.selectedCrop = 'moonberry';
  state.tool = 'water';
  // Row 1: sunpetals at every stage.
  setPlot(state, 0, 'sunpetal', 0.2, 82);
  setPlot(state, 1, 'sunpetal', 1.1, 64);
  setPlot(state, 2, 'sunpetal', 1.7, 71);
  setPlot(state, 3, 'sunpetal', 2.0, 58);
  setPlot(state, 4, 'sunpetal', 2.0, 90);
  setPlot(state, 5, 'sunpetal', 0.6, 44);
  // Row 2: carrots and lettuce mid-growth, one pest to spray.
  setPlot(state, 6, 'starcarrot', 1.2, 76);
  setPlot(state, 7, 'starcarrot', 2.4, 66);
  setPlot(state, 8, 'starcarrot', 3.0, 55);
  setPlot(state, 9, 'frostlettuce', 1.0, 80, true);
  setPlot(state, 10, 'frostlettuce', 2.2, 62);
  setPlot(state, 11, 'frostlettuce', 3.0, 70);
  // Row 3: moonberries and corn climbing.
  setPlot(state, 12, 'moonberry', 1.5, 74);
  setPlot(state, 13, 'moonberry', 3.1, 68);
  setPlot(state, 14, 'moonberry', 4.6, 59);
  setPlot(state, 15, 'dewberry', 2.0, 77);
  setPlot(state, 16, 'dewberry', 4.2, 63);
  setPlot(state, 17, 'dewberry', 5.5, 48);
  // Row 4: gourds, one ripe carrot, two empty beds waiting for seeds.
  setPlot(state, 18, 'embergourd', 3.0, 72);
  setPlot(state, 19, 'embergourd', 6.5, 66);
  setPlot(state, 20, 'starcarrot', 3.0, 85);
  setPlot(state, 21, 'sunpetal', 2.0, 60);
  state.plots[22].moisture = 88;
  state.plots[23].moisture = 30;
  state.plantedTotal = 21;
  state.wateredTotal = 34;
  state.mouse = { x: 700, y: 300, inside: true };
  state.hoverPlot = 13;
  state.message = 'Day 12 — Sunny. The moonberries are nearly ripe; water the dry beds!';
  state.log = [
    'Day 12: sunny — 6 crops grew; 1 pest appeared — spray them!',
    'Day 11: sunny — 8 crops grew.',
    'Day 10: cloudy — 5 crops grew.',
  ];
}

// A harvest morning: beds full of ripe gold, basket heavy, harvest tool ready.
function stageHarvest(state) {
  state.day = 19;
  state.coins = 428;
  state.coinsEarned = 812;
  state.harvested = 24;
  state.weatherToday = 'cloudy';
  state.weatherTomorrow = 'sunny';
  state.weatherLog = { 1: 'sunny', 2: 'rain', 3: 'cloudy', 4: 'sunny', 5: 'sunny', 6: 'drizzle', 7: 'rain', 8: 'sunny', 9: 'cloudy', 10: 'sunny', 11: 'rain', 12: 'sunny', 13: 'cloudy', 14: 'sunny', 15: 'drizzle', 16: 'sunny', 17: 'rain', 18: 'cloudy' };
  state.seeds = { ...emptySeeds(), sunpetal: 6, starcarrot: 4, frostlettuce: 3, moonberry: 2, dewberry: 2, embergourd: 1 };
  state.basket = { ...emptySeeds(), sunpetal: 11, starcarrot: 7, frostlettuce: 4, moonberry: 2 };
  state.selectedCrop = 'dewberry';
  state.tool = 'harvest';
  const ripe = [
    [0, 'sunpetal'], [1, 'sunpetal'], [2, 'starcarrot'], [3, 'starcarrot'],
    [4, 'frostlettuce'], [5, 'frostlettuce'], [6, 'moonberry'], [7, 'moonberry'],
    [8, 'dewberry'], [9, 'dewberry'], [10, 'sunpetal'], [11, 'starcarrot'],
  ];
  for (const [i, type] of ripe) {
    const crop = CROP_BY_ID[type];
    setPlot(state, i, type, crop.growDays, 60 + (i % 4) * 8);
  }
  setPlot(state, 12, 'embergourd', 6.0, 70);
  setPlot(state, 13, 'embergourd', 7.2, 64);
  setPlot(state, 14, 'moonberry', 3.4, 58);
  setPlot(state, 15, 'dewberry', 4.8, 66);
  setPlot(state, 18, 'sunpetal', 0.4, 84);
  setPlot(state, 19, 'starcarrot', 1.1, 76);
  state.plantedTotal = 40;
  state.wateredTotal = 71;
  state.mouse = { x: 420, y: 210, inside: true };
  state.hoverPlot = 2;
  state.message = 'Day 19 — Cloudy. A dozen crops are ripe — harvest them while they shine!';
  state.log = [
    'Day 19: cloudy — 4 crops grew.',
    'Day 18: cloudy — 7 crops grew; 1 pest appeared — spray them!',
    'Day 17: rain — the rain watered every bed.',
  ];
}

// The season's end: a won game, three stars, the final tally on screen.
function stageEnd(state) {
  state.day = 29;
  state.coins = 512;
  state.coinsEarned = 1340;
  state.harvested = 31;
  state.weatherToday = 'sunny';
  state.weatherTomorrow = 'sunny';
  state.weatherLog = { 1: 'sunny', 5: 'rain', 10: 'cloudy', 15: 'sunny', 20: 'rain', 25: 'sunny', 28: 'sunny' };
  state.seeds = { ...emptySeeds(), sunpetal: 2, starcarrot: 1 };
  state.basket = { ...emptySeeds(), sunpetal: 14, starcarrot: 8, frostlettuce: 5, moonberry: 3, dewberry: 1 };
  state.selectedCrop = 'embergourd';
  state.tool = 'water';
  setPlot(state, 0, 'sunpetal', 2.0, 62);
  setPlot(state, 1, 'starcarrot', 3.0, 58);
  setPlot(state, 6, 'moonberry', 5.0, 55);
  setPlot(state, 12, 'embergourd', 8.0, 60);
  state.plantedTotal = 52;
  state.wateredTotal = 96;
  state.over = true;
  state.won = true;
  state.stars = 3;
  state.message = 'Season complete! You earned 1340 coins — goal reached!';
  state.log = [
    'Season over: 1340 coins earned, 31 harvests.',
    'Day 28: sunny — 3 crops grew.',
    'Day 27: rain — the rain watered every bed.',
  ];
}

export function applyShot(state, shot) {
  if (shot === 'play') stagePlay(state);
  else if (shot === 'harvest') stageHarvest(state);
  else if (shot === 'end') stageEnd(state);
  // 'start' (and anything else) keeps the fresh Day 1 state.
  return state;
}

export function createShotState(shot) {
  return applyShot(createInitialState(), shot);
}

// Plays a whole season through the real rules with fixed dice, and reports
// whether the loop plant → grow → harvest → coins works end to end.
export function runSelfTest() {
  const results = [];
  const fail = (msg) => results.push(`FAIL: ${msg}`);
  const ok = (msg) => results.push(`OK: ${msg}`);
  try {
    // Fixed dice: no pests (0.99 > 0.08), sunny-ish days, predictable growth.
    const rng = () => 0.99;
    const state = createInitialState();
    const plan = ['sunpetal', 'starcarrot', 'frostlettuce', 'moonberry', 'dewberry', 'embergourd'];
    let planted = 0;
    for (let i = 0; i < state.plots.length; i++) {
      const crop = CROP_BY_ID[plan[i % plan.length]];
      while (state.seeds[crop.id] <= 0) {
        if (state.coins < crop.seedCost) state.coins += 200;
        state.coins -= crop.seedCost;
        state.seeds[crop.id] += 1;
      }
      state.selectedCrop = crop.id;
      state.tool = 'seed';
      plantSeed(state, i);
      if (!state.plots[i].crop) fail(`plot ${i} did not plant ${crop.id}`);
      else planted += 1;
      waterPlot(state, i);
      if (state.plots[i].moisture < 90) fail(`plot ${i} moisture ${state.plots[i].moisture} after watering`);
    }
    if (planted === state.plots.length) ok(`planted ${planted}/${state.plots.length} plots`);
    // Water every day and sleep until the slowest crop is ripe (8 days).
    for (let d = 0; d < 9; d++) {
      for (let i = 0; i < state.plots.length; i++) {
        if (state.plots[i].crop) waterPlot(state, i);
      }
      endDay(state, rng);
    }
    const ripe = state.plots.filter((p) => p.crop && p.crop.growth >= CROP_BY_ID[p.crop.type].growDays).length;
    if (ripe < 20) fail(`only ${ripe} ripe after 9 watered days`);
    else ok(`${ripe} crops ripe after 9 watered days`);
    const coinsBefore = state.coins;
    let harvested = 0;
    for (let i = 0; i < state.plots.length; i++) {
      const plot = state.plots[i];
      if (plot.crop && plot.crop.growth >= CROP_BY_ID[plot.crop.type].growDays) {
        harvestPlot(state, i);
        harvested += 1;
      }
    }
    if (harvested < 20) fail(`harvested only ${harvested}`);
    else ok(`harvested ${harvested}, coins ${coinsBefore} -> ${state.coins} (+${state.coins - coinsBefore})`);
    if (state.coinsEarned <= 0) fail('coinsEarned is 0 after harvests');
    else ok(`coinsEarned ${state.coinsEarned}`);
    // Pests: force one, spray it away.
    state.plots[0].crop = { type: 'sunpetal', growth: 0 };
    state.plots[0].pest = true;
    const coinsForSpray = state.coins;
    sprayPlot(state, 0);
    if (state.plots[0].pest) fail('spray did not clear pest');
    else ok(`spray cleared pest (cost ${coinsForSpray - state.coins})`);
    // Wither path: dry a planted plot for two sunny day-ends.
    state.plots[1].crop = { type: 'sunpetal', growth: 0 };
    state.plots[1].moisture = 0;
    state.plots[1].dryDays = 0;
    state.weatherToday = 'sunny';
    state.weatherTomorrow = 'sunny';
    endDay(state, rng);
    state.plots[1].moisture = 0;
    state.weatherToday = 'sunny';
    state.weatherTomorrow = 'sunny';
    endDay(state, rng);
    if (!state.plots[1].withered) fail('dry crop did not wither after 2 days');
    else ok('dry crop withered after 2 days');
    clearPlot(state, 1);
    if (state.plots[1].crop || state.plots[1].withered) fail('trowel did not clear withered plot');
    else ok('trowel cleared withered plot');
    // Play to the end of the season.
    while (state.day <= 28) endDay(state, rng);
    if (!state.over) fail('season did not end after day 28');
    else ok(`season ended: over=${state.over} won=${state.won} stars=${state.stars} earned=${state.coinsEarned}`);
  } catch (err) {
    fail(`exception: ${err.message}`);
  }
  const passed = results.every((r) => r.startsWith('OK'));
  return { passed, lines: results };
}
