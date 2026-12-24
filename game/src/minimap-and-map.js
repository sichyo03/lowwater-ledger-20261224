// Minimap + full map drawn from the SAME geometry as the world, so the map
// always matches the ground: 12 named villages, 36 causeways with tide
// windows, selected route, legend, 3,200m scale bar.
import { causewayWindow } from './tide-simulation.js';
import { causewayPoint, WORLD_METRES } from './causeway-network.js';
import { panel, hudText } from './hud-tide-gauge.js';

function drawNetwork(ctx, state, ox, oy, size, detailed) {
  const s = size / WORLD_METRES;
  const { villages, causeways } = state.world;
  // channels
  ctx.strokeStyle = '#1b6f9e'; ctx.lineWidth = detailed ? 16 : 6; ctx.lineCap = 'round';
  for (const ch of state.world.channels) {
    ctx.beginPath();
    ch.pts.forEach(([x, y], i) => i ? ctx.lineTo(ox + x * s, oy + y * s) : ctx.moveTo(ox + x * s, oy + y * s));
    ctx.stroke();
  }
  // causeways: sand when open, drowned red when under
  for (const c of causeways) {
    const win = causewayWindow(c, state.minute);
    const selected = state.routes?.[state.selectedRoute]?.causeway.id === c.id;
    ctx.strokeStyle = selected ? '#ffb84d' : win.open ? '#e8cf9a' : '#c14b3a';
    ctx.lineWidth = selected ? (detailed ? 7 : 4) : (detailed ? 3.5 : 2);
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const p = causewayPoint(c, villages, i / 16);
      i ? ctx.lineTo(ox + p.x * s, oy + p.y * s) : ctx.moveTo(ox + p.x * s, oy + p.y * s);
    }
    ctx.stroke();
    if (detailed && c.id % 2 === 0) {
      const mid = causewayPoint(c, villages, 0.5);
      hudText(ctx, win.open ? `${win.minutesLeft}m` : `✕${win.minutesLeft}m`,
        ox + mid.x * s - 14, oy + mid.y * s - 6, 14, win.open ? '#17323a' : '#7a1f14', true);
    }
  }
  // villages
  for (const v of villages) {
    const vx = ox + v.x * s, vy = oy + v.y * s;
    ctx.fillStyle = v.lampLit ? '#2e7d4f' : '#4a4a52';
    ctx.beginPath(); ctx.arc(vx, vy, detailed ? 17 : 7, 0, 7); ctx.fill();
    ctx.fillStyle = v.lampLit ? '#ffe9a8' : '#888';
    ctx.beginPath(); ctx.arc(vx, vy, detailed ? 6 : 3, 0, 7); ctx.fill();
    if (detailed) hudText(ctx, v.name, vx - 34, vy - 24, 17, '#10262c', true);
  }
  // player
  const px = ox + state.player.x * s, py = oy + state.player.y * s;
  ctx.fillStyle = '#ff5d3a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, py, detailed ? 10 : 6, 0, 7); ctx.fill(); ctx.stroke();
  // destination flag
  if (state.activeContract) {
    const d = villages[state.activeContract.to];
    hudText(ctx, '⚑', ox + d.x * s - 8, oy + d.y * s + 6, detailed ? 30 : 18, '#ff5d3a', true);
  }
}

export function drawMinimap(ctx, state) {
  const x = 1280 - 292, y = 800 - 292, size = 260;
  panel(ctx, x - 8, y - 34, size + 16, size + 44, 'MAP · 3,200m (M = full)');
  ctx.fillStyle = '#cfe4d8'; ctx.fillRect(x, y, size, size);
  drawNetwork(ctx, state, x, y, size, false);
  ctx.strokeStyle = '#17323a'; ctx.strokeRect(x, y, size, size);
}

export function drawFullMap(ctx, state) {
  ctx.fillStyle = '#06181e'; ctx.fillRect(0, 0, 1280, 800);
  hudText(ctx, 'THE LOWWATER CHART — map matches the world', 40, 48, 30, '#ffe9a8', true);
  hudText(ctx, '12 villages · 36 causeways (minutes = time until flood ✕ = drowned) · 720 tide-posts · 96 contracts · 60 landmarks',
    40, 78, 18, '#bfe8ff');
  const ox = 40, oy = 96, size = 660;
  ctx.fillStyle = '#cfe4d8'; ctx.fillRect(ox, oy, size, size);
  drawNetwork(ctx, state, ox, oy, size, true);
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 3; ctx.strokeRect(ox, oy, size, size);
  // scale bar: 800m
  const bar = size * 800 / WORLD_METRES;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(ox, oy + size + 14, bar, 8);
  hudText(ctx, '800 m', ox + bar / 2 - 24, oy + size + 42, 16, '#ffffff', true);
  hudText(ctx, '3,200 m across', ox + size - 130, oy + size + 42, 16, '#ffffff', true);
  // legend
  const lx = 740, ly = 120;
  panel(ctx, lx, ly, 500, 362, 'LEGEND — reading the tide');
  const rows = [
    ['#e8cf9a', 'causeway OPEN — number = min to flood'],
    ['#c14b3a', 'causeway DROWNED — ✕ = min to reopen'],
    ['#ffb84d', 'your selected route'],
    ['#1b6f9e', 'deep channel — skiff water'],
    ['#2e7d4f', 'village, lamp LIT (trust kept)'],
    ['#4a4a52', 'village, lamp DARK (debt owed)'],
    ['#ff5d3a', 'you, Wren · ⚑ delivery target'],
  ];
  rows.forEach(([color, label], i) => {
    ctx.fillStyle = color; ctx.fillRect(lx + 18, ly + 48 + i * 38, 44, 16);
    hudText(ctx, label, lx + 76, ly + 62 + i * 38, 17, '#ffffff');
  });
  hudText(ctx, 'Low sill floods first. Surveyed posts stay', lx + 18, ly + 48 + 7 * 38, 16, '#bfe8ff');
  hudText(ctx, 'on your chart between tides. Press M to close.', lx + 18, ly + 74 + 7 * 38, 16, '#bfe8ff');
  // selected route summary
  const r = state.routes?.[state.selectedRoute];
  if (r) {
    panel(ctx, lx, ly + 380, 500, 112, 'SELECTED ROUTE');
    hudText(ctx, `${r.causeway.name} · ${r.distanceM.toLocaleString()} m`, lx + 18, ly + 428, 20, '#ffe9a8', true);
    hudText(ctx, `${r.windowLabel} · crossing ${r.travelMin} min · ${r.note}`, lx + 18, ly + 458, 17, '#ffffff');
  }
}
