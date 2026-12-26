// LOWWATER LEDGER — main loop, input, and the four staged proof scenes.
// ?shot=1..4 renders deterministic scenes for screenshots; without it the
// game is playable: WASD/arrows move, 1/2/3 foot/sail-cart/skiff,
// M chart, E deliver. The tide rises in real time and drowns the roads.
import { generateWorld, mulberry } from "./world-generation.js";
import { tideHeight, tideLabel } from "./tide-simulation.js";
import { openRoadCount, neighbours } from "./causeway-network.js";
import { planRoutes } from "./route-planner.js";
import { createLedger, recordDelivery, litLampCount } from "./village-ledger.js";
import { skiffDraftM, skiffSpeedMPerMin } from "./skiff-draft.js";
import {
  drawSky, drawDistant, drawFlat, drawFlood, drawLighthouse, drawVillage,
  drawHouse, drawBellTower, drawLamp, drawVillager, drawWren, drawSailCart,
  drawSkiff, drawMedicineBundle, drawCrate, drawTidePosts, rr, glow,
} from "./render-world.js";
import { drawChart, drawMinimap } from "./render-chart.js";
import { panel, text, titleBlock, scaleStrip, tideGauge, deliveryCard, routePanel, controlsHint, rescueCard } from "./hud.js";
import { nearestStranded, strandedSummary, rescueWalker } from "./stranded-rescue.js";
import { marketBoard, windKnots } from "./tide-market.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
canvas.width = W; canvas.height = H;

const world = generateWorld();
const ledger = createLedger(world);
// Featured contract: a real generated contract, re-aimed at a reachable pair.
const featured = { ...world.contracts[12], cargo: "fever medicine", kg: 14.5, person: "Mara Vane" };
let fromId = 0, toId = 1, bestDist = 1e9;
for (const c of world.causeways) {
  if (c.lengthM > 1300 && c.lengthM < 2600 && Math.abs(c.lengthM - 1950) < bestDist) {
    bestDist = Math.abs(c.lengthM - 1950); fromId = c.a; toId = c.b;
  }
}
featured.from = fromId; featured.to = toId;
const dest = world.villages[toId];
const origin = world.villages[fromId];

const params = new URLSearchParams(location.search);
const shot = Number(params.get("shot") || 0);
const state = {
  minute: 82,            // flood rising, mid roads about to drown
  wind: 14,
  mode: "cart",          // foot | cart | skiff
  heroX: 0, heroY: 0,    // playable offset from the staged position
  chart: false,
  delivered: false,
  keys: new Set(),
  start: performance.now(),
};
if (shot === 3) state.minute = 64;
if (shot === 4) { state.minute = 128; ledger.tide = 5; }

addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  state.keys.add(k);
  if (k === "1") state.mode = "foot";
  if (k === "2") state.mode = "cart";
  if (k === "3") state.mode = "skiff";
  if (k === "m") state.chart = !state.chart;
  if (k === "r") { const w = nearestStranded(world, state.minute); if (w) rescueWalker(world, w, ledger); }
  if (k === "e" && !state.delivered) {
    state.delivered = true;
    recordDelivery(ledger, dest, featured, true);
  }
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
});
addEventListener("keyup", (e) => state.keys.delete(e.key.toLowerCase()));

function sceneCrossing(time, playable) {
  const horizon = 302;
  drawSky(ctx, W, H, horizon, 0);
  drawDistant(ctx, W, horizon, 0, 99);
  drawVillage(ctx, 905, 336, 0.60, dest.seed, 0, 10);
  drawLighthouse(ctx, 1148, 330, 0.92, 0);
  drawFlat(ctx, W, H, horizon, 0, 208 + Math.sin(time * 0.4) * 10, time);
  drawTidePosts(ctx, W, horizon, H, time);
  // destination flag + distance marker over the village
  ctx.fillStyle = "#c8432b"; ctx.beginPath();
  ctx.moveTo(905, 196); ctx.lineTo(941, 206); ctx.lineTo(905, 217); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#43301f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(905, 196); ctx.lineTo(905, 252); ctx.stroke();
  panel(ctx, 684, 186, 218, 42, 0.85);
  text(ctx, `${dest.name} ahead`, 793, 214, 19, "#fff6de", "center");
  // hero: cart by default, foot/skiff when playing
  const hx = 548 + state.heroX, hy = 648 + state.heroY;
  if (playable && state.mode === "foot") drawWren(ctx, hx, hy, 1.5, "walk", time);
  else if (playable && state.mode === "skiff") drawSkiff(ctx, hx, hy - 30, 1.02, time);
  else drawSailCart(ctx, hx, hy, 1.04, time);
  // HUD cluster — world dominates, panels hug the edges
  titleBlock(ctx, 36, 58);
  scaleStrip(ctx, 36, 108, world);
  deliveryCard(ctx, 902, 22, featured, dest, 47, ledger.trust[toId]);
  rescueCard(ctx, 902, 178, strandedSummary(world), nearestStranded(world, state.minute));
  tideGauge(ctx, 24, 196, state.minute);
  drawMinimap(ctx, world, ledger, state.minute, 24, 528, 232, 168, fromId, toId);
  const options = planRoutes(world, fromId, toId, state.minute, state.wind, featured.kg);
  routePanel(ctx, 844, 500, options);
  if (playable) {
    controlsHint(ctx, 392, 668);
    if (state.delivered) {
      panel(ctx, 430, 196, 420, 64, 0.9);
      text(ctx, `Delivered to ${featured.person}. ${dest.name}'s lamp stays lit.`, 640, 235, 18, "#9fe8c8", "center");
    }
    if (state.chart) {
      ctx.fillStyle = "rgba(20,14,10,.55)"; ctx.fillRect(0, 0, W, H);
      drawChart(ctx, world, ledger, state.minute, 70, 36, W - 140, H - 72, {});
    }
  }
}

function sceneChart() {
  ctx.fillStyle = "#3a2c22"; ctx.fillRect(0, 0, W, H);
  const highlight = neighbours(world, fromId).map((n) => n.road.id).slice(0, 3);
  drawChart(ctx, world, ledger, state.minute, 22, 12, W - 44, 592, { highlight });
  panel(ctx, 22, 616, W - 44, 92, 0.94);
  text(ctx, `${openRoadCount(world, state.minute)} of ${world.causeways.length} causeways still exist`, 44, 650, 24, "#fff6de");
  text(ctx, `tide ${tideHeight(state.minute).toFixed(2)} m · ${tideLabel(state.minute).toLowerCase()} · orange = your route from ${origin.name}`,
    44, 678, 15.5, "#cfe3d8", "left", 400);
  text(ctx, `lamp lit ${litLampCount(ledger)}/${world.villages.length} — dark is a village you failed`, 44, 700, 14, "#ffd9a0", "left", 400, true);
  const rows = [
    ["#2e7a72", "badge = minutes until that road drowns"],
    ["#e2703a", "orange = under 45 min: go now or never"],
    ["#8c2f1d", "✕ drowned — skiff, or wait for the ebb"],
  ];
  rows.forEach(([c, label], i) => {
    const x = 742, y = 642 + i * 27;
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y - 6, 8, 0, 7); ctx.fill();
    text(ctx, label, x + 16, y, 14, "#fff3d6", "left", 400);
  });
}

function sceneVillage(time) {
  const horizon = 292;
  drawSky(ctx, W, H, horizon, 0);
  drawDistant(ctx, W, horizon, 0, 55);
  drawFlat(ctx, W, H, horizon, 0, -9999, time);
  drawVillage(ctx, 640, 452, 1.28, dest.seed, 0, 13);
  // big foreground houses framing the street
  drawHouse(ctx, -46, 668, 230, 210, 4711, 0);
  drawHouse(ctx, 1118, 676, 208, 198, 881, 0);
  drawLamp(ctx, 252, 640, 1.5, true);
  drawLamp(ctx, 1032, 646, 1.5, true);
  // cobbled street
  ctx.fillStyle = "rgba(150,118,84,.85)";
  ctx.beginPath(); ctx.ellipse(640, 676, 430, 58, 0, 0, 7); ctx.fill();
  const rand = mulberry(31415);
  ctx.fillStyle = "rgba(110,84,58,.8)";
  for (let i = 0; i < 130; i++) {
    const x = 240 + rand() * 800, y = 632 + rand() * 76;
    ctx.beginPath(); ctx.ellipse(x, y, 9 + rand() * 12, 4 + rand() * 4, 0, 0, 7); ctx.fill();
  }
  // crowd of named villagers, varied coats, children in front
  const crowd = [
    [330, 636, 1.05, 11, 1, true], [402, 652, 1.18, 23, 1, false], [452, 624, 0.72, 37, 1, true],
    [856, 640, 1.12, 41, -1, true], [922, 656, 1.22, 53, -1, false], [806, 620, 0.68, 67, -1, false],
    [282, 664, 1.28, 71, 1, false], [982, 668, 1.3, 83, -1, true],
  ];
  for (const [x, y, s, seed, f, wv] of crowd) drawVillager(ctx, x, y, s, seed, f, wv);
  // the handover: Wren, medicine bundle, Mara receiving
  drawWren(ctx, 522, 652, 1.52, "deliver", time);
  drawMedicineBundle(ctx, 596, 462, 1.25);
  drawVillager(ctx, 706, 660, 1.86, 97, -1, true);
  glow(ctx, 624, 480, 66, "#ffca6a", 0.5);
  panel(ctx, 452, 318, 376, 52, 0.88);
  text(ctx, `${featured.person} receives the ${featured.cargo}`, 640, 351, 19, "#fff6de", "center");
  // title + consequence ledger
  ctx.save(); ctx.shadowColor = "rgba(40,20,10,.55)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  ctx.font = "700 36px Georgia, serif"; ctx.textAlign = "left";
  ctx.strokeStyle = "rgba(66,36,18,.85)"; ctx.lineWidth = 6; ctx.lineJoin = "round";
  ctx.strokeText(`DELIVERY — ${dest.name.toUpperCase()}`, 36, 56);
  text(ctx, `DELIVERY — ${dest.name.toUpperCase()}`, 36, 56, 36, "#fff6de");
  ctx.font = "italic 700 17px Georgia, serif"; ctx.lineWidth = 4.5;
  ctx.strokeText("on foot for the last 300 m: the cart bogs, feet don't", 38, 84);
  text(ctx, "on foot for the last 300 m: the cart bogs, feet don't", 38, 84, 17, "#ffe9b8", "left", 700, true);
  ctx.restore();
  panel(ctx, 884, 104, 368, 226, 0.90);
  text(ctx, "THE LEDGER REMEMBERS", 906, 136, 15, "#ffb35c");
  text(ctx, `trust ${ledger.trust[toId]} → ${Math.min(100, ledger.trust[toId] + 6)}`, 906, 178, 34, "#9fe8c8");
  text(ctx, "lamp stays lit on tonight's chart", 906, 204, 16, "#fff3d6", "left", 400);
  text(ctx, "debt forgiven: 1 tide of salt", 906, 230, 16, "#fff3d6", "left", 400);
  text(ctx, "miss it, and the lamp goes dark —", 906, 266, 15.5, "#ff9a7a", "left", 400, true);
  text(ctx, "every rider after you navigates blind.", 906, 290, 15.5, "#ff9a7a", "left", 400, true);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = "#ffd977"; ctx.beginPath(); ctx.arc(912 + i * 24, 312, 8, 0, 7); ctx.fill();
  }
  // cargo inventory
  panel(ctx, 28, 500, 330, 196, 0.88);
  text(ctx, "WREN'S SATCHEL + CART", 48, 532, 14.5, "#ffb35c");
  const inv = [
    ["fever medicine", "14.5 kg → Mara"], ["letters × 9", "3 villages"],
    ["lamp oil", "6 kg"], ["seed barley", "18 kg"], ["quinine", "2 kg → next tide"],
  ];
  inv.forEach(([a, b], i) => {
    text(ctx, a, 48, 560 + i * 26, 16, "#fff6de", "left", 400);
    text(ctx, b, 338, 560 + i * 26, 14.5, "#cfe3d8", "right", 400);
  });
  // tide-market strip: scarcity prices + wind, read off the same tide
  panel(ctx, 392, 612, 496, 84, 0.90);
  text(ctx, `TIDE MARKET — wind ${windKnots(state.minute)} kn · prices follow the flood`, 412, 640, 14.5, "#ffb35c");
  marketBoard(world, tideHeight(state.minute)).forEach((g, i) => {
    text(ctx, `${g.name} ${g.price} salt`, 412 + i * 122, 672, 14.5, "#fff6de", "left", 400);
  });
}
function sceneSkiff(time) {
  const horizon = 326;
  drawSky(ctx, W, H, horizon, 1);
  drawDistant(ctx, W, horizon, 1, 77);
  drawVillage(ctx, 228, 372, 0.52, world.villages[3].seed, 1, 9);
  drawBellTower(ctx, 1086, 452, 1.42, 1);
  drawLighthouse(ctx, 130, 356, 0.72, 1);
  // high-tide channel water across the whole foreground
  const wg = ctx.createLinearGradient(0, horizon, 0, H);
  wg.addColorStop(0, "#e2703a"); wg.addColorStop(0.25, "#7a4a6b");
  wg.addColorStop(0.6, "#33355e"); wg.addColorStop(1, "#1c1c38");
  ctx.fillStyle = wg; ctx.fillRect(0, horizon, W, H - horizon);
  // sun glitter path
  const rand = mulberry(2718);
  for (let i = 0; i < 220; i++) {
    const y = horizon + Math.pow(rand(), 1.5) * (H - horizon);
    const spread = 30 + (y - horizon) * 0.55;
    const x = W * 0.72 + (rand() - 0.5) * spread * 2;
    ctx.save(); ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.strokeStyle = rand() > 0.4 ? "#ffb35c" : "#ffe9b8"; ctx.lineWidth = 2;
    const w = 10 + rand() * 42;
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 90; i++) {
    const y = horizon + rand() * (H - horizon), x = rand() * W;
    ctx.save(); ctx.globalAlpha = 0.2 + rand() * 0.4;
    ctx.strokeStyle = "#b8c8e8"; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 18, y - 3, x + 38, y); ctx.stroke(); ctx.restore();
  }
  // drowned causeway posts poking through, bands underwater
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 92, y = 520 + Math.sin(i * 1.8) * 26;
    ctx.fillStyle = "#3a2a20"; ctx.fillRect(x - 5, y - 52, 10, 56);
    ctx.fillStyle = "#c8432b"; ctx.fillRect(x - 6.5, y - 52, 13, 9);
    ctx.strokeStyle = "rgba(255,240,210,.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + 6, 22, 5, 0, 0, 7); ctx.stroke();
  }
  drawSkiff(ctx, 548, 566, 1.14, time);
  ctx.save(); ctx.shadowColor = "rgba(20,10,20,.6)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  text(ctx, "WHEN THE ROAD DROWNS, SAIL IT", 36, 56, 38, "#fff6de");
  text(ctx, "high tide · the causeway is a memory under 1.9 m of sea", 38, 86, 18, "#ffd9a0", "left", 700, true);
  ctx.restore();
  // draft panel bottom-left
  const cargo = 38;
  panel(ctx, 28, 528, 368, 164, 0.90);
  text(ctx, "SKIFF DRAFT vs CARGO", 48, 560, 14.5, "#ffb35c");
  text(ctx, `${skiffDraftM(cargo).toFixed(2)} m`, 48, 606, 42, "#ffd977");
  text(ctx, `draft at ${cargo} kg`, 196, 606, 16, "#cfe3d8", "left", 400);
  text(ctx, `channel depth 1.90 m · speed ${skiffSpeedMPerMin(cargo, tideHeight(state.minute))} m/min`, 48, 638, 15.5, "#fff3d6", "left", 400);
  text(ctx, "load 60 kg more and you ground on the sill", 48, 666, 15, "#ff9a7a", "left", 400, true);
  // 12-tide ledger meta panel
  panel(ctx, 884, 64, 368, 560, 0.92);
  text(ctx, "THE TWELVE-TIDE LEDGER", 906, 98, 16, "#ffb35c");
  text(ctx, `tide ${ledger.tide} of ${world.tides}`, 906, 138, 36, "#fff6de");
  text(ctx, `${litLampCount(ledger)} of ${world.villages.length} lamps lit · debts in salt & favours`, 906, 164, 14.5, "#cfe3d8", "left", 400);
  const rows = world.villages.slice(0, 9);
  rows.forEach((v, i) => {
    const ry = 196 + i * 44;
    const lit = ledger.lampLit[v.id];
    ctx.fillStyle = lit ? "#ffd977" : "#4a4238";
    ctx.beginPath(); ctx.arc(918, ry - 6, 7, 0, 7); ctx.fill();
    if (lit) glow(ctx, 918, ry - 6, 20, "#ffca6a", 0.7);
    text(ctx, v.name, 936, ry, 17, "#fff6de", "left", 400);
    text(ctx, `trust ${ledger.trust[v.id]}`, 1136, ry, 15, lit ? "#9fe8c8" : "#ff9a7a", "right", 400);
    text(ctx, ledger.debt[v.id] ? `owes ${ledger.debt[v.id]}` : "square", 1232, ry, 14, "#cfe3d8", "right", 400, true);
    ctx.strokeStyle = "rgba(255,243,214,.18)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(906, ry + 12); ctx.lineTo(1230, ry + 12); ctx.stroke();
  });
  text(ctx, "a dark lamp is a promise the sea kept for you", 906, 606, 14.5, "#ffd9a0", "left", 400, true);
}

function frame(now) {
  const time = shot ? 2.4 : (now - state.start) / 1000;
  if (!shot) {
    // tide advances: 1 game-minute every 2 real seconds, roads drown live
    state.minute = 82 + Math.floor((now - state.start) / 2000);
    const speed = 3.2;
    if (state.keys.has("a") || state.keys.has("arrowleft")) state.heroX -= speed;
    if (state.keys.has("d") || state.keys.has("arrowright")) state.heroX += speed;
    if (state.keys.has("w") || state.keys.has("arrowup")) state.heroY -= speed * 0.6;
    if (state.keys.has("s") || state.keys.has("arrowdown")) state.heroY += speed * 0.6;
    state.heroX = Math.max(-330, Math.min(330, state.heroX));
    state.heroY = Math.max(-120, Math.min(46, state.heroY));
    sceneCrossing(time, true);
    requestAnimationFrame(frame);
  } else if (shot === 1) sceneCrossing(time, false);
  else if (shot === 2) sceneChart();
  else if (shot === 3) sceneVillage(time);
  else if (shot === 4) sceneSkiff(time);
  else sceneCrossing(time, false);
}
requestAnimationFrame(frame);
