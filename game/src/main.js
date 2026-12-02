// Sunpetal Hollow — bootstrap: build the state, wire input, run the frame
// loop, and (only when asked with ?selftest=1) play a whole season through
// the real rules and report the result into the page.

import { CANVAS_W, CANVAS_H } from './config.js';
import { createInitialState } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { applyShot, runSelfTest } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const selftestEl = document.getElementById('selftest');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

const state = createInitialState();
if (shot) applyShot(state, shot);

function restart() {
  const fresh = createInitialState();
  // Swap the contents in place: input handlers already hold this object.
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, fresh);
}

attachInput(canvas, state, restart);

function frame() {
  drawGame(ctx, state);
  statusEl.textContent = state.over
    ? `Season over. ${state.coinsEarned} coins earned, ${state.harvested} harvests.`
    : `Day ${state.day} of 28. ${state.coins} coins. ${state.message}`;
  requestAnimationFrame(frame);
}

if (selftest) {
  const result = runSelfTest();
  selftestEl.textContent = result.lines.join('\n');
  document.title = result.passed ? 'SELFTEST PASS' : 'SELFTEST FAIL';
  selftestEl.dataset.passed = String(result.passed);
} else {
  requestAnimationFrame(frame);
}
