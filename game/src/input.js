// Sunpetal Hollow — mouse and keyboard: every click and keypress becomes one
// garden action, with a sound and a message back to the player.

import { CROPS, TOOL } from './config.js';
import {
  plotIndexAt, seedCardRect, toolButtonRect, endDayRect, helpRect, LAYOUT,
} from './render.js';
import {
  buySeed, plantSeed, waterPlot, harvestPlot, clearPlot, sprayPlot, endDay,
} from './world.js';
import { playSound } from './audio.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

export function attachInput(canvas, state, onRestart) {
  const soundFor = (tool) => ({
    [TOOL.SEED]: 'plant',
    [TOOL.WATER]: 'water',
    [TOOL.HARVEST]: 'harvest',
    [TOOL.TROWEL]: 'clear',
    [TOOL.SPRAY]: 'spray',
  }[tool] ?? 'click');

  function applyTool(plotIndex) {
    let err = null;
    if (state.tool === TOOL.SEED) err = plantSeed(state, plotIndex);
    else if (state.tool === TOOL.WATER) err = waterPlot(state, plotIndex);
    else if (state.tool === TOOL.HARVEST) err = harvestPlot(state, plotIndex);
    else if (state.tool === TOOL.TROWEL) err = clearPlot(state, plotIndex);
    else if (state.tool === TOOL.SPRAY) err = sprayPlot(state, plotIndex);
    if (err) {
      state.message = err;
      playSound(state, 'error');
    } else {
      playSound(state, soundFor(state.tool));
    }
  }

  function finishDay() {
    if (state.over) return;
    const err = endDay(state);
    if (err) state.message = err;
    else playSound(state, 'day');
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(canvas, event);
    state.mouse = { x: pos.x, y: pos.y, inside: true };
    state.hoverPlot = plotIndexAt(pos.x, pos.y);
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hoverPlot = -1;
  });

  canvas.addEventListener('click', (event) => {
    const pos = canvasPos(canvas, event);
    if (state.showHelp) { state.showHelp = false; return; }
    if (state.over) {
      // The end screen's Play again button.
      const bx = 1280 / 2 - 130, by = (720 - 400) / 2 + 300;
      if (pos.x >= bx && pos.x <= bx + 260 && pos.y >= by && pos.y <= by + 48) onRestart();
      return;
    }
    // Seed shop cards: pick the seed (and the planting tool).
    for (let i = 0; i < CROPS.length; i++) {
      const r = seedCardRect(i);
      if (pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h) {
        const crop = CROPS[i];
        state.selectedCrop = crop.id;
        state.tool = TOOL.SEED;
        if (state.seeds[crop.id] <= 0) {
          const err = buySeed(state, crop.id);
          if (err) state.message = err;
          else playSound(state, 'buy');
        } else {
          state.message = `${crop.name} selected — click a bed to plant.`;
          playSound(state, 'click');
        }
        return;
      }
    }
    // Tool buttons.
    const toolIds = [TOOL.SEED, TOOL.WATER, TOOL.HARVEST, TOOL.TROWEL, TOOL.SPRAY];
    for (let i = 0; i < toolIds.length; i++) {
      const r = toolButtonRect(i);
      if (pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h) {
        state.tool = toolIds[i];
        state.message = `${toolLabel(state)} selected.`;
        playSound(state, 'click');
        return;
      }
    }
    // End Day button.
    const e = endDayRect();
    if (pos.x >= e.x && pos.x <= e.x + e.w && pos.y >= e.y && pos.y <= e.y + e.h) {
      finishDay();
      return;
    }
    // Help link.
    const h = helpRect();
    if (pos.x >= h.x && pos.x <= h.x + h.w && pos.y >= h.y && pos.y <= h.y + h.h) {
      state.showHelp = true;
      return;
    }
    // A garden bed.
    const plotIndex = plotIndexAt(pos.x, pos.y);
    if (plotIndex >= 0) applyTool(plotIndex);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (state.showHelp) { state.showHelp = false; return; }
    if (state.over) {
      if (key === 'n') onRestart();
      return;
    }
    if (key >= '1' && key <= '6') {
      const crop = CROPS[Number(key) - 1];
      state.selectedCrop = crop.id;
      state.tool = TOOL.SEED;
      state.message = `${crop.name} selected — click a bed to plant.`;
      playSound(state, 'click');
    } else if (key === 'q') {
      state.tool = TOOL.WATER;
      state.message = 'Watering can in hand — click a bed to water it.';
      playSound(state, 'click');
    } else if (key === 'e') {
      state.tool = TOOL.HARVEST;
      state.message = 'Harvest basket ready — click a ripe crop.';
      playSound(state, 'click');
    } else if (key === 'r') {
      state.tool = TOOL.TROWEL;
      state.message = 'Trowel ready — click a plot to clear it.';
      playSound(state, 'click');
    } else if (key === 't') {
      state.tool = TOOL.SPRAY;
      state.message = 'Bug spray ready — click a pest-ridden plot.';
      playSound(state, 'click');
    } else if (key === ' ') {
      event.preventDefault();
      finishDay();
    } else if (key === 'h') {
      state.showHelp = true;
    } else if (key === 'm') {
      state.muted = !state.muted;
      state.message = state.muted ? 'Sound off.' : 'Sound on.';
    }
  });
}

function toolLabel(state) {
  return {
    seed: 'Planting',
    water: 'Watering can',
    harvest: 'Harvest',
    trowel: 'Trowel',
    spray: 'Bug spray',
  }[state.tool] ?? '';
}
