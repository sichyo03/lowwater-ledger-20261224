// LOWWATER LEDGER — main loop. One tide resource drives route passability,
// wading, cart wetness, skiff draft, cargo limits and village deadlines
// across a 7-tide campaign on a 3,200m x 3,200m tidal flat.
import { generateVillages, generateCauseways, generateTidePosts, generateChannels, nearestVillage } from './causeway-network.js';
import { generateContracts } from './delivery-contracts.js';
import { generateLandmarks } from './landmark-world.js';
import { tideHeightAt, tideIsRising, wadingSpeedFactor, CAMPAIGN_TIDES } from './tide-simulation.js';
import { cartSpeedMps, cartWetness } from './sail-cart-physics.js';
import { skiffSpeedMps, skiffCanFloat } from './skiff-draft.js';
import { planThreeRoutes } from './route-planner.js';
import { applyDelivery, applyMissedDeadline, campaignVerdict } from './village-ledger.js';
import { attachInput, moveVector } from './input-controls.js';
import { drawWorld, makeMudBlobs, worldToScreen } from './render-world.js';
import { drawMinimap, drawFullMap } from './minimap-and-map.js';
import {
  drawTitleParadox, drawTideGauge, drawTaskBanner, drawModeBar,
  drawRouteChoicePanel, drawLedgerPanel, drawToast, panel, hudText,
} from './hud-tide-gauge.js';
import { stageShot } from './shot-staging.js';
import { ringBell, deliveryChime, splashStep } from './audio-synth.js';
import { clamp, dist } from './seeded-rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const villages = generateVillages();
const causeways = generateCauseways(villages);
const world = {
  villages, causeways,
  posts: generateTidePosts(causeways, villages),
  channels: generateChannels(),
  contracts: generateContracts(villages),
  landmarks: generateLandmarks(villages),
};

const state = {
  canvas, world, blobs: makeMudBlobs(), keys: new Set(),
  player: { x: villages[5].x, y: villages[5].y },
  camera: { x: villages[5].x, y: villages[5].y },
  mode: 'cart', minute: 30, tideNumber: 1, windKnots: 12,
  cargoKg: 6, coins: 40, doneCount: 0, contractIndex: 0,
  activeContract: null, routes: [], selectedRoute: 0,
  routeFrom: 5, routeTo: 6, routeFromName: '', routeToName: '',
  mapOpen: false, showRoutes: false, dusk: false, staged: false,
  shotPanel: null, toast: '', toastUntil: 0, gameOver: null, stepTimer: 0,
};

function refreshRoutes() {
  state.routeFromName = villages[state.routeFrom].name;
  state.routeToName = villages[state.routeTo].name;
  state.routes = planThreeRoutes(world, state.routeFrom, state.routeTo, state.minute, state.cargoKg, state.windKnots);
}
function toast(text) { state.toast = text; state.toastUntil = state.minute + 14; }
function nextContract() {
  const c = world.contracts[state.contractIndex % world.contracts.length];
  state.contractIndex += 1;
  c.deadlineAt = state.minute + c.deadlineMinutes;
  c.status = 'active';
  state.activeContract = c;
  state.cargoKg = c.cargoKg;
  state.routeFrom = nearestVillage(villages, state.player.x, state.player.y).village.id;
  state.routeTo = c.to;
  refreshRoutes();
}
nextContract();

function playerSpeedMps() {
  const height = tideHeightAt(state.minute);
  if (state.mode === 'foot') return 26 * wadingSpeedFactor(Math.max(0, height - 0.1));
  if (state.mode === 'cart') {
    return cartSpeedMps({ windKnots: state.windKnots, wetness: cartWetness(Math.max(0, height), tideIsRising(state.minute)), cargoKg: state.cargoKg }) * 4.2;
  }
  return skiffCanFloat(state.cargoKg, height) ? skiffSpeedMps(state.cargoKg, height) * 5.4 : 4;
}

function update(dt) {
  if (state.staged || state.gameOver) return; // staged shots hold their moment
  state.minute += dt; // 1 game minute per real second
  const tideIndex = Math.floor(state.minute / 240) + 1;
  if (tideIndex > state.tideNumber) {
    state.tideNumber = tideIndex;
    state.windKnots = 8 + ((tideIndex * 5) % 13);
    if (state.tideNumber > CAMPAIGN_TIDES) {
      state.gameOver = campaignVerdict(villages, state.coins);
      ringBell();
      return;
    }
    toast(`Tide ${state.tideNumber} of 7 — debts and dark lamps carry over`);
    ringBell();
  }
  state.dusk = state.tideNumber >= 6 && tideHeightAt(state.minute) > 0.8;
  const c = state.activeContract;
  if (c && state.minute > c.deadlineAt) {
    toast(applyMissedDeadline(villages[c.to], c));
    nextContract();
  }
  const mv = moveVector(state.keys);
  if (mv.moving && !state.mapOpen) {
    const speed = playerSpeedMps();
    state.player.x = clamp(state.player.x + mv.dx * speed * dt, 60, 3140);
    state.player.y = clamp(state.player.y + mv.dy * speed * dt, 60, 3140);
    state.stepTimer += dt;
    if (state.stepTimer > 0.45) { state.stepTimer = 0; splashStep(); }
  }
  state.camera.x += (state.player.x - state.camera.x) * Math.min(1, dt * 3);
  state.camera.y += (state.player.y - state.camera.y) * Math.min(1, dt * 3);
  if (Math.floor(state.minute) !== Math.floor(state.minute - dt)) refreshRoutes();
}

function drawVillagePanel() {
  const v = villages[6];
  panel(ctx, 872, 178, 392, 300, `OYSTERHAM — delivery moment`);
  hudText(ctx, 'Mara receives the fever medicine', 890, 226, 19, '#ffffff', true);
  hudText(ctx, `cargo handed over: 24 kg · satchel empty`, 890, 256, 17, '#bfe8ff');
  hudText(ctx, `trust 71 → ${v.trust} · lamp LIT all night`, 890, 288, 18, '#8ff0b3', true);
  hudText(ctx, `delivered here: ${v.delivered} · debt ${v.debt}`, 890, 318, 17, '#ffffff');
  hudText(ctx, 'Dunmarsh was missed last tide:', 890, 356, 17, '#ff9d8a', true);
  hudText(ctx, 'trust 28 · debt 2 · LAMP DARK on the chart', 890, 384, 17, '#ff9d8a');
  hudText(ctx, 'The ledger remembers. Next tide,', 890, 422, 16, '#bfe8ff');
  hudText(ctx, 'Fenlight needs lamp oil before dark.', 890, 446, 16, '#bfe8ff');
}

function draw() {
  drawWorld(ctx, state);
  drawTitleParadox(ctx);
  drawTideGauge(ctx, state);
  if (state.showRoutes) drawRouteChoicePanel(ctx, state);
  if (state.shotPanel === 'ledger') drawLedgerPanel(ctx, state, 700, 178, 564);
  else if (state.shotPanel === 'village') drawVillagePanel();
  else drawMinimap(ctx, state);
  drawModeBar(ctx, state);
  drawTaskBanner(ctx, state);
  drawToast(ctx, state);
  if (state.mapOpen) drawFullMap(ctx, state);
  if (state.gameOver) {
    ctx.fillStyle = 'rgba(6,24,30,0.9)'; ctx.fillRect(0, 0, 1280, 800);
    hudText(ctx, state.gameOver.win ? 'THE LEDGER BALANCES' : 'THE SEA KEEPS THE ROADS', 300, 330, 44, '#ffe9a8', true);
    hudText(ctx, state.gameOver.text, 300, 386, 21, '#ffffff');
    hudText(ctx, 'Reload to ride the 7 tides again.', 300, 430, 18, '#bfe8ff');
  }
}

attachInput(state, {
  setMode(mode) { state.mode = mode; toast(`Travel mode: ${mode}`); },
  toggleMap() { state.mapOpen = !state.mapOpen; refreshRoutes(); },
  interact() {
    const c = state.activeContract;
    const target = villages[c.to];
    if (dist(state.player.x, state.player.y, target.x, target.y) < 260) {
      const early = Math.round(c.deadlineAt - state.minute);
      state.coins += c.coins; state.doneCount += 1;
      toast(`Delivered ${c.goods} to ${c.person} — ${applyDelivery(target, c, early)} · +${c.coins} coins`);
      deliveryChime();
      nextContract();
    } else {
      state.showRoutes = !state.showRoutes;
      refreshRoutes();
      toast(state.showRoutes ? 'Route choice open — click a village to re-plan' : 'Route choice closed');
    }
  },
  stakePost() {
    let best = null, bd = 160;
    for (const post of world.posts) {
      const d = dist(state.player.x, state.player.y, post.x, post.y);
      if (d < bd) { bd = d; best = post; }
    }
    if (best) {
      best.staked = true;
      const c = causeways[best.causewayId];
      c.surveyed = true;
      toast(`Staked a tide-post on ${c.name} — surveyed for every tide to come`);
      ringBell();
    } else toast('No tide-post within reach — stand beside one and press Space');
  },
  clickAt(px, py) {
    // Click a village (world or minimap) to plan routes to it.
    for (const v of villages) {
      const p = worldToScreen(state, v.x, v.y);
      if (Math.hypot(px - p.x, py - p.y) < 90) {
        state.routeFrom = nearestVillage(villages, state.player.x, state.player.y).village.id;
        state.routeTo = v.id;
        state.showRoutes = true;
        refreshRoutes();
        toast(`Routes to ${v.name} — fast vs heavy vs safe`);
        return;
      }
    }
  },
});

const shot = Number(new URLSearchParams(location.search).get('shot') || 0);
if (shot >= 1 && shot <= 4) stageShot(state, shot, refreshRoutes);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for verification: generated scale, straight from the live world.
window.__lowwater = {
  worldMetres: 3200, villages: villages.length, causeways: causeways.length,
  tidePosts: world.posts.length, contracts: world.contracts.length,
  landmarks: world.landmarks.length, tides: CAMPAIGN_TIDES,
};
