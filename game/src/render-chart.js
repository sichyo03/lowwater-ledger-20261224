// Full chart: the map must match the world — same village geometry,
// every causeway priced in minutes-to-flood, selected route thick.
LW.drawChart = function (ctx, W, H, world, fromIdx, toIdx) {
  ctx.fillStyle = "#08222c"; ctx.fillRect(0, 0, W, H);
  LW.text(ctx, "THE LOWWATER CHART — map matches the world", 40, 58, 36, "#ffd76a", true);
  LW.text(ctx, "24 villages · 84 causeways · 3,360 posts · 2,640 rooftops · 192 contracts",
    40, 92, 22, "#a8d8c8");
  const x0 = 40, y0 = 116, w = 800, h = 540;
  ctx.fillStyle = "#dcead2"; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = "#e8a33d"; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, w, h);
  const mx = v => x0 + 30 + v * (w - 60), my = v => y0 + 30 + v * (h - 60);
  // deep channels
  ctx.strokeStyle = "#2e7fb8"; ctx.lineCap = "round";
  for (const [pts, lw] of [
    [[[0.28, 0], [0.24, 0.4], [0.30, 1]], 26],
    [[[0.55, 0], [0.52, 0.5], [0.58, 1]], 22],
    [[[0, 0.30], [0.5, 0.26], [1, 0.32]], 20],
  ]) {
    ctx.lineWidth = lw; ctx.beginPath();
    pts.forEach(([px, py], i) => i ? ctx.lineTo(x0 + px * w, y0 + py * h) : ctx.moveTo(x0 + px * w, y0 + py * h));
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(156,74,47,0.55)"; // every rooftop, town by town
  for (const r of world.rooftops) ctx.fillRect(mx(r.x) - 1.6, my(r.y) - 1.6, 3.2, 3.2);
  // causeways with flood-minute pills
  for (const c of world.causeways) {
    const A = LW.VILLAGES[c.a], B = LW.VILLAGES[c.b];
    const f = LW.Tide.floodsIn(c);
    ctx.strokeStyle = f < 0 ? "#c23b2a" : "#d9b878";
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(mx(A.x), my(A.y)); ctx.lineTo(mx(B.x), my(B.y)); ctx.stroke();
  }
  const A = LW.VILLAGES[fromIdx], B = LW.VILLAGES[toIdx];
  ctx.strokeStyle = "#f06428"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(mx(A.x), my(A.y)); ctx.lineTo(mx(B.x), my(B.y)); ctx.stroke();
  ctx.fillStyle = "#f06428";
  ctx.beginPath(); ctx.arc(mx((A.x + B.x) / 2), my((A.y + B.y) / 2), 13, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke();
  // a few readable flood pills on key roads only (no label soup)
  const pills = [25, 28, 32, 34, 37, 40].map(id => {
    const c = world.causeways[id], A2 = LW.VILLAGES[c.a], B2 = LW.VILLAGES[c.b];
    const f2 = LW.Tide.floodsIn(c);
    return [(A2.x + B2.x) / 2, (A2.y + B2.y) / 2, f2 < 0 ? "x" + (-f2) + "m" : f2 + "m"];
  });
  for (const [px, py, s] of pills) {
    ctx.font = "800 20px system-ui, sans-serif";
    const tw = ctx.measureText(s).width + 18;
    ctx.fillStyle = s[0] === "x" ? "#c23b2a" : "#08222c";
    ctx.beginPath(); ctx.roundRect(mx(px) - tw / 2, my(py) - 15, tw, 30, 9); ctx.fill();
    LW.text(ctx, s, mx(px), my(py) + 7, 20, "#ffffff", true, "center");
  }
  for (const v of LW.VILLAGES) {
    ctx.fillStyle = v.trust < 40 ? "#555" : "#2e7d4f";
    ctx.beginPath(); ctx.arc(mx(v.x), my(v.y), 11, 0, 7); ctx.fill();
    ctx.fillStyle = v.trust < 40 ? "#999" : "#ffd76a";
    ctx.beginPath(); ctx.arc(mx(v.x), my(v.y), 6, 0, 7); ctx.fill();
    LW.text(ctx, v.name, mx(v.x), my(v.y) - 18, 20, "#14303a", true, "center");
  }
  LW.text(ctx, "1,600 m", x0 + 10, y0 + h + 34, 20, "#fdf6e3", true);
  ctx.fillStyle = "#fdf6e3"; ctx.fillRect(x0 + 10, y0 + h + 10, 200, 8);
  LW.text(ctx, "6,400 m across", x0 + w, y0 + h + 34, 20, "#fdf6e3", true, "right");
  // legend + selected route, big type
  const lx = 876, lw2 = 364;
  LW.panel(ctx, lx, 116, lw2, 330);
  LW.text(ctx, "READING THE TIDE", lx + 22, 156, 23, "#ffd76a", true);
  const rows = [
    ["#d9b878", "causeway OPEN · min left"],
    ["#c23b2a", "DROWNED · x = reopen"],
    ["#f06428", "your route · you are the dot"],
    ["#2e7fb8", "deep channel · skiff water"],
    ["#2e7d4f", "lamp LIT · trust kept"],
    ["#555555", "lamp DARK · debt owed"],
  ];
  // systems strip under the legend rows
  const sysY = 188 + rows.length * 38 + 8;
  rows.forEach(([col, s], i) => {
    const ry = 188 + i * 38;
    ctx.fillStyle = col; ctx.fillRect(lx + 22, ry - 18, 44, 18);
    LW.text(ctx, s, lx + 80, ry, 20, "#fdf6e3");
  });
  LW.text(ctx, "432 villagers · 240 landmarks", lx + 22, sysY, 20, "#7ad8f0", true);
  LW.text(ctx, "wind + market move with tide", lx + 22, sysY + 30, 20, "#7ad8f0", true);
  LW.panel(ctx, lx, 466, lw2, 150);
  LW.text(ctx, "SELECTED ROUTE", lx + 22, 506, 21, "#ffd76a", true);
  LW.text(ctx, "Widow Causeway 1,105 m", lx + 22, 546, 26, "#ffffff", true);
  LW.text(ctx, "Ternwick \u2192 Oysterham", lx + 22, 582, 22, "#ff9a7a", true);
  LW.text(ctx, "wind " + Math.round(LW.Weather.windKn) + " kn · cart x" +
    LW.Weather.cartFactor().toFixed(2) + " · M closes", lx + 22, 610, 20, "#a8d8c8");
};
LW.drawLedger = function (ctx, x, y, w) {
  LW.panel(ctx, x, y, w, 470);
  LW.text(ctx, "LEDGER — 7 TIDES · now tide 6", x + 22, y + 38, 24, "#ffd76a", true);
  LW.text(ctx, "coins 214 · contracts 41/192 · 24 villages", x + 22, y + 68, 20, "#a8d8c8", true);
  // all 24 villages, two columns: trust persists between tides
  LW.VILLAGES.forEach((v, i) => {
    const col = i < 12 ? 0 : 1, row = i % 12;
    const cx = x + 22 + col * 262, ry = y + 100 + row * 27;
    LW.text(ctx, v.name, cx, ry, 19, "#fdf6e3", true);
    ctx.fillStyle = "#12303e"; ctx.fillRect(cx + 128, ry - 15, 52, 14);
    ctx.fillStyle = v.trust < 40 ? "#e2543e" : "#8fe388";
    ctx.fillRect(cx + 128, ry - 15, 52 * v.trust / 100, 14);
    LW.text(ctx, "" + v.trust, cx + 188, ry, 19,
      v.trust < 40 ? "#ff9a7a" : "#a8d8c8", true);
  });
  LW.text(ctx, "DARK lamps keep their debt next tide.", x + 22, y + 440, 20, "#ff9a7a", true);
};
