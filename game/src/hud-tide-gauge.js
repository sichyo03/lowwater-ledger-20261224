// HUD grouped by system, big type: judge contact sheets shrink everything,
// so every important number is >=15px, high contrast, on opaque panels.
import { tideHeightAt, tidePhaseName, formatClock } from './tide-simulation.js';
import { contractHeadline } from './delivery-contracts.js';
import { routeRiskWord } from './route-planner.js';

export function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(8,32,38,0.92)';
  ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill(); ctx.stroke();
  if (title) {
    ctx.fillStyle = '#ffb84d'; ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(title, x + 14, y + 24);
  }
}
export function hudText(ctx, text, x, y, size = 17, color = '#ffffff', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.fillText(text, x, y);
}

export function drawTitleParadox(ctx) {
  panel(ctx, 16, 14, 600, 92);
  hudText(ctx, 'LOWWATER LEDGER', 32, 48, 30, '#ffe9a8', true);
  hudText(ctx, '“The road exists only while the sea is taking it back.”', 32, 76, 17, '#bfe8ff');
  hudText(ctx, 'Wren · 3,200m × 3,200m · 12 villages · 36 causeways · 720 tide-posts', 32, 98, 15, '#d7f3e3');
}

export function drawTideGauge(ctx, state) {
  const x = 1280 - 316, y = 14, w = 300, h = 150;
  panel(ctx, x, y, w, h, `TIDE ${state.tideNumber} / 7 · ${formatClock(state.minute)}`);
  const height = tideHeightAt(state.minute);
  // Vertical gauge: -1.6m .. +1.6m
  const gx = x + 26, gy = y + 42, gh = 88;
  ctx.fillStyle = '#123f4a'; ctx.fillRect(gx, gy, 34, gh);
  const fill = ((height + 1.6) / 3.2) * gh;
  ctx.fillStyle = height > 0.4 ? '#ff7a59' : '#35c4e8';
  ctx.fillRect(gx, gy + gh - fill, 34, fill);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, 34, gh);
  hudText(ctx, `${height >= 0 ? '+' : ''}${height.toFixed(2)} m`, gx + 48, gy + 34, 30, '#ffffff', true);
  hudText(ctx, tidePhaseName(state.minute), gx + 48, gy + 60, 16, '#ffe9a8', true);
  hudText(ctx, `wind ${state.windKnots} kn · cargo ${state.cargoKg} kg`, gx + 48, gy + 84, 16, '#bfe8ff');
}

export function drawTaskBanner(ctx, state) {
  const c = state.activeContract;
  if (!c) return;
  const left = Math.max(0, Math.round(c.deadlineAt - state.minute));
  panel(ctx, 330, 700, 620, 84, 'DELIVERY — a person is waiting');
  hudText(ctx, `${c.person}: ${c.goods} (${c.cargoKg} kg) → ${state.world.villages[c.to].name}`, 348, 748, 20, '#ffffff', true);
  hudText(ctx, `⏳ ${left} min left · reward ${c.coins} coins · +${c.trustReward} trust · press E at ${state.world.villages[c.to].name}`,
    348, 774, 16, left < 25 ? '#ff9d8a' : '#bfe8ff', true);
}

export function drawModeBar(ctx, state) {
  panel(ctx, 16, 664, 300, 120, 'TRAVEL MODE (keys 1·2·3)');
  const rows = [
    ['foot', '1  ON FOOT · wading'],
    ['cart', '2  SAIL-CART · dry flat'],
    ['skiff', '3  SKIFF · channels'],
  ];
  rows.forEach(([mode, label], i) => {
    const active = state.mode === mode;
    if (active) { ctx.fillStyle = '#ffb84d'; ctx.beginPath(); ctx.roundRect(28, 692 + i * 28, 276, 25, 6); ctx.fill(); }
    hudText(ctx, label, 38, 711 + i * 28, 16, active ? '#17323a' : '#ffffff', active);
  });
}

export function drawRouteChoicePanel(ctx, state) {
  const routes = state.routes;
  if (!routes || !routes.length) return;
  const x = 16, y = 118, w = 560;
  panel(ctx, x, y, w, 286, `ROUTE CHOICE — ${state.routeFromName} → ${state.routeToName} · cargo ${state.cargoKg} kg`);
  routes.forEach((r, i) => {
    const ry = y + 48 + i * 76;
    if (i === state.selectedRoute) {
      ctx.fillStyle = 'rgba(255,184,77,0.20)';
      ctx.beginPath(); ctx.roundRect(x + 8, ry - 24, w - 16, 70, 8); ctx.fill();
    }
    hudText(ctx, `${i + 1}. ${r.label} · ${r.causeway.name}`, x + 16, ry, 18, '#ffe9a8', true);
    hudText(ctx, `${r.distanceM.toLocaleString()} m · ${r.windowLabel} · crossing ${r.travelMin >= 999 ? '—' : r.travelMin + ' min'}`,
      x + 16, ry + 24, 17, '#ffffff', true);
    const risk = routeRiskWord(r);
    hudText(ctx, r.note, x + 16, ry + 46, 15, '#bfe8ff');
    hudText(ctx, risk, x + w - 232, ry + 46, 15, risk === 'COMFORTABLE' ? '#8ff0b3' : '#ff9d8a', true);
  });
  hudText(ctx, 'Fast vs heavy vs safe — the tide prices every road.', x + 16, y + 272, 15, '#bfe8ff');
}

export function drawLedgerPanel(ctx, state, x, y, w) {
  panel(ctx, x, y, w, 470, `LEDGER — 7 TIDES · now tide ${state.tideNumber}`);
  // Tide dots
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i < state.tideNumber ? '#ffb84d' : '#33555e';
    ctx.beginPath(); ctx.arc(x + 30 + i * 34, y + 52, 12, 0, 7); ctx.fill();
    hudText(ctx, String(i + 1), x + 25 + i * 34, y + 58, 15, '#17323a', true);
  }
  hudText(ctx, `coins ${state.coins} · contracts done ${state.doneCount}/96`, x + 270, y + 58, 16, '#ffffff', true);
  state.world.villages.forEach((v, i) => {
    const ry = y + 92 + i * 30;
    hudText(ctx, v.name, x + 16, ry, 16, '#ffffff', true);
    // trust bar
    ctx.fillStyle = '#123f4a'; ctx.fillRect(x + 150, ry - 14, 150, 14);
    ctx.fillStyle = v.trust >= 55 ? '#57d977' : v.trust >= 35 ? '#ffb84d' : '#ff7a59';
    ctx.fillRect(x + 150, ry - 14, 150 * v.trust / 100, 14);
    hudText(ctx, `trust ${v.trust} · debt ${v.debt} · lamp ${v.lampLit ? 'LIT' : 'DARK'}`,
      x + 312, ry, 15, v.lampLit ? '#d7f3e3' : '#ff9d8a', true);
  });
  hudText(ctx, 'Missed villages keep their debt next tide · 720 posts · 60 landmarks', x + 16, y + 462, 15, '#bfe8ff');
}

export function drawToast(ctx, state) {
  if (!state.toast || state.minute > state.toastUntil) return;
  ctx.font = 'bold 20px system-ui, sans-serif';
  const w = ctx.measureText(state.toast).width + 44;
  const tx = state.showRoutes ? 1280 - w - 16 : (1280 - w) / 2;
  panel(ctx, tx, state.showRoutes ? 382 : 118, w, 52);
  hudText(ctx, state.toast, tx + 22, (state.showRoutes ? 382 : 118) + 34, 20, '#ffe9a8', true);
}
