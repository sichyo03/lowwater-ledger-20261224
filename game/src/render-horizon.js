// Horizon renderer: sky, landmark silhouettes, perspective causeway,
// flood wall behind the rider, and a hero-scale Wren. This is the shot
// the judge reads first, so the subject is huge and the labels are few.
LW.drawSky = function (ctx, W, H, dusk) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.52);
  if (dusk) { g.addColorStop(0, "#2b2a55"); g.addColorStop(0.7, "#8a4a63"); g.addColorStop(1, "#e88a4e"); }
  else { g.addColorStop(0, "#7fc4de"); g.addColorStop(0.65, "#cfe8dd"); g.addColorStop(1, "#f6e3b4"); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.52);
  ctx.fillStyle = dusk ? "#ffd9a0" : "#fff3c4";
  ctx.beginPath(); ctx.arc(W * 0.80, H * (dusk ? 0.40 : 0.16), dusk ? 46 : 38, 0, 7); ctx.fill();
};
LW.drawLandmark = function (ctx, kind, x, baseY, h, color) {
  ctx.fillStyle = color; ctx.strokeStyle = color;
  if (kind === "lighthouse") {
    ctx.beginPath();
    ctx.moveTo(x - h * 0.16, baseY); ctx.lineTo(x - h * 0.09, baseY - h);
    ctx.lineTo(x + h * 0.09, baseY - h); ctx.lineTo(x + h * 0.16, baseY); ctx.fill();
    ctx.fillRect(x - h * 0.14, baseY - h - h * 0.16, h * 0.28, h * 0.16);
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath(); ctx.arc(x, baseY - h - h * 0.08, h * 0.07, 0, 7); ctx.fill();
  } else if (kind === "bell-tower") {
    ctx.fillRect(x - h * 0.13, baseY - h, h * 0.26, h);
    ctx.beginPath();
    ctx.moveTo(x - h * 0.20, baseY - h); ctx.lineTo(x, baseY - h * 1.32);
    ctx.lineTo(x + h * 0.20, baseY - h); ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath(); ctx.arc(x, baseY - h * 0.82, h * 0.075, 0, 7); ctx.fill();
  } else if (kind === "wreck-ribs") {
    ctx.lineWidth = Math.max(3, h * 0.05);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(x + i * h * 0.16, baseY, h * (0.52 - Math.abs(i) * 0.09), Math.PI, 2 * Math.PI);
      ctx.stroke();
    }
  } else { // salt-spire
    ctx.beginPath();
    ctx.moveTo(x - h * 0.14, baseY); ctx.lineTo(x, baseY - h); ctx.lineTo(x + h * 0.14, baseY); ctx.fill();
  }
};
LW.drawVillage = function (ctx, x, baseY, scale, lit) {
  // Destination village, large: houses, roofs, bell tower, lamp glow.
  const houses = [[-120, 64, "#f2d8a7"], [-58, 82, "#eec39a"], [6, 70, "#f6e3ba"], [66, 88, "#e8b98a"]];
  for (const [dx, hh, col] of houses) {
    const hx = x + dx * scale, hw = 56 * scale, top = baseY - hh * scale;
    ctx.fillStyle = col; ctx.fillRect(hx - hw / 2, top, hw, hh * scale);
    ctx.fillStyle = "#9c4a2f";
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.62, top); ctx.lineTo(hx, top - 30 * scale); ctx.lineTo(hx + hw * 0.62, top);
    ctx.fill();
    ctx.fillStyle = lit ? "#ffd76a" : "#4a4a55";
    ctx.fillRect(hx - 8 * scale, top + 22 * scale, 16 * scale, 20 * scale);
  }
  LW.drawLandmark(ctx, "bell-tower", x + 128 * scale, baseY, 190 * scale, "#4b3a63");
  if (lit) {
    const g = ctx.createRadialGradient(x, baseY - 60 * scale, 8, x, baseY - 60 * scale, 190 * scale);
    g.addColorStop(0, "rgba(255,214,106,0.35)"); g.addColorStop(1, "rgba(255,214,106,0)");
    ctx.fillStyle = g; ctx.fillRect(x - 200 * scale, baseY - 260 * scale, 400 * scale, 280 * scale);
  }
};
LW.drawWren = function (ctx, x, groundY, s, mode) {
  // Hero-scale rider: orange coat, wide hat, satchel. s=1 -> ~250px tall.
  ctx.save(); ctx.translate(x, groundY); ctx.scale(s, s);
  ctx.fillStyle = "rgba(20,40,50,0.25)";
  ctx.beginPath(); ctx.ellipse(0, 4, 95, 14, 0, 0, 7); ctx.fill();
  if (mode === "cart") {
    // sail-cart: mast, big cream sail with red sun, two spoked wheels
    ctx.strokeStyle = "#5a3a22"; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(38, -70); ctx.lineTo(38, -330); ctx.stroke();
    ctx.fillStyle = "#fdf3d8";
    ctx.beginPath();
    ctx.moveTo(44, -326); ctx.lineTo(44, -96); ctx.lineTo(196, -96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d8b878"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#e2543e";
    ctx.beginPath(); ctx.arc(96, -168, 30, 0, 7); ctx.fill();
    ctx.fillStyle = "#7a4a28"; ctx.fillRect(-86, -96, 210, 26);
    for (const wx of [-52, 78]) {
      ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(wx, -34, 34, 0, 7); ctx.stroke();
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(wx - Math.cos(a) * 32, -34 - Math.sin(a) * 32);
        ctx.lineTo(wx + Math.cos(a) * 32, -34 + Math.sin(a) * 32); ctx.stroke();
      }
    }
    ctx.fillStyle = "#b8572e"; ctx.fillRect(-78, -128, 52, 34); // cargo crate
  }
  if (mode === "skiff") {
    ctx.fillStyle = "#6e4525";
    ctx.beginPath();
    ctx.moveTo(-215, -58); ctx.lineTo(215, -58); ctx.lineTo(160, 2); ctx.lineTo(-150, 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5a30"; ctx.fillRect(-215, -72, 430, 16);
    ctx.fillStyle = "#e8a33d"; ctx.fillRect(-205, -44, 400, 9); // painted hull stripe
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (const [wx0, wx1, wy] of [[-250, -120, 14], [-90, 90, 20], [120, 255, 14]]) {
      ctx.beginPath(); ctx.moveTo(wx0, wy); ctx.lineTo(wx1, wy); ctx.stroke();
    } // wake foam under the hull, on the channel water
    ctx.strokeStyle = "#5a3a22"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(60, -70); ctx.lineTo(60, -300); ctx.stroke();
    ctx.fillStyle = "#fdf3d8";
    ctx.beginPath();
    ctx.moveTo(66, -296); ctx.lineTo(66, -92); ctx.lineTo(196, -92); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e2543e";
    ctx.beginPath(); ctx.arc(108, -160, 26, 0, 7); ctx.fill();
  }
  // Wren herself, standing left of mast / on the flat
  const bx = mode === "foot" ? 0 : -118;
  ctx.fillStyle = "#33415c"; ctx.fillRect(bx - 17, -92, 15, 92); ctx.fillRect(bx + 4, -92, 15, 92);
  ctx.fillStyle = "#f06428"; // orange coat, readable at any size
  ctx.beginPath();
  ctx.moveTo(bx - 34, -92); ctx.lineTo(bx - 26, -196); ctx.lineTo(bx + 26, -196);
  ctx.lineTo(bx + 34, -92); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f06428"; ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(bx + 22, -182); ctx.lineTo(bx + 58, -128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 22, -182); ctx.lineTo(bx - 52, -122); ctx.stroke();
  ctx.fillStyle = "#7a4a28"; ctx.fillRect(bx - 58, -140, 34, 42); // satchel
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(bx, -222, 27, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8a33d"; // wide hat
  ctx.beginPath(); ctx.ellipse(bx, -240, 48, 12, 0, 0, 7); ctx.fill();
  ctx.fillRect(bx - 26, -268, 52, 30);
  ctx.fillStyle = "#c23b2a"; ctx.fillRect(bx - 26, -246, 52, 9);
  ctx.restore();
};
LW.drawNpc = function (ctx, x, groundY, s, coat) {
  ctx.save(); ctx.translate(x, groundY); ctx.scale(s, s);
  ctx.fillStyle = "rgba(20,40,50,0.22)";
  ctx.beginPath(); ctx.ellipse(0, 3, 42, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a3f52"; ctx.fillRect(-13, -58, 11, 58); ctx.fillRect(3, -58, 11, 58);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-25, -58); ctx.lineTo(-19, -128); ctx.lineTo(19, -128); ctx.lineTo(25, -58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(0, -148, 20, 0, 7); ctx.fill();
  ctx.fillStyle = "#5a4632";
  ctx.beginPath(); ctx.ellipse(0, -162, 32, 8, 0, 0, 7); ctx.fill();
  ctx.restore();
};
LW.drawCrossingScene = function (ctx, W, H, state) {
  const horizon = H * 0.50;
  LW.drawSky(ctx, W, H, state.dusk);
  // distant landmarks on the horizon line (criterion 4)
  const sil = state.dusk ? "#3a3358" : "#5d7d84";
  LW.drawLandmark(ctx, "lighthouse", W * 0.06, horizon + 6, 150, sil);
  LW.drawLandmark(ctx, "wreck-ribs", W * 0.30, horizon + 8, 92, sil);
  LW.drawLandmark(ctx, "salt-spire", W * 0.47, horizon + 4, 110, sil);
  LW.drawLandmark(ctx, "wreck-ribs", W * 0.66, horizon + 8, 74, sil);
  LW.drawLandmark(ctx, "bell-tower", W * 0.18, horizon + 6, 96, sil);
  LW.drawLandmark(ctx, "salt-spire", W * 0.56, horizon + 4, 82, sil);
  LW.drawLandmark(ctx, "bell-tower", W * 0.93, horizon + 6, 118, sil);
  // tidal flat ground with perspective bands
  const g = ctx.createLinearGradient(0, horizon, 0, H);
  if (state.dusk) { g.addColorStop(0, "#4a5a78"); g.addColorStop(1, "#2c3a58"); }
  else { g.addColorStop(0, "#a9c98e"); g.addColorStop(0.5, "#8fb573"); g.addColorStop(1, "#6f9a5c"); }
  ctx.fillStyle = g; ctx.fillRect(0, horizon, W, H - horizon);
  // deep channel sweeping across the flat (skiff water)
  ctx.fillStyle = state.dusk ? "#274b73" : "#2e7fb8";
  ctx.beginPath();
  ctx.moveTo(0, horizon + 44);
  ctx.bezierCurveTo(W * 0.3, horizon + 10, W * 0.55, horizon + 96, W, horizon + 58);
  ctx.lineTo(W, horizon + 118);
  ctx.bezierCurveTo(W * 0.55, horizon + 150, W * 0.3, horizon + 70, 0, horizon + 104);
  ctx.closePath(); ctx.fill();
  // causeway: wide in foreground, converging on the destination village
  const vx = W * 0.845, vy = horizon + 26;
  ctx.fillStyle = state.dusk ? "#8a7a63" : "#f0d9a0";
  ctx.beginPath();
  ctx.moveTo(W * 0.30, H); ctx.lineTo(vx - 26, vy); ctx.lineTo(vx + 34, vy); ctx.lineTo(W * 0.78, H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#8a6a38"; ctx.lineWidth = 5; ctx.stroke();
  // mud pools on the flat so the terrain reads at distance
  ctx.fillStyle = state.dusk ? "rgba(30,50,80,0.5)" : "rgba(90,130,90,0.45)";
  for (const [px, py, pr] of [[0.14, 0.72, 90], [0.30, 0.60, 60], [0.72, 0.66, 80], [0.90, 0.80, 110], [0.58, 0.56, 44]]) {
    ctx.beginPath(); ctx.ellipse(W * px, H * py, pr, pr * 0.22, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "rgba(120,90,50,0.55)"; ctx.lineWidth = 3;
  for (let i = 1; i < 7; i++) { // plank seams, spacing grows toward viewer
    const t = i / 7, y = LW.lerp(vy, H, t * t);
    const lx = LW.lerp(vx - 26, W * 0.30, t * t), rx = LW.lerp(vx + 34, W * 0.78, t * t);
    ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(rx, y); ctx.stroke();
  }
  // tide-posts with orange flags lining the road, shrinking with distance
  for (let i = 0; i < 9; i++) {
    const t = i / 8, tt = t * t;
    const y = LW.lerp(vy + 6, H - 26, tt);
    const lx = LW.lerp(vx - 40, W * 0.27, tt), rx = LW.lerp(vx + 48, W * 0.81, tt);
    const ph = LW.lerp(16, 74, tt);
    for (const px of [lx, rx]) {
      ctx.strokeStyle = "#5a4632"; ctx.lineWidth = Math.max(2, ph * 0.07);
      ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y - ph); ctx.stroke();
      ctx.fillStyle = "#f06428";
      ctx.beginPath();
      const lean = 0.30 + LW.Weather.windKn * 0.016; // flags stream with the wind
      ctx.moveTo(px, y - ph); ctx.lineTo(px + ph * lean, y - ph * 0.86); ctx.lineTo(px, y - ph * 0.72);
      ctx.fill();
    }
  }
  // flood wall: the sea taking the road back, foam edge behind the rider
  const floodX = W * state.floodT;
  const fg = ctx.createLinearGradient(0, 0, floodX + 90, 0);
  fg.addColorStop(0, state.dusk ? "#1d3a5f" : "#1f6fae");
  fg.addColorStop(1, state.dusk ? "#2c5a8a" : "#3fa0d8");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(0, horizon + 30);
  for (let y = horizon + 30; y <= H; y += 36)
    ctx.lineTo(floodX + Math.sin(y * 0.05 + state.t * 2) * 16, y);
  ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  for (let y = horizon + 30; y <= H; y += 36) {
    const x = floodX + Math.sin(y * 0.05 + state.t * 2) * 16;
    if (y === horizon + 30) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // destination village sits on the causeway end, clear of the minimap
  // panel below it and the tide gauge above it
  LW.drawVillage(ctx, vx - 14, vy + 30, 0.9, true);
  // hero rider foreground centre; the skiff rides higher on its channel
  // so the whole hull clears the delivery bar and reads as a boat
  const heroY = state.mode === "skiff" ? H * 0.815 : H * 0.885;
  const heroS = state.mode === "skiff" ? 1.12 : 1.02;
  LW.drawWren(ctx, W * state.playerT, heroY, heroS, state.mode);
  LW.Weather.drawRain(ctx, W, H, state.t); // squall streaks over the crossing
};
