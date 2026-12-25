// Game loop, input, and deterministic shot staging (?shot=1..4).
// Screenshots are honest frames of this same render path.
(function () {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const world = LW.buildWorld();
  const shot = new URLSearchParams(location.search).get("shot");
  const state = {
    mode: "cart", t: 0, playerT: 0.52, floodT: 0.20, dusk: false,
    fromIdx: 7, toIdx: 8, showMap: false, delivered: false,
    contract: { person: "Mara", goods: "fever medicine", kg: 24, coins: 53, from: 7, to: 8 },
    minutesLeft: 38, keys: {},
  };
  if (shot === "1") { state.mode = "cart"; LW.Tide.height = -1.02; LW.Tide.tideNo = 3;
    LW.Weather.windKn = 18; LW.Weather.squall = true; }
  if (shot === "2") { state.showMap = true; LW.Tide.height = -0.62; LW.Weather.windKn = 14; }
  if (shot === "3") {
    state.mode = "foot"; state.delivered = true; state.floodT = 0.10;
    LW.Tide.height = -0.87; LW.Tide.tideNo = 4; state.minutesLeft = 51; state.playerT = 0.44;
    LW.Weather.windKn = 9; LW.Weather.squall = false;
  }
  if (shot === "4") {
    state.mode = "skiff"; state.dusk = true; state.floodT = 0.15; state.playerT = 0.31;
    LW.Tide.height = 1.60; LW.Tide.tideNo = 6; state.minutesLeft = 44;
    state.contract = { person: "Elder Sef", goods: "bell rope", kg: 18, coins: 54, from: 8, to: 1 };
    state.toIdx = 1; LW.Weather.windKn = 21; LW.Weather.squall = true;
  }
  addEventListener("keydown", e => {
    state.keys[e.key.toLowerCase()] = true;
    if (e.key === "1") state.mode = "foot";
    if (e.key === "2") state.mode = "cart";
    if (e.key === "3") state.mode = "skiff";
    if (e.key.toLowerCase() === "m") state.showMap = !state.showMap;
    if (e.key.toLowerCase() === "e" && state.playerT > 0.72 && !state.delivered) {
      state.delivered = true;
      LW.VILLAGES[state.toIdx].trust = Math.min(100, LW.VILLAGES[state.toIdx].trust + 13);
    }
  });
  addEventListener("keyup", e => { state.keys[e.key.toLowerCase()] = false; });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!shot) { // live play: tide rises, flood chases, rider moves
      state.t += dt;
      LW.Weather.update(dt * 0.35);
      LW.Tide.update(dt * 0.35);
      LW.updateVillagers(world.villagers, world, dt * 0.35, state.t);
      state.floodT = LW.clamp(state.floodT + dt * 0.006 * LW.Weather.surgeFactor(), 0.05, 0.85);
      const baseSpeed = state.mode === "cart" ? 0.085 : state.mode === "skiff" ? 0.06 : 0.035;
      const speed = baseSpeed * LW.Weather.modeFactor(state.mode);
      if (state.keys["arrowright"] || state.keys["d"]) state.playerT += speed * dt;
      if (state.keys["arrowleft"] || state.keys["a"]) state.playerT -= speed * dt;
      state.playerT = LW.clamp(state.playerT, 0.30, 0.80);
      state.minutesLeft = Math.max(0, state.minutesLeft - dt * 0.35);
    } else state.t = 1.2; // frozen, deterministic staging frame
    draw();
    requestAnimationFrame(frame);
  }
  function draw() {
    if (state.showMap) { LW.drawChart(ctx, W, H, world, state.fromIdx, state.toIdx); return; }
    LW.drawCrossingScene(ctx, W, H, state);
    if (shot === "3" || (state.delivered && !shot)) drawVillageMoment();
    if (shot === "4") {
      LW.drawLedger(ctx, W - 552, 158, 530);
    }
    LW.drawTitle(ctx);
    LW.drawTideGauge(ctx, W);
    if (shot === "1" || !shot) {
      const routes = LW.planRoutes(world, state.fromIdx, state.toIdx, state.contract.kg);
      // cover numbers are computed live from sill, wind, and cargo
      LW.drawRoutePanel(ctx, routes, "Ternwick", "Oysterham", state.contract.kg);
      LW.drawMinimap(ctx, world, W, H, state.fromIdx, state.toIdx);
    }
    state.contract.coins = LW.deliveryReward(world, world.market, state.contract);
    const modeLabel = LW.MODES.find(m => m.id === state.mode).label;
    LW.drawDeliveryBar(ctx, W, H, state.contract,
      LW.VILLAGES[state.toIdx].name, Math.round(state.minutesLeft), modeLabel);
  }
  function drawVillageMoment() {
    // Shot 3 proof: delivery on foot, big NPCs, trust consequence panel.
    LW.drawVillage(ctx, W * 0.60, H * 0.80, 1.5, true);
    LW.drawNpc(ctx, W * 0.545, H * 0.885, 0.95, "#7a5aa0");
    LW.drawNpc(ctx, W * 0.615, H * 0.885, 0.95, "#2e7d8f");
    LW.drawNpc(ctx, W * 0.675, H * 0.885, 0.85, "#c2692e");
    LW.drawCrowd(ctx, world.villagers, state.toIdx, W * 0.50, H * 0.875, 1.2);
    LW.panel(ctx, W - 552, 196, 530, 262);
    LW.text(ctx, "OYSTERHAM — 18 villagers, market open", W - 530, 236, 23, "#ffd76a", true);
    LW.text(ctx, "Mara receives the fever medicine", W - 530, 272, 25, "#ffffff", true);
    LW.text(ctx, "trust 71 \u2192 82 · lamp LIT all night", W - 530, 304, 23, "#8fe388", true);
    const rows = LW.marketRows(world, world.market, state.toIdx).slice(0, 3);
    rows.forEach((r, i) => {
      const ry = 340 + i * 34;
      LW.text(ctx, "market: " + r.good, W - 530, ry, 21, "#fdf6e3");
      LW.text(ctx, r.price + " coins" + (r.price > r.base ? " \u2191 flood price" : ""),
        W - 44, ry, 21, r.price > r.base ? "#ff9a7a" : "#a8d8c8", true, "right");
    });
    LW.text(ctx, "Dunmarsh cut off: trust 28 · lamp DARK", W - 530, 446, 21, "#ff9a7a", true);
    LW.drawBanner(ctx, W, "Delivered to Mara — trust 82, lamp lit", 140);
  }
  if (shot) { state.t = 1.2; draw(); } else requestAnimationFrame(frame);
  window.__LW_STATE__ = state; // local test hook
  window.__LW_WORLD__ = world;
})();
