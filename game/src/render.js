// Sunpetal Hollow — everything the player sees, drawn with plain canvas
// shapes. No images, no fonts from the network: the garden is the art.

import {
  CANVAS_W, CANVAS_H, SEASON_DAYS, SEASON_NAME, GOAL_COINS, CROPS, CROP_BY_ID,
  WEATHER, ROWS, COLS, TOOL, TOOL_LABEL, SPRAY_COST,
} from './config.js';
import { cropSellPrice, growthStage, isRipe, peakMultiplier } from './state.js';

// ---- layout (shared with input.js through the exported hit-tests) ----
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: CANVAS_W, h: 54 },
  calendar: { x: 8, y: 58, w: CANVAS_W - 16, h: 34 },
  shop: { x: 8, y: 118, w: 208, h: 594 },
  garden: { x: 224, y: 118, w: 832, h: 522 },
  tools: { x: 1064, y: 118, w: 208, h: 594 },
  hints: { x: 224, y: 648, w: 832, h: 64 },
};

const PLOT_GAP = 8;
export const PLOT_W = (LAYOUT.garden.w - PLOT_GAP * (COLS - 1)) / COLS;
export const PLOT_H = (LAYOUT.garden.h - PLOT_GAP * (ROWS - 1)) / ROWS;

export function plotRect(col, row) {
  return {
    x: LAYOUT.garden.x + col * (PLOT_W + PLOT_GAP),
    y: LAYOUT.garden.y + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotIndexAt(x, y) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const r = plotRect(col, row);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return row * COLS + col;
      }
    }
  }
  return -1;
}

export function seedCardRect(i) {
  return { x: LAYOUT.shop.x + 6, y: 168 + i * 62, w: LAYOUT.shop.w - 12, h: 56 };
}

export function toolButtonRect(i) {
  return { x: LAYOUT.tools.x + 6, y: 168 + i * 46, w: LAYOUT.tools.w - 12, h: 40 };
}

export function endDayRect() {
  return { x: LAYOUT.tools.x + 6, y: 632, w: LAYOUT.tools.w - 12, h: 56 };
}

export function helpRect() {
  return { x: LAYOUT.tools.x + 6, y: 694, w: LAYOUT.tools.w - 12, h: 18 };
}

// ---- small drawing helpers ----
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// ---- the plants: each crop recognisable at every stage ----
function drawCrop(ctx, crop, stage, cx, baseY, s, withered) {
  const leaf = withered ? '#8a7d6b' : crop.leaf;
  const bloom = withered ? '#9a8f7d' : crop.bloom;
  const fruit = withered ? '#7d7466' : crop.fruit;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(s, s);
  ctx.lineWidth = 2;
  ctx.strokeStyle = leaf;
  ctx.fillStyle = leaf;
  if (stage === 0) {
    // Two fresh sprout leaves.
    ctx.beginPath(); ctx.ellipse(-7, -6, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, -6, 8, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -8); ctx.stroke();
  } else if (stage === 1) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -16, 0, -28); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-9, -14, 10, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -20, 10, 5, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 2) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -22, 0, -40); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-11, -20, 12, 6, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -28, 12, 6, 0.6, 0, Math.PI * 2); ctx.fill();
    // The bud, in the crop's bloom colour.
    ctx.fillStyle = bloom;
    ctx.beginPath(); ctx.arc(0, -44, 8, 0, Math.PI * 2); ctx.fill();
  } else {
    drawMatureCrop(ctx, crop, leaf, bloom, fruit);
  }
  ctx.restore();
}

function drawMatureCrop(ctx, crop, leaf, bloom, fruit) {
  ctx.strokeStyle = leaf;
  ctx.fillStyle = leaf;
  if (crop.id === 'sunpetal') {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -22, 0, -38); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-11, -18, 12, 6, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -26, 12, 6, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bloom;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * 13, -46 + Math.sin(a) * 13, 8, 5, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.arc(0, -46, 8, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'starcarrot') {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -14, 0, -26); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-10, -24, 11, 5, -0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -30, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -24, 11, 5, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(9, -4); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
  } else if (crop.id === 'frostlettuce') {
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.arc(-8, -12, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -12, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -20, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-14, -8, 9, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -8, 9, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'moonberry') {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -20, 0, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(-12, -22, -16, -30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(12, -22, 16, -30); ctx.stroke();
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(-12, -26, 10, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -26, 10, 5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fruit;
    for (const [bx, by] of [[-16, -34], [16, -34], [0, -42], [-7, -40], [7, -40]]) {
      ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = bloom;
    ctx.beginPath(); ctx.arc(0, -48, 4, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'dewberry') {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.quadraticCurveTo(-18, -26, -24, -40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(18, -34, 24, -48); ctx.stroke();
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.ellipse(-4, -30, 7, 14, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -38, 7, 14, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bloom;
    ctx.beginPath(); ctx.arc(0, -56, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // Ember Gourd: a low vine with one fat gourd.
    ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(0, -12, 16, 0); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-12, -8, 11, 5, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -8, 11, 5, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.ellipse(0, -8, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bloom;
    ctx.beginPath(); ctx.arc(-18, -14, 4, 0, Math.PI * 2); ctx.fill();
  }
}

// A watering can, drawn at the cursor while the can is in hand.
export function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b8def';
  ctx.strokeStyle = '#2f5cb8';
  ctx.lineWidth = 2;
  roundRect(ctx, -16, -10, 30, 20, 5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(30, -16); ctx.lineTo(30, -10); ctx.lineTo(14, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(31, -16, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-16, -8); ctx.quadraticCurveTo(-26, -8, -26, 2); ctx.quadraticCurveTo(-26, 10, -16, 10); ctx.stroke();
  ctx.fillStyle = '#8fc1ff';
  for (const [dx, dy] of [[34, -8], [38, -2], [33, 4]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---- the whole frame ----
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#eaf3df';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawShop(ctx, state);
  drawGarden(ctx, state);
  drawTools(ctx, state);
  drawHints(ctx, state);
  if (state.mouse.inside && state.tool === TOOL.WATER) {
    drawWateringCan(ctx, state.mouse.x + 18, state.mouse.y - 6, 0.9);
  }
  if (state.showHelp) drawHelp(ctx);
  if (state.over) drawEndScreen(ctx, state);
}

function drawTopBar(ctx, state) {
  const b = LAYOUT.topBar;
  ctx.fillStyle = '#2e5d34';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  text(ctx, '🌻 Sunpetal Hollow', 16, 28, 24, '#fff8e1', 'left', true);
  text(ctx, `${SEASON_NAME} · Day ${Math.min(state.day, SEASON_DAYS)} / ${SEASON_DAYS}`, 300, 28, 17, '#d7e8c5');
  const w = WEATHER[state.weatherToday];
  text(ctx, `${w.icon} ${w.label} today · ${WEATHER[state.weatherTomorrow].icon} ${WEATHER[state.weatherTomorrow].label} tomorrow`, 520, 28, 16, '#ffe082');
  text(ctx, `🪙 ${state.coins} coins`, 830, 28, 18, '#ffd23f', 'left', true);
  // Goal progress bar.
  const gx = 980, gw = 220;
  ctx.fillStyle = '#1d3d22';
  roundRect(ctx, gx, 16, gw, 22, 11); ctx.fill();
  const frac = Math.min(1, state.coinsEarned / GOAL_COINS);
  ctx.fillStyle = frac >= 1 ? '#ffd23f' : '#7bc96f';
  if (frac > 0) { roundRect(ctx, gx, 16, gw * frac, 22, 11); ctx.fill(); }
  text(ctx, `Goal ${state.coinsEarned}/${GOAL_COINS}`, gx + gw / 2, 27, 13, '#ffffff', 'center', true);
}

function drawCalendar(ctx, state) {
  const c = LAYOUT.calendar;
  text(ctx, 'Season calendar', c.x, c.y + 15, 13, '#2e5d34', 'left', true);
  const cellW = (c.w - 130) / SEASON_DAYS;
  const selected = CROP_BY_ID[state.selectedCrop];
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const x = c.x + 130 + (d - 1) * cellW;
    const y = c.y;
    const inPeak = d >= selected.peakStart && d <= selected.peakEnd;
    ctx.fillStyle = d === state.day ? '#ffd23f' : inPeak ? '#fff3c4' : '#ffffff';
    roundRect(ctx, x + 1, y, cellW - 2, 30, 4); ctx.fill();
    ctx.strokeStyle = d === state.day ? '#e65100' : '#c8d6b8';
    ctx.lineWidth = d === state.day ? 2 : 1;
    roundRect(ctx, x + 1, y, cellW - 2, 30, 4); ctx.stroke();
    const past = state.weatherLog[d];
    if (past) text(ctx, WEATHER[past].icon, x + cellW / 2, y + 11, 13, '#333', 'center');
    text(ctx, String(d), x + cellW / 2, y + 23, 10, d === state.day ? '#7a3b00' : '#5a6b52', 'center', d === state.day);
  }
  text(ctx, `★ ${selected.name} peak: days ${selected.peakStart}–${selected.peakEnd} pay 1.5×`, c.x + 130, c.y + 44, 11, '#8a6d00');
}

function drawShop(ctx, state) {
  const s = LAYOUT.shop;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, s.x, s.y, s.w, s.h, 12); ctx.fill();
  ctx.strokeStyle = '#c8d6b8'; ctx.lineWidth = 1;
  roundRect(ctx, s.x, s.y, s.w, s.h, 12); ctx.stroke();
  text(ctx, '🌱 Seed Shop', s.x + 12, s.y + 18, 16, '#2e5d34', 'left', true);
  text(ctx, 'click a packet, then a bed', s.x + 12, s.y + 36, 11, '#7a8a72');
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const r = seedCardRect(i);
    const selected = state.selectedCrop === crop.id && state.tool === TOOL.SEED;
    const afford = state.coins >= crop.seedCost;
    ctx.fillStyle = selected ? '#fff3c4' : '#f4f8ef';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#e65100' : '#d5e2c8';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    ctx.fillStyle = crop.bloom;
    ctx.beginPath(); ctx.arc(r.x + 16, r.y + 16, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 16, r.y + 16, 4, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, r.x + 30, r.y + 12, 13, '#243b26', 'left', true);
    text(ctx, `🪙${crop.seedCost} · ⏱${crop.growDays}d · sells ${cropSellPrice(state, crop)}`, r.x + 30, r.y + 30, 11, '#5a6b52');
    text(ctx, `owned ×${state.seeds[crop.id]}`, r.x + 30, r.y + 45, 11, state.seeds[crop.id] > 0 ? '#2e7d32' : '#b0a090');
    text(ctx, `${i + 1}`, r.x + r.w - 10, r.y + 12, 12, '#9aa78f', 'right', true);
    if (!afford && state.seeds[crop.id] === 0) text(ctx, 'need coins', r.x + r.w - 10, r.y + 45, 10, '#c0392b', 'right');
  }
  // Harvest basket.
  const by = 168 + CROPS.length * 62 + 8;
  text(ctx, '🧺 Harvest Basket', s.x + 12, by, 15, '#2e5d34', 'left', true);
  text(ctx, `${state.harvested} harvested · ${state.coinsEarned} coins earned`, s.x + 12, by + 18, 11, '#7a8a72');
  let hy = by + 34;
  for (const crop of CROPS) {
    if (state.basket[crop.id] === 0) continue;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(s.x + 20, hy, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.name} ×${state.basket[crop.id]}`, s.x + 32, hy, 12, '#243b26');
    hy += 20;
  }
  if (state.harvested === 0) text(ctx, 'Nothing harvested yet —', s.x + 12, hy, 11, '#9aa78f');
  if (state.harvested === 0) text(ctx, 'ripe crops glow gold.', s.x + 12, hy + 16, 11, '#9aa78f');
}

function drawGarden(ctx, state) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const i = row * COLS + col;
      const plot = state.plots[i];
      const r = plotRect(col, row);
      const hovered = state.hoverPlot === i;
      // Soil: darker and richer the wetter it is.
      const wet = plot.moisture / 100;
      const soil = plot.withered ? '#6b5d4f' : mixSoil(wet);
      ctx.fillStyle = soil;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
      ctx.strokeStyle = hovered ? '#e65100' : '#a98a68';
      ctx.lineWidth = hovered ? 3 : 1.5;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 3; f++) {
        ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f); ctx.stroke();
      }
      const cx = r.x + r.w / 2;
      const baseY = r.y + r.h - 26;
      if (plot.crop) {
        const crop = CROP_BY_ID[plot.crop.type];
        drawCrop(ctx, crop, growthStage(plot), cx, baseY, 1.05, plot.withered);
        if (isRipe(plot) && !plot.withered) {
          ctx.fillStyle = 'rgba(255, 210, 63, 0.9)';
          roundRect(ctx, r.x + r.w / 2 - 30, r.y + 6, 60, 18, 9); ctx.fill();
          text(ctx, '★ READY', r.x + r.w / 2, r.y + 15, 11, '#7a3b00', 'center', true);
        } else if (!plot.withered) {
          const total = crop.growDays;
          const pct = Math.min(1, plot.crop.growth / total);
          ctx.fillStyle = 'rgba(0,0,0,0.25)';
          roundRect(ctx, r.x + 10, r.y + r.h - 14, r.w - 20, 6, 3); ctx.fill();
          ctx.fillStyle = '#7bc96f';
          roundRect(ctx, r.x + 10, r.y + r.h - 14, (r.w - 20) * pct, 6, 3); ctx.fill();
        }
        if (plot.withered) text(ctx, 'withered', cx, r.y + 16, 11, '#fff', 'center', true);
      } else {
        text(ctx, '· · ·', cx, r.y + r.h / 2 - 6, 16, 'rgba(0,0,0,0.25)', 'center');
      }
      if (plot.pest) {
        // Little pests marching on the soil.
        ctx.fillStyle = '#3d2b1f';
        for (const [ox, oy] of [[-26, 12], [22, -8], [4, 18]]) {
          ctx.beginPath(); ctx.arc(cx + ox, r.y + r.h - 34 + oy * 0.4, 4, 0, Math.PI * 2); ctx.fill();
        }
        text(ctx, '🐛 pests!', cx, r.y + 16, 11, '#fff', 'center', true);
      }
      // Moisture meter.
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      roundRect(ctx, r.x + 10, r.y + r.h - 8, r.w - 20, 4, 2); ctx.fill();
      ctx.fillStyle = '#4a90d9';
      roundRect(ctx, r.x + 10, r.y + r.h - 8, (r.w - 20) * (plot.moisture / 100), 4, 2); ctx.fill();
    }
  }
}

function mixSoil(wet) {
  // Dry #b98d5f → wet #6e4f30.
  const dry = [185, 141, 95];
  const wetC = [110, 79, 48];
  const c = dry.map((d, i) => Math.round(d + (wetC[i] - d) * wet));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawTools(ctx, state) {
  const t = LAYOUT.tools;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, t.x, t.y, t.w, t.h, 12); ctx.fill();
  ctx.strokeStyle = '#c8d6b8';
  roundRect(ctx, t.x, t.y, t.w, t.h, 12); ctx.stroke();
  text(ctx, '🧰 Tools', t.x + 12, t.y + 18, 16, '#2e5d34', 'left', true);
  text(ctx, 'click a tool, then a bed', t.x + 12, t.y + 36, 11, '#7a8a72');
  const tools = [
    { id: TOOL.SEED, icon: '🌱', key: '1–6', note: CROP_BY_ID[state.selectedCrop].name },
    { id: TOOL.WATER, icon: '💧', key: 'Q', note: 'in hand now' },
    { id: TOOL.HARVEST, icon: '🧺', key: 'E', note: 'ripe crops only' },
    { id: TOOL.TROWEL, icon: '⛏️', key: 'R', note: 'clear a plot' },
    { id: TOOL.SPRAY, icon: '🧴', key: 'T', note: `pests · ${SPRAY_COST} coins` },
  ];
  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    const r = toolButtonRect(i);
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#e3f2d5' : '#f4f8ef';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#2e7d32' : '#d5e2c8';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.stroke();
    text(ctx, tool.icon, r.x + 12, r.y + 20, 18, '#333');
    text(ctx, TOOL_LABEL[tool.id], r.x + 38, r.y + 14, 13, '#243b26', 'left', true);
    text(ctx, tool.note, r.x + 38, r.y + 30, 10, '#7a8a72');
    text(ctx, tool.key, r.x + r.w - 10, r.y + 14, 11, '#9aa78f', 'right', true);
  }
  // Selected plot info.
  const iy = 168 + tools.length * 46 + 12;
  text(ctx, '🔍 Plot', t.x + 12, iy, 14, '#2e5d34', 'left', true);
  const plot = state.hoverPlot >= 0 ? state.plots[state.hoverPlot] : null;
  if (!plot) {
    text(ctx, 'Hover a bed to inspect it.', t.x + 12, iy + 20, 11, '#7a8a72');
  } else if (!plot.crop) {
    text(ctx, 'Empty bed.', t.x + 12, iy + 20, 12, '#243b26');
    text(ctx, `Soil water ${Math.round(plot.moisture)}%`, t.x + 12, iy + 38, 11, '#5a6b52');
  } else {
    const crop = CROP_BY_ID[plot.crop.type];
    text(ctx, crop.name, t.x + 12, iy + 20, 13, '#243b26', 'left', true);
    text(ctx, plot.withered ? 'Withered — clear it.' : isRipe(plot) ? 'Ripe! Harvest it.' : `Growing ${Math.floor(plot.crop.growth)}/${crop.growDays} days`, t.x + 12, iy + 38, 11, plot.withered ? '#c0392b' : '#5a6b52');
    text(ctx, `Soil water ${Math.round(plot.moisture)}%${plot.pest ? ' · 🐛 pests!' : ''}`, t.x + 12, iy + 56, 11, '#5a6b52');
    text(ctx, `Sells for ${cropSellPrice(state, crop)} coins${peakMultiplier(state, crop) > 1 ? ' (peak season!)' : ''}`, t.x + 12, iy + 74, 11, '#8a6d00');
  }
  // Garden log.
  const ly = iy + 108;
  text(ctx, '📓 Garden log', t.x + 12, ly, 14, '#2e5d34', 'left', true);
  const lines = state.log.slice(-3);
  lines.forEach((line, i) => {
    text(ctx, line.length > 34 ? line.slice(0, 33) + '…' : line, t.x + 12, ly + 20 + i * 16, 10.5, '#5a6b52');
  });
  // End Day button.
  const e = endDayRect();
  ctx.fillStyle = state.over ? '#9aa78f' : '#2e7d32';
  roundRect(ctx, e.x, e.y, e.w, e.h, 10); ctx.fill();
  text(ctx, state.over ? 'Season over' : '🌙 End Day  (Space)', e.x + e.w / 2, e.y + 28, 17, '#ffffff', 'center', true);
  text(ctx, 'H — help', t.x + 12, 703, 11, '#7a8a72');
}

function drawHints(ctx, state) {
  const h = LAYOUT.hints;
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, h.x, h.y, h.w, h.h, 10); ctx.fill();
  ctx.strokeStyle = '#c8d6b8';
  roundRect(ctx, h.x, h.y, h.w, h.h, 10); ctx.stroke();
  text(ctx, state.message, h.x + 14, h.y + 18, 14, '#243b26', 'left', true);
  text(ctx, 'Keys: 1–6 seeds · Q water · E harvest · R trowel · T spray · Space end day · H help', h.x + 14, h.y + 44, 12, '#7a8a72');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 560, h = 420, x = (CANVAS_W - w) / 2, y = (CANVAS_H - h) / 2;
  ctx.fillStyle = '#fffdf5';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#2e5d34'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  text(ctx, 'How to play Sunpetal Hollow', x + 28, y + 36, 20, '#2e5d34', 'left', true);
  const lines = [
    'Goal: earn 600 coins before Day 28 ends.',
    '',
    '1. Buy seeds in the Seed Shop, or press 1–6.',
    '2. Click a bed to plant. Water it with the can (Q).',
    '3. Crops grow each day if the soil is wet enough.',
    '4. Rain waters everything; sun dries the soil out.',
    '5. Pests stop growth — spray them (T, 2 coins).',
    '6. Harvest ripe crops (E) and sell in their peak',
    '    season window for 1.5× coins.',
    '7. Dry soil for 2 days withers a crop — clear it',
    '    with the trowel (R) and plant again.',
    '8. Press Space (or End Day) to sleep and grow.',
    '',
    'Press H or click anywhere to close this help.',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 28, y + 70 + i * 24, 14, '#333'));
}

function drawEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 620, h = 400, x = (CANVAS_W - w) / 2, y = (CANVAS_H - h) / 2;
  ctx.fillStyle = '#fffdf5';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = state.won ? '#e65100' : '#7a8a72'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  text(ctx, state.won ? '🌻 Season Complete!' : '🍂 Season Over', x + w / 2, y + 52, 30, state.won ? '#2e7d32' : '#5a4a32', 'center', true);
  const stars = '★'.repeat(state.stars) + '☆'.repeat(3 - state.stars);
  text(ctx, stars, x + w / 2, y + 104, 40, '#ffb300', 'center');
  text(ctx, state.won
    ? `You earned ${state.coinsEarned} coins — the ${GOAL_COINS}-coin goal is beaten!`
    : `You earned ${state.coinsEarned} coins of the ${GOAL_COINS}-coin goal.`, x + w / 2, y + 156, 16, '#333', 'center');
  text(ctx, `${state.harvested} harvests · ${state.plantedTotal} seeds planted · ${state.wateredTotal} waterings`, x + w / 2, y + 196, 15, '#5a6b52', 'center');
  const best = [...CROPS].sort((a, b) => state.basket[b.id] - state.basket[a.id])[0];
  text(ctx, state.harvested > 0 ? `Favourite crop: ${best.name} ×${state.basket[best.id]}` : 'The beds are waiting for next spring…', x + w / 2, y + 228, 15, '#5a6b52', 'center');
  text(ctx, state.won ? 'The hollow blooms thanks to you.' : 'Next spring, water more and plant for the peak weeks.', x + w / 2, y + 262, 14, '#7a8a72', 'center');
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, x + w / 2 - 130, y + 300, 260, 48, 10); ctx.fill();
  text(ctx, '↻ Play again  (N)', x + w / 2, y + 324, 17, '#ffffff', 'center', true);
}
