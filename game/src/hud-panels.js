// HUD: clustered panels, big type only. Nothing under 19px at 1280 wide,
// so every number survives the contact sheet. No scattered world labels.
LW.panel = function (ctx, x, y, w, h, alpha) {
  ctx.fillStyle = "rgba(8,34,44," + (alpha || 0.92) + ")";
  ctx.strokeStyle = "#e8a33d"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
};
LW.text = function (ctx, str, x, y, size, color, bold, align) {
  ctx.fillStyle = color || "#fdf6e3";
  ctx.font = (bold ? "800 " : "600 ") + size + "px system-ui, sans-serif";
  ctx.textAlign = align || "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText(str, x, y);
};
LW.drawTitle = function (ctx) {
  LW.panel(ctx, 22, 18, 610, 104);
  LW.text(ctx, "LOWWATER LEDGER", 42, 62, 40, "#ffd76a", true);
  LW.text(ctx, "\u201CThe road exists only while the sea is taking it back.\u201D", 42, 94, 21, "#fdf6e3");
  LW.text(ctx, "6,400 m · 24 villages · 84 roads · 3,360 posts", 42, 116, 20, "#a8d8c8", true);
};
LW.drawTideGauge = function (ctx, W) {
  const x = W - 322, y = 18;
  LW.panel(ctx, x, y, 300, 156);
  LW.text(ctx, "TIDE " + LW.Tide.tideNo + " / 7", x + 20, y + 36, 21, "#ffd76a", true);
  const hgt = LW.Tide.height;
  LW.text(ctx, (hgt >= 0 ? "+" : "") + hgt.toFixed(2) + " m", x + 20, y + 86, 46, "#ffffff", true);
  LW.text(ctx, LW.Tide.label(), x + 20, y + 116, 20, hgt > 0.2 ? "#ff9a7a" : "#7ad8f0", true);
  // gauge bar
  ctx.fillStyle = "#12303e"; ctx.fillRect(x + 216, y + 22, 52, 88);
  const frac = (hgt + 1.6) / 3.2;
  ctx.fillStyle = hgt > 0.2 ? "#f06428" : "#3fa0d8";
  ctx.fillRect(x + 216, y + 22 + 88 * (1 - frac), 52, 88 * frac);
  ctx.strokeStyle = "#a8d8c8"; ctx.lineWidth = 2; ctx.strokeRect(x + 216, y + 22, 52, 88);
  LW.text(ctx, "WIND " + Math.round(LW.Weather.windKn) + " kn " + LW.Weather.windDir +
    " · cart x" + LW.Weather.cartFactor().toFixed(2), x + 20, y + 144, 19, "#7ad8f0", true);
};
LW.drawRoutePanel = function (ctx, routes, fromName, toName, cargoKg) {
  const x = 22, y = 140, w = 566;
  LW.panel(ctx, x, y, w, 252);
  LW.text(ctx, "ROUTE CHOICE — " + fromName + " \u2192 " + toName, x + 20, y + 38, 23, "#ffd76a", true);
  routes.forEach((r, i) => {
    const ry = y + 78 + i * 58;
    ctx.fillStyle = i === 0 ? "#f06428" : "#2c5a6e";
    ctx.beginPath(); ctx.roundRect(x + 18, ry - 26, 86, 34, 8); ctx.fill();
    LW.text(ctx, r.tag, x + 61, ry, 21, "#ffffff", true, "center");
    LW.text(ctx, r.dist.toLocaleString("en-US") + " m · floods in " + r.floodsIn +
      " min · cross " + r.crossing + " min", x + 118, ry, 22, "#ffffff", true);
    LW.text(ctx, r.note, x + 118, ry + 26, 19, "#a8d8c8");
    LW.text(ctx, r.verdict, x + w - 18, ry + 26, 19, r.good ? "#8fe388" : "#ff9a7a", true, "right");
  });
  LW.text(ctx, "Fast vs heavy vs safe — the tide prices every road. Cargo " + cargoKg + " kg.",
    x + 20, y + 240, 19, "#fdf6e3");
};
LW.drawDeliveryBar = function (ctx, W, H, c, toName, minutesLeft, modeLabel) {
  const y = H - 92;
  LW.panel(ctx, 22, y, W - 44, 74);
  LW.text(ctx, "DELIVERY", 42, y + 32, 19, "#ffd76a", true);
  LW.text(ctx, c.person + ": " + c.goods + " (" + c.kg + " kg) \u2192 " + toName,
    42, y + 64, 27, "#ffffff", true);
  LW.text(ctx, minutesLeft + " min left", W - 470, y + 64, 30, "#ff9a7a", true);
  LW.text(ctx, "reward " + c.coins + " coins · " + modeLabel + " · keys 1·2·3, M map, E deliver",
    W - 42, y + 32, 19, "#a8d8c8", false, "right");
  LW.text(ctx, "+13 trust", W - 42, y + 64, 24, "#8fe388", true, "right");
};
LW.drawMinimap = function (ctx, world, W, H, fromIdx, toIdx) {
  const w = 292, h = 178, x = W - w - 22, y = H - 92 - h - 12;
  LW.panel(ctx, x, y, w, h, 0.94);
  LW.text(ctx, "MAP · 6,400 m · 24 villages", x + 16, y + 30, 20, "#ffd76a", true);
  const mx = v => x + 18 + v * (w - 36), my = v => y + 44 + v * (h - 60);
  ctx.lineWidth = 1.2; // faint full network; only the chosen route shouts
  for (const c of world.causeways) {
    const A = LW.VILLAGES[c.a], B = LW.VILLAGES[c.b];
    ctx.strokeStyle = LW.Tide.floodsIn(c) < 0 ? "rgba(224,84,62,0.4)" : "rgba(230,207,158,0.32)";
    ctx.beginPath(); ctx.moveTo(mx(A.x), my(A.y)); ctx.lineTo(mx(B.x), my(B.y)); ctx.stroke();
  }
  ctx.fillStyle = "rgba(240,217,160,0.5)"; // 2,640 rooftops as town grain
  for (const r of world.rooftops) ctx.fillRect(mx(r.x), my(r.y), 2.2, 2.2);
  const A = LW.VILLAGES[fromIdx], B = LW.VILLAGES[toIdx];
  ctx.strokeStyle = "#f06428"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(mx(A.x), my(A.y)); ctx.lineTo(mx(B.x), my(B.y)); ctx.stroke();
  for (const v of LW.VILLAGES) {
    ctx.fillStyle = v.trust < 40 ? "#666" : "#8fe388";
    ctx.beginPath(); ctx.arc(mx(v.x), my(v.y), 4.5, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#f06428";
  ctx.beginPath(); ctx.arc(mx((A.x + B.x) / 2), my((A.y + B.y) / 2), 9, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
};
LW.drawBanner = function (ctx, W, str, y) {
  ctx.font = "800 27px system-ui, sans-serif";
  const w = ctx.measureText(str).width + 56;
  LW.panel(ctx, (W - w) / 2, y || 140, w, 52);
  LW.text(ctx, str, W / 2, (y || 140) + 36, 27, "#ffffff", true, "center");
};
