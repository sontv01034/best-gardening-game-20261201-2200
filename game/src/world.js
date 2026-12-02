// Sunpetal Hollow — the rules of the garden: planting, watering, harvesting,
// pests, weather and the turning of days. No drawing here, only decisions.

import {
  CROPS, CROP_BY_ID, WEATHER, SEASON_DAYS, PEST_CHANCE, SPRAY_COST,
  DRY_DAYS_TO_WITHER, MOISTURE_MIN_GROW, MOISTURE_FAST_GROW, GOAL_COINS, STARS,
} from './config.js';
import { cropSellPrice, isRipe, seasonOver } from './state.js';

export function rollWeather(random) {
  const roll = random();
  if (roll < 0.42) return 'sunny';
  if (roll < 0.68) return 'cloudy';
  if (roll < 0.86) return 'rain';
  return 'drizzle';
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return 'No such seed.';
  if (state.coins < crop.seedCost) return `Need ${crop.seedCost} coins for ${crop.name}.`;
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.message = `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`;
  return null;
}

export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return 'No plot there.';
  if (plot.crop) return 'Something already grows here.';
  if (plot.withered) return 'Clear the withered plant first (trowel).';
  const cropId = state.selectedCrop;
  if (state.seeds[cropId] <= 0) return `No ${CROP_BY_ID[cropId].name} seeds left — buy more.`;
  state.seeds[cropId] -= 1;
  plot.crop = { type: cropId, growth: 0 };
  plot.pest = false;
  plot.dryDays = 0;
  state.plantedTotal += 1;
  state.message = `Planted ${CROP_BY_ID[cropId].name}. Water it so it grows.`;
  return null;
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return 'No plot there.';
  if (!plot.crop && plot.moisture >= 95) return 'This soil is already soaked.';
  plot.moisture = Math.min(100, plot.moisture + 45);
  plot.dryDays = 0;
  state.wateredTotal += 1;
  state.message = plot.crop
    ? `Watered the ${CROP_BY_ID[plot.crop.type].name}.`
    : 'Watered the bare soil — ready for seeds.';
  return null;
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.crop) return 'Nothing to harvest here.';
  if (plot.withered) return 'Withered — clear it with the trowel.';
  if (!isRipe(plot)) return 'Not ripe yet — give it sun and water.';
  const crop = CROP_BY_ID[plot.crop.type];
  const price = cropSellPrice(state, crop);
  const peak = price > crop.sellPrice;
  state.coins += price;
  state.coinsEarned += price;
  state.harvested += 1;
  state.basket[crop.id] += 1;
  plot.crop = null;
  plot.pest = false;
  plot.moisture = Math.max(20, plot.moisture - 10);
  state.message = peak
    ? `Harvested ${crop.name} in its peak season — ${price} coins!`
    : `Harvested ${crop.name} — ${price} coins.`;
  return null;
}

export function clearPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return 'No plot there.';
  if (!plot.crop && !plot.withered && !plot.pest) return 'This plot is already clear.';
  const had = plot.crop ? CROP_BY_ID[plot.crop.type].name : 'the mess';
  plot.crop = null;
  plot.pest = false;
  plot.withered = false;
  plot.dryDays = 0;
  state.message = `Cleared ${had} from the bed.`;
  return null;
}

export function sprayPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return 'No plot there.';
  if (!plot.pest) return 'No pests on this plot.';
  if (state.coins < SPRAY_COST) return `Need ${SPRAY_COST} coins for spray.`;
  state.coins -= SPRAY_COST;
  plot.pest = false;
  state.message = 'Sprayed the pests away. The plant can grow again.';
  return null;
}

// One full day passes: weather waters the soil, crops drink and grow, pests
// may arrive, dry crops suffer, and the season may end.
export function endDay(state, random = Math.random) {
  if (seasonOver(state)) return 'The season is over.';
  const today = state.weatherToday;
  state.weatherLog[state.day] = today;
  const weather = WEATHER[today];
  let grew = 0;
  let withered = 0;
  let pests = 0;
  for (const plot of state.plots) {
    plot.moisture = Math.min(100, plot.moisture + weather.rain);
    plot.moisture = Math.max(0, plot.moisture - (today === 'sunny' ? 18 : 10));
    if (plot.crop && !plot.withered) {
      if (plot.pest) {
        // Pests eat the day: no growth while they feast.
      } else if (plot.moisture >= MOISTURE_MIN_GROW) {
        plot.crop.growth += plot.moisture >= MOISTURE_FAST_GROW ? 1.5 : 1;
        grew += 1;
      }
      if (plot.moisture <= 5) {
        plot.dryDays += 1;
        if (plot.dryDays >= DRY_DAYS_TO_WITHER) {
          plot.withered = true;
          withered += 1;
        }
      } else {
        plot.dryDays = 0;
      }
      if (!plot.pest && random() < PEST_CHANCE) {
        plot.pest = true;
        pests += 1;
      }
    }
  }
  state.day += 1;
  if (state.day <= SEASON_DAYS) {
    state.weatherToday = state.weatherTomorrow;
    state.weatherTomorrow = rollWeather(random);
    const bits = [];
    if (grew) bits.push(`${grew} crop${grew > 1 ? 's' : ''} grew`);
    if (pests) bits.push(`${pests} pest${pests > 1 ? 's' : ''} appeared — spray them!`);
    if (withered) bits.push(`${withered} crop${withered > 1 ? 's' : ''} withered from thirst`);
    state.message = `Day ${state.day} — ${WEATHER[state.weatherToday].label}. ${bits.join('. ') || 'A quiet morning in the garden.'}`;
    state.log.push(`Day ${state.day}: ${WEATHER[state.weatherToday].label.toLowerCase()}${bits.length ? ' — ' + bits.join('; ') : ''}.`);
  } else {
    finishSeason(state);
  }
  return null;
}

export function finishSeason(state) {
  state.over = true;
  state.won = state.coinsEarned >= GOAL_COINS;
  state.stars = 0;
  for (const tier of STARS) {
    if (state.coinsEarned >= tier.coins) state.stars = tier.stars;
  }
  state.message = state.won
    ? `Season complete! You earned ${state.coinsEarned} coins — goal reached!`
    : `Season complete. You earned ${state.coinsEarned} coins of the ${GOAL_COINS} goal.`;
  state.log.push(`Season over: ${state.coinsEarned} coins earned, ${state.harvested} harvests.`);
}

export function resetSeason(state) {
  const fresh = { ...state };
  return fresh;
}

export function cheapestAffordableSeed(state) {
  return CROPS.find((c) => state.coins >= c.seedCost) ?? null;
}
