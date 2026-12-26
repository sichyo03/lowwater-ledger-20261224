// Painterly canvas rendering: layered sky, hazed landmarks, wet-sand sheen,
// foam-edged flood water, organic villages and a large, detailed Wren.
// Everything is drawn with gradients, speckles and seeded jitter — no assets.
import { mulberry } from "./world-generation.js";

export const INK = "#2b1d16", CREAM = "#fff3d6", TEAL = "#0e4d4a";
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function speckle(ctx, seed, x, y, w, h, n, colors, size = 2.2, alpha = 0.5) {
  const rand = mulberry(seed);
  ctx.save(); ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    const s = 0.6 + rand() * size;
    ctx.beginPath();
    ctx.ellipse(x + rand() * w, y + rand() * h, s, s * 0.55, rand() * 3, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSky(ctx, W, H, horizon, dusk = 0) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, horizon, dusk > 0.5
    ? [[0, "#2c2a55"], [0.45, "#7a4a6b"], [0.78, "#e2703a"], [1, "#ffb35c"]]
    : [[0, "#7fc4c9"], [0.4, "#cfe3c8"], [0.75, "#f7d98b"], [1, "#ffbe78"]]);
  ctx.fillRect(0, 0, W, horizon + 2);
  const sunX = W * (dusk > 0.5 ? 0.72 : 0.78), sunY = horizon - H * (dusk > 0.5 ? 0.10 : 0.30);
  glow(ctx, sunX, sunY, 340, dusk > 0.5 ? "#ff9a3c" : "#fff2b0", 0.85);
  ctx.fillStyle = dusk > 0.5 ? "#ffd9a0" : "#fff8dc";
  ctx.beginPath(); ctx.arc(sunX, sunY, dusk > 0.5 ? 34 : 30, 0, 7); ctx.fill();
  // clouds: stacked soft ellipses, warm-lit undersides
  const rand = mulberry(777);
  for (let i = 0; i < 14; i++) {
    const cx = rand() * W, cy = 24 + rand() * horizon * 0.55, s = 40 + rand() * 110;
    ctx.save(); ctx.globalAlpha = 0.32 + rand() * 0.26;
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = k % 2 ? (dusk > 0.5 ? "#8a5570" : "#ffffff") : (dusk > 0.5 ? "#c97a6b" : "#ffe9c4");
      ctx.beginPath();
      ctx.ellipse(cx + (k - 2.5) * s * 0.32, cy + Math.sin(k * 2.1) * s * 0.10, s * (0.34 + rand() * 0.2), s * 0.16, 0, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  }
  // birds
  ctx.strokeStyle = dusk > 0.5 ? "rgba(30,20,40,.8)" : "rgba(43,60,66,.75)";
  ctx.lineWidth = 2.2; ctx.lineCap = "round";
  const br = mulberry(4242);
  for (let i = 0; i < 16; i++) {
    const bx = br() * W, by = 40 + br() * horizon * 0.5, s = 6 + br() * 9, f = Math.sin(i * 1.7) * 3;
    ctx.beginPath();
    ctx.moveTo(bx - s, by + f); ctx.quadraticCurveTo(bx - s * 0.4, by - s * 0.55, bx, by);
    ctx.quadraticCurveTo(bx + s * 0.4, by - s * 0.55, bx + s, by + f); ctx.stroke();
  }
}

export function drawDistant(ctx, W, horizon, dusk = 0, seed = 99) {
  const rand = mulberry(seed);
  const haze = dusk > 0.5 ? "rgba(70,48,84,.55)" : "rgba(90,130,130,.45)";
  // far headland ridge
  ctx.fillStyle = haze; ctx.beginPath(); ctx.moveTo(0, horizon);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, horizon - 14 - Math.abs(Math.sin(x * 0.004 + seed)) * 46 - rand() * 10);
  ctx.lineTo(W, horizon); ctx.closePath(); ctx.fill();
  // wreck ribs
  ctx.strokeStyle = dusk > 0.5 ? "rgba(40,26,44,.85)" : "rgba(74,64,54,.8)";
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(W * 0.13 + i * 17, horizon + 6, 34 - Math.abs(i - 2.5) * 5, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  // salt spires
  for (const fx of [0.30, 0.34, 0.90]) {
    const x = W * fx, h = 52 + rand() * 60;
    ctx.fillStyle = dusk > 0.5 ? "rgba(96,70,96,.8)" : "rgba(214,196,168,.9)";
    ctx.beginPath(); ctx.moveTo(x - 13, horizon + 2); ctx.lineTo(x, horizon - h); ctx.lineTo(x + 13, horizon + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.moveTo(x, horizon - h); ctx.lineTo(x + 13, horizon + 2); ctx.lineTo(x + 2, horizon + 2); ctx.closePath(); ctx.fill();
  }
}
export function drawLighthouse(ctx, x, baseY, s, dusk = 0) {
  // light beam first, under the tower
  ctx.save(); ctx.globalAlpha = dusk > 0.5 ? 0.34 : 0.16;
  const bg = ctx.createLinearGradient(x, baseY - 150 * s, x + 420 * s, baseY - 60 * s);
  bg.addColorStop(0, "#ffe9a8"); bg.addColorStop(1, "rgba(255,233,168,0)");
  ctx.fillStyle = bg; ctx.beginPath();
  ctx.moveTo(x, baseY - 152 * s); ctx.lineTo(x + 430 * s, baseY - 120 * s);
  ctx.lineTo(x + 430 * s, baseY - 6 * s); ctx.closePath(); ctx.fill(); ctx.restore();
  // rocky islet
  ctx.fillStyle = "#5d5248"; ctx.beginPath();
  ctx.ellipse(x, baseY + 4 * s, 52 * s, 13 * s, 0, 0, 7); ctx.fill();
  speckle(ctx, 31, x - 48 * s, baseY - 6 * s, 96 * s, 16 * s, 40, ["#7a6a58", "#463c33", "#9a8a72"], 3 * s, 0.8);
  // tapered striped tower with shading
  for (let i = 0; i < 5; i++) {
    const y0 = baseY - i * 27 * s, w0 = (30 - i * 3.4) * s, w1 = (30 - (i + 1) * 3.4) * s;
    ctx.fillStyle = i % 2 ? "#c8432b" : "#f3e6cf";
    ctx.beginPath();
    ctx.moveTo(x - w0 / 2, y0); ctx.lineTo(x + w0 / 2, y0);
    ctx.lineTo(x + w1 / 2, y0 - 27 * s); ctx.lineTo(x - w1 / 2, y0 - 27 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(90,40,20,.28)";
    ctx.fillRect(x + w1 * 0.12, y0 - 27 * s, w1 * 0.38, 27 * s);
  }
  // gallery + lamp room
  ctx.fillStyle = "#33302e"; ctx.fillRect(x - 17 * s, baseY - 142 * s, 34 * s, 7 * s);
  glow(ctx, x, baseY - 152 * s, 46 * s, "#ffdf8a", 0.9);
  ctx.fillStyle = "#ffe9a8"; ctx.fillRect(x - 9 * s, baseY - 160 * s, 18 * s, 17 * s);
  ctx.strokeStyle = "#33302e"; ctx.lineWidth = 2.4 * s; ctx.strokeRect(x - 9 * s, baseY - 160 * s, 18 * s, 17 * s);
  ctx.fillStyle = "#8c2f1d"; ctx.beginPath();
  ctx.moveTo(x - 14 * s, baseY - 160 * s); ctx.lineTo(x, baseY - 178 * s); ctx.lineTo(x + 14 * s, baseY - 160 * s);
  ctx.closePath(); ctx.fill();
  // keeper's cottage
  ctx.fillStyle = "#e8dcc2"; ctx.fillRect(x + 22 * s, baseY - 26 * s, 34 * s, 26 * s);
  ctx.fillStyle = "#7a4a32"; ctx.beginPath();
  ctx.moveTo(x + 18 * s, baseY - 26 * s); ctx.lineTo(x + 39 * s, baseY - 42 * s); ctx.lineTo(x + 60 * s, baseY - 26 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd977"; ctx.fillRect(x + 33 * s, baseY - 18 * s, 8 * s, 9 * s);
}

export function drawFlat(ctx, W, H, horizon, dusk = 0, floodX = -9999, time = 0) {
  // wet sand with sheen bands
  ctx.fillStyle = grad(ctx, 0, horizon, 0, H, dusk > 0.5
    ? [[0, "#8a5a52"], [0.35, "#6e4a4e"], [1, "#3e3348"]]
    : [[0, "#e8c890"], [0.3, "#dcb57e"], [0.7, "#c49a68"], [1, "#a87c52"]]);
  ctx.fillRect(0, horizon, W, H - horizon);
  const rand = mulberry(2024);
  // mirror-sheen streaks reflecting the sky
  for (let i = 0; i < 46; i++) {
    const y = horizon + 8 + Math.pow(rand(), 1.6) * (H - horizon - 16);
    const w = 60 + rand() * 340, x = rand() * (W - w);
    ctx.save(); ctx.globalAlpha = 0.10 + rand() * 0.20;
    ctx.fillStyle = dusk > 0.5 ? "#ffb35c" : "#fff3cf";
    ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, 2.5 + rand() * 5, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  // puddles with sky reflection + ripple rings
  for (let i = 0; i < 26; i++) {
    const y = horizon + 16 + Math.pow(rand(), 1.4) * (H - horizon - 30);
    const w = 46 + rand() * 190, x = rand() * (W - w), h = w * 0.13;
    const pg = ctx.createLinearGradient(x, y - h, x, y + h);
    pg.addColorStop(0, dusk > 0.5 ? "#e2703a" : "#bfe0da");
    pg.addColorStop(1, dusk > 0.5 ? "#4a3a5e" : "#5e8f8a");
    ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, h, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.5; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.3;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(x + w * (0.3 + rand() * 0.4), y, 6 + k * 9 + Math.sin(time * 2 + i) * 2, 2 + k * 2.4, 0, 0, 7);
      ctx.stroke();
    }
    ctx.restore();
  }
  // causeway: raised pale ribbon curving to the horizon, tide-posts along it
  ctx.save();
  ctx.strokeStyle = dusk > 0.5 ? "#a87a5e" : "#f0d9a8"; ctx.lineCap = "round";
  ctx.lineWidth = 92; ctx.beginPath();
  ctx.moveTo(W * 0.30, H + 40); ctx.quadraticCurveTo(W * 0.52, H * 0.72, W * 0.68, horizon + 6);
  ctx.stroke();
  ctx.strokeStyle = dusk > 0.5 ? "#8a5f4a" : "#e2c48c"; ctx.lineWidth = 74;
  ctx.beginPath(); ctx.moveTo(W * 0.30, H + 40);
  ctx.quadraticCurveTo(W * 0.52, H * 0.72, W * 0.68, horizon + 6); ctx.stroke();
  // wheel ruts + edge stones so the road reads as built, not painted
  ctx.strokeStyle = dusk > 0.5 ? "rgba(70,44,40,.55)" : "rgba(150,110,66,.55)";
  ctx.lineWidth = 5;
  for (const off of [-24, 24]) {
    ctx.beginPath();
    ctx.moveTo(W * 0.30 + off, H + 40);
    ctx.quadraticCurveTo(W * 0.52 + off * 0.7, H * 0.72, W * 0.68 + off * 0.3, horizon + 6);
    ctx.stroke();
  }
  const er = mulberry(9090);
  for (let i = 0; i < 60; i++) {
    const t = er();
    const qx = (1-t)*(1-t)*W*0.30 + 2*(1-t)*t*W*0.52 + t*t*W*0.68;
    const qy = (1-t)*(1-t)*(H+40) + 2*(1-t)*t*H*0.72 + t*t*(horizon+6);
    ctx.fillStyle = er() > 0.5 ? "rgba(120,88,54,.7)" : "rgba(255,240,205,.8)";
    ctx.beginPath(); ctx.ellipse(qx + (er()-0.5)*84, qy, 2+er()*4.5, 1.4+er()*2.4, er()*3, 0, 7); ctx.fill();
  }
  ctx.restore();
  speckle(ctx, 555, 0, horizon, W, H - horizon, 900,
    dusk > 0.5 ? ["#5e4250", "#c98a5e", "#33283e"] : ["#b98d5c", "#f4e2b4", "#8a6844", "#ffffff"], 2.4, 0.5);
  // shells, rocks, grass tufts in the foreground
  const fr = mulberry(808);
  for (let i = 0; i < 90; i++) {
    const x = fr() * W, y = horizon + 30 + Math.pow(fr(), 1.3) * (H - horizon - 40), s = 2 + (y - horizon) / (H - horizon) * 7;
    if (i % 3 === 0) { // grass tuft
      ctx.strokeStyle = dusk > 0.5 ? "#4a5a44" : "#6d8a4e"; ctx.lineWidth = 1.8;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + k * s * 0.5, y - s * 1.4, x + k * s * 0.9, y - s * (1.8 + fr()));
        ctx.stroke();
      }
    } else if (i % 3 === 1) { // shell fan
      ctx.fillStyle = ["#f6e3c8", "#e8b4a0", "#ffffff"][i % 3];
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.arc(x, y, s, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(140,90,60,.6)"; ctx.lineWidth = 1;
      for (let k = 0; k <= 4; k++) {
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(Math.PI + k * Math.PI / 4) * s, y + Math.sin(Math.PI + k * Math.PI / 4) * s);
        ctx.stroke();
      }
    } else { // rock
      ctx.fillStyle = dusk > 0.5 ? "#54455a" : "#8a7a66";
      ctx.beginPath(); ctx.ellipse(x, y, s * 1.2, s * 0.65, fr() * 0.6 - 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.28)";
      ctx.beginPath(); ctx.ellipse(x - s * 0.3, y - s * 0.25, s * 0.55, s * 0.28, -0.3, 0, 7); ctx.fill();
    }
  }
  if (floodX > -9000) drawFlood(ctx, W, H, horizon, floodX, dusk, time);
}

export function drawFlood(ctx, W, H, horizon, edgeX, dusk = 0, time = 0) {
  // advancing flood water from the left, foam scallops on its leading edge
  const wg = ctx.createLinearGradient(0, horizon, 0, H);
  wg.addColorStop(0, dusk > 0.5 ? "#7a4a6b" : "#7fc0bc");
  wg.addColorStop(0.4, dusk > 0.5 ? "#3e4a72" : "#2e7f86");
  wg.addColorStop(1, dusk > 0.5 ? "#232038" : "#14555e");
  ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(0, horizon);
  for (let y = horizon; y <= H; y += 18) {
    const t = (y - horizon) / (H - horizon);
    ctx.lineTo(edgeX + t * 190 + Math.sin(y * 0.045 + time * 2.2) * 13, y);
  }
  ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  // sparkle + wavelets
  const rand = mulberry(606);
  ctx.save();
  for (let i = 0; i < 130; i++) {
    const y = horizon + rand() * (H - horizon), t = (y - horizon) / (H - horizon);
    const x = rand() * (edgeX + t * 190);
    if (x < 0) continue;
    ctx.globalAlpha = 0.25 + rand() * 0.55;
    ctx.strokeStyle = rand() > 0.6 ? "#ffe9b8" : "#dff6f2"; ctx.lineWidth = 1.6;
    const w = 8 + rand() * 30;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 2.5, x + w, y); ctx.stroke();
  }
  ctx.restore();
  // foam edge: overlapping white scallops + spray dots
  for (let y = horizon + 4; y <= H; y += 15) {
    const t = (y - horizon) / (H - horizon);
    const x = edgeX + t * 190 + Math.sin(y * 0.045 + time * 2.2) * 13;
    const r = 7 + t * 17;
    ctx.fillStyle = "rgba(255,252,240,.92)";
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(220,245,240,.75)";
    ctx.beginPath(); ctx.arc(x - r * 0.7, y + 4, r * 0.45, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.55, y + 6, r * 0.38, 0, 7); ctx.fill();
  }
  const sr = mulberry(707);
  ctx.fillStyle = "rgba(255,255,255,.85)";
  for (let i = 0; i < 70; i++) {
    const y = horizon + sr() * (H - horizon), t = (y - horizon) / (H - horizon);
    const x = edgeX + t * 190 + (sr() - 0.3) * 46;
    ctx.beginPath(); ctx.arc(x, y, 1 + sr() * 2.6, 0, 7); ctx.fill();
  }
}

const ROOFS = ["#b5502e", "#8c4a3a", "#5e7a72", "#c97a3a", "#7a3b4e", "#4e6e8a"];
const WALLS = ["#f3e2c2", "#e8d3ae", "#f7ecd4", "#dcc39a", "#efe0c8"];
export function drawHouse(ctx, x, y, w, h, seed, dusk = 0) {
  const rand = mulberry(seed);
  const wall = WALLS[Math.floor(rand() * WALLS.length)];
  const roof = ROOFS[Math.floor(rand() * ROOFS.length)];
  ctx.fillStyle = "rgba(60,35,20,.30)";
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 3, w * 0.62, h * 0.10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y - h, x + w, y, [[0, wall], [1, "#c9a878"]]);
  ctx.fillRect(x, y - h, w, h);
  speckle(ctx, seed + 5, x, y - h, w, h, 26, ["#b98d5c", "#ffffff"], 1.8, 0.35);
  // timber beams
  ctx.strokeStyle = "rgba(90,58,36,.65)"; ctx.lineWidth = Math.max(1.4, w * 0.03);
  ctx.strokeRect(x + 1, y - h + 1, w - 2, h - 2);
  ctx.beginPath(); ctx.moveTo(x, y - h * 0.5); ctx.lineTo(x + w, y - h * 0.5); ctx.stroke();
  // roof with shingle rows + ridge
  const rh = h * (0.52 + rand() * 0.25), over = w * 0.14;
  ctx.fillStyle = grad(ctx, x, y - h - rh, x, y - h, [[0, roof], [1, "#5e3226"]]);
  ctx.beginPath();
  ctx.moveTo(x - over, y - h); ctx.lineTo(x + w / 2, y - h - rh); ctx.lineTo(x + w + over, y - h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(40,20,14,.35)"; ctx.lineWidth = 1.2;
  for (let k = 1; k <= 3; k++) {
    const t = k / 4;
    ctx.beginPath();
    ctx.moveTo(x - over + (w / 2 + over) * t, y - h - rh * t + rh * 0.02);
    ctx.lineTo(x + w + over - (w / 2 + over) * t, y - h - rh * t + rh * 0.02);
    ctx.stroke();
  }
  // chimney + smoke curls
  const chx = x + w * (0.2 + rand() * 0.55);
  ctx.fillStyle = "#8a6a58"; ctx.fillRect(chx, y - h - rh * 0.92, w * 0.13, rh * 0.62);
  ctx.save(); ctx.globalAlpha = 0.34; ctx.fillStyle = dusk > 0.5 ? "#cbb8cc" : "#ffffff";
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.arc(chx + w * 0.06 + k * w * 0.10, y - h - rh * 0.98 - k * h * 0.17, w * (0.07 + k * 0.035), 0, 7);
    ctx.fill();
  }
  ctx.restore();
  // door + lit windows with cross frames
  ctx.fillStyle = "#5e3d28"; rr(ctx, x + w * 0.40, y - h * 0.52, w * 0.20, h * 0.52, w * 0.08); ctx.fill();
  ctx.fillStyle = "#ffd977"; ctx.beginPath(); ctx.arc(x + w * 0.55, y - h * 0.27, Math.max(1.6, w * 0.025), 0, 7); ctx.fill();
  for (const fx of [0.13, 0.68]) {
    const wx = x + w * fx, wy = y - h * 0.78, ww = w * 0.19, wh = h * 0.30;
    glow(ctx, wx + ww / 2, wy + wh / 2, ww * 1.5, "#ffca6a", dusk > 0.5 ? 0.75 : 0.4);
    ctx.fillStyle = "#ffdf8a"; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = "#5e3d28"; ctx.lineWidth = Math.max(1.4, w * 0.028);
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  }
}
export function drawBellTower(ctx, x, y, s, dusk = 0) {
  ctx.fillStyle = grad(ctx, x - 26 * s, y - 190 * s, x + 26 * s, y, [[0, "#e8d8b8"], [1, "#b08c60"]]);
  ctx.beginPath();
  ctx.moveTo(x - 27 * s, y); ctx.lineTo(x - 19 * s, y - 168 * s);
  ctx.lineTo(x + 19 * s, y - 168 * s); ctx.lineTo(x + 27 * s, y); ctx.closePath(); ctx.fill();
  speckle(ctx, 909, x - 24 * s, y - 165 * s, 48 * s, 160 * s, 60, ["#9a7a54", "#f4e6c4"], 2.4 * s, 0.5);
  ctx.strokeStyle = "rgba(90,58,36,.5)"; ctx.lineWidth = 2 * s;
  for (let k = 1; k <= 4; k++) {
    ctx.beginPath(); ctx.moveTo(x - (27 - k * 1.6) * s, y - k * 34 * s);
    ctx.lineTo(x + (27 - k * 1.6) * s, y - k * 34 * s); ctx.stroke();
  }
  // arched belfry with bell
  ctx.fillStyle = "#3a2c22"; rr(ctx, x - 13 * s, y - 162 * s, 26 * s, 38 * s, 12 * s); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y - 158 * s, x, y - 128 * s, [[0, "#ffe9a8"], [1, "#c98a2e"]]);
  ctx.beginPath();
  ctx.moveTo(x - 8 * s, y - 130 * s); ctx.quadraticCurveTo(x - 9 * s, y - 152 * s, x, y - 156 * s);
  ctx.quadraticCurveTo(x + 9 * s, y - 152 * s, x + 8 * s, y - 130 * s);
  ctx.lineTo(x + 11 * s, y - 124 * s); ctx.lineTo(x - 11 * s, y - 124 * s); ctx.closePath(); ctx.fill();
  glow(ctx, x, y - 140 * s, 40 * s, "#ffca6a", dusk > 0.5 ? 0.55 : 0.25);
  // spire + weathervane
  ctx.fillStyle = "#4e6e72"; ctx.beginPath();
  ctx.moveTo(x - 24 * s, y - 168 * s); ctx.lineTo(x, y - 228 * s); ctx.lineTo(x + 24 * s, y - 168 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2b1d16"; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x, y - 228 * s); ctx.lineTo(x, y - 248 * s); ctx.stroke();
  ctx.fillStyle = "#c8432b"; ctx.beginPath();
  ctx.moveTo(x, y - 248 * s); ctx.lineTo(x + 20 * s, y - 242 * s); ctx.lineTo(x, y - 236 * s);
  ctx.closePath(); ctx.fill();
  // clock face
  ctx.fillStyle = "#fff6de"; ctx.beginPath(); ctx.arc(x, y - 104 * s, 13 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5e3d28"; ctx.lineWidth = 2.4 * s; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 104 * s); ctx.lineTo(x + 7 * s, y - 110 * s);
  ctx.moveTo(x, y - 104 * s); ctx.lineTo(x - 3 * s, y - 114 * s); ctx.stroke();
}
export function drawLamp(ctx, x, y, s, lit = true) {
  ctx.strokeStyle = "#3a2c22"; ctx.lineWidth = 3.4 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 62 * s);
  ctx.quadraticCurveTo(x, y - 72 * s, x + 13 * s, y - 70 * s); ctx.stroke();
  if (lit) glow(ctx, x + 15 * s, y - 58 * s, 42 * s, "#ffca6a", 0.9);
  ctx.fillStyle = "#2e2620"; rr(ctx, x + 7 * s, y - 70 * s, 16 * s, 22 * s, 3 * s); ctx.fill();
  ctx.fillStyle = lit ? "#ffe9a8" : "#4a4238";
  rr(ctx, x + 10 * s, y - 67 * s, 10 * s, 16 * s, 2 * s); ctx.fill();
}
export function drawVillage(ctx, cx, baseY, s, seed, dusk = 0, houses = 11) {
  const rand = mulberry(seed);
  // mound the village stands on, above the flood
  ctx.fillStyle = grad(ctx, cx, baseY - 30 * s, cx, baseY + 26 * s,
    [[0, dusk > 0.5 ? "#6e5258" : "#b5a06a"], [1, dusk > 0.5 ? "#46384a" : "#8a7a4e"]]);
  ctx.beginPath(); ctx.ellipse(cx, baseY + 8 * s, 300 * s, 44 * s, 0, 0, 7); ctx.fill();
  speckle(ctx, seed + 3, cx - 290 * s, baseY - 26 * s, 580 * s, 60 * s, 160,
    ["#6d8a4e", "#d9c48c", "#7a6844"], 2.6 * s, 0.55);
  const spots = [];
  for (let i = 0; i < houses; i++) {
    const t = houses === 1 ? 0.5 : i / (houses - 1);
    spots.push({
      x: cx + (t - 0.5) * 520 * s + (rand() - 0.5) * 46 * s,
      y: baseY - Math.sin(t * Math.PI) * 34 * s + (rand() - 0.5) * 20 * s,
      w: (52 + rand() * 44) * s, h: (44 + rand() * 40) * s, seed: seed + i * 131,
    });
  }
  spots.sort((a, b) => a.y - b.y);
  for (const p of spots) drawHouse(ctx, p.x - p.w / 2, p.y, p.w, p.h, p.seed, dusk);
  drawBellTower(ctx, cx + 8 * s, baseY - 26 * s, 0.92 * s, dusk);
  for (const fx of [-0.42, -0.18, 0.20, 0.44]) drawLamp(ctx, cx + fx * 560 * s, baseY + 14 * s, s, true);
  // fence line
  ctx.strokeStyle = "rgba(90,58,36,.8)"; ctx.lineWidth = 2.6 * s;
  for (let i = 0; i < 22; i++) {
    const x = cx - 280 * s + i * 27 * s, y = baseY + 30 * s + Math.sin(i * 1.3) * 4 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 17 * s); ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - 285 * s, baseY + 18 * s);
  for (let i = 0; i <= 22; i++) ctx.lineTo(cx - 285 * s + i * 27 * s, baseY + 18 * s + Math.sin(i * 1.3) * 4 * s);
  ctx.stroke();
}

const COATS = ["#2e6e6a", "#7a3b4e", "#c97a3a", "#4e6e8a", "#6d8a4e", "#8c4a3a", "#5e4a7a", "#b5502e"];
export function drawVillager(ctx, x, y, s, seed, facing = 1, wave = false) {
  const rand = mulberry(seed);
  const coat = COATS[Math.floor(rand() * COATS.length)];
  const skin = ["#f2c49b", "#d99e73", "#b97a52", "#8a5a3c"][Math.floor(rand() * 4)];
  ctx.fillStyle = "rgba(50,30,18,.32)";
  ctx.beginPath(); ctx.ellipse(x, y + 2 * s, 15 * s, 4 * s, 0, 0, 7); ctx.fill();
  // legs mid-stride
  ctx.strokeStyle = "#4a3828"; ctx.lineWidth = 6.5 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y - 34 * s); ctx.lineTo(x - 9 * s * facing, y - 2 * s);
  ctx.moveTo(x, y - 34 * s); ctx.lineTo(x + 10 * s * facing, y - 6 * s); ctx.stroke();
  // coat
  ctx.fillStyle = grad(ctx, x - 13 * s, y - 78 * s, x + 13 * s, y - 30 * s, [[0, coat], [1, "#2e2620"]]);
  ctx.beginPath();
  ctx.moveTo(x - 10 * s, y - 76 * s); ctx.lineTo(x + 10 * s, y - 76 * s);
  ctx.lineTo(x + 15 * s, y - 30 * s); ctx.lineTo(x - 15 * s, y - 30 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,240,210,.85)"; ctx.fillRect(x - 2 * s, y - 74 * s, 4 * s, 40 * s);
  // arms
  ctx.strokeStyle = coat; ctx.lineWidth = 7 * s;
  ctx.beginPath(); ctx.moveTo(x - 9 * s, y - 70 * s); ctx.lineTo(x - 18 * s, y - 44 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 9 * s, y - 70 * s);
  if (wave) ctx.lineTo(x + 22 * s, y - 92 * s); else ctx.lineTo(x + 18 * s, y - 46 * s);
  ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(wave ? x + 23 * s : x + 18 * s, wave ? y - 94 * s : y - 44 * s, 4.4 * s, 0, 7); ctx.fill();
  // head, hair/hat, face
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - 88 * s, 11.5 * s, 0, 7); ctx.fill();
  if (rand() > 0.45) {
    ctx.fillStyle = ["#c9a24a", "#5e3d28", "#8c8c8c", "#2e2620"][Math.floor(rand() * 4)];
    ctx.beginPath(); ctx.arc(x, y - 92 * s, 11.5 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 13 * s, y - 94 * s, 26 * s, 3.4 * s);
  } else {
    ctx.fillStyle = ["#4a2e1c", "#201612", "#7a4a2a", "#c9c9c9"][Math.floor(rand() * 4)];
    ctx.beginPath(); ctx.arc(x, y - 91 * s, 11.8 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 10 * s, y - 84 * s, 4.6 * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#2b1d16";
  ctx.beginPath(); ctx.arc(x + 4 * s * facing, y - 88 * s, 1.5 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(120,60,40,.8)"; ctx.lineWidth = 1.4 * s;
  ctx.beginPath(); ctx.arc(x + 4 * s * facing, y - 83 * s, 3.4 * s, 0.2, Math.PI * 0.75); ctx.stroke();
}

// Wren, large: face, wind-blown hair and scarf, shaded orange coat, satchel.
export function drawWren(ctx, x, y, s, pose = "stand", time = 0) {
  const bob = Math.sin(time * 3) * 1.6 * s;
  y += bob;
  ctx.fillStyle = "rgba(50,28,16,.38)";
  ctx.beginPath(); ctx.ellipse(x + 6 * s, y + 4 * s, 34 * s, 8 * s, 0, 0, 7); ctx.fill();
  // scarf streaming behind (drawn first)
  ctx.fillStyle = grad(ctx, x - 90 * s, y - 128 * s, x, y - 110 * s, [[0, "#2e8a86"], [1, "#14555e"]]);
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y - 132 * s);
  ctx.quadraticCurveTo(x - 52 * s, y - 140 * s + Math.sin(time * 5) * 5 * s, x - 96 * s, y - 124 * s + Math.sin(time * 5 + 1) * 8 * s);
  ctx.quadraticCurveTo(x - 58 * s, y - 120 * s, x - 92 * s, y - 112 * s + Math.sin(time * 5 + 2) * 6 * s);
  ctx.quadraticCurveTo(x - 50 * s, y - 108 * s, x - 2 * s, y - 116 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,243,214,.8)"; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x - 92 * s, y - 122 * s); ctx.lineTo(x - 88 * s, y - 106 * s); ctx.stroke();
  // legs + boots
  ctx.lineCap = "round";
  if (pose === "sit") {
    ctx.strokeStyle = "#3e4a52"; ctx.lineWidth = 13 * s;
    ctx.beginPath(); ctx.moveTo(x - 2 * s, y - 58 * s); ctx.lineTo(x + 26 * s, y - 54 * s); ctx.lineTo(x + 28 * s, y - 18 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8 * s, y - 56 * s); ctx.lineTo(x + 14 * s, y - 48 * s); ctx.lineTo(x + 16 * s, y - 14 * s); ctx.stroke();
    ctx.fillStyle = "#4a2e1c";
    rr(ctx, x + 18 * s, y - 22 * s, 22 * s, 10 * s, 4 * s); ctx.fill();
    rr(ctx, x + 7 * s, y - 18 * s, 21 * s, 10 * s, 4 * s); ctx.fill();
  } else {
    const stride = pose === "walk" ? Math.sin(time * 6) * 13 * s : 7 * s;
    ctx.strokeStyle = "#3e4a52"; ctx.lineWidth = 13 * s;
    ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 62 * s); ctx.lineTo(x - 8 * s - stride, y - 8 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 5 * s, y - 62 * s); ctx.lineTo(x + 10 * s + stride, y - 10 * s); ctx.stroke();
    ctx.fillStyle = "#4a2e1c";
    rr(ctx, x - 20 * s - stride, y - 12 * s, 24 * s, 10 * s, 4 * s); ctx.fill();
    rr(ctx, x + 2 * s + stride, y - 14 * s, 24 * s, 10 * s, 4 * s); ctx.fill();
  }
  // orange coat with folds and shading
  const coatTop = y - 138 * s, coatBot = pose === "sit" ? y - 44 * s : y - 52 * s;
  ctx.fillStyle = grad(ctx, x - 26 * s, coatTop, x + 28 * s, coatBot,
    [[0, "#f07c2e"], [0.55, "#dd5f1e"], [1, "#a83e12"]]);
  ctx.beginPath();
  ctx.moveTo(x - 17 * s, coatTop); ctx.quadraticCurveTo(x + 2 * s, coatTop - 7 * s, x + 19 * s, coatTop);
  ctx.quadraticCurveTo(x + 27 * s, (coatTop + coatBot) / 2, x + 30 * s, coatBot);
  ctx.quadraticCurveTo(x, coatBot + 8 * s, x - 29 * s, coatBot);
  ctx.quadraticCurveTo(x - 25 * s, (coatTop + coatBot) / 2, x - 17 * s, coatTop);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120,44,10,.55)"; ctx.lineWidth = 2.6 * s;
  for (const fx of [-0.45, -0.1, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.moveTo(x + fx * 34 * s, coatTop + 16 * s);
    ctx.quadraticCurveTo(x + fx * 40 * s, (coatTop + coatBot) / 2, x + fx * 46 * s, coatBot - 4 * s);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,190,110,.5)";
  ctx.beginPath(); ctx.ellipse(x - 12 * s, coatTop + 26 * s, 8 * s, 22 * s, 0.25, 0, 7); ctx.fill();
  // belt, buttons, collar
  ctx.fillStyle = "#5e3d28"; ctx.fillRect(x - 24 * s, y - 88 * s, 50 * s, 9 * s);
  ctx.fillStyle = "#ffd977"; rr(ctx, x + 2 * s, y - 87 * s, 11 * s, 7 * s, 2 * s); ctx.fill();
  ctx.fillStyle = "#fff3d6";
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + 13 * s, coatTop + 22 * s + k * 17 * s, 2.6 * s, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#b54a16"; ctx.beginPath();
  ctx.moveTo(x - 15 * s, coatTop + 2 * s); ctx.lineTo(x + 4 * s, coatTop + 20 * s); ctx.lineTo(x + 18 * s, coatTop);
  ctx.lineTo(x + 8 * s, coatTop - 8 * s); ctx.lineTo(x - 8 * s, coatTop - 8 * s); ctx.closePath(); ctx.fill();
  // satchel with letters peeking out
  ctx.strokeStyle = "#5e3d28"; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(x + 16 * s, coatTop + 8 * s); ctx.lineTo(x - 24 * s, y - 74 * s); ctx.stroke();
  ctx.fillStyle = grad(ctx, x - 44 * s, y - 80 * s, x - 14 * s, y - 44 * s, [[0, "#9a6a3e"], [1, "#6e4525"]]);
  rr(ctx, x - 46 * s, y - 78 * s, 34 * s, 36 * s, 6 * s); ctx.fill();
  ctx.fillStyle = "#fff6de";
  ctx.save(); ctx.translate(x - 30 * s, y - 80 * s); ctx.rotate(-0.22); ctx.fillRect(-9 * s, -13 * s, 17 * s, 13 * s); ctx.restore();
  ctx.save(); ctx.translate(x - 20 * s, y - 81 * s); ctx.rotate(0.16); ctx.fillRect(-8 * s, -12 * s, 16 * s, 12 * s); ctx.restore();
  ctx.fillStyle = "#7a4f2a"; rr(ctx, x - 46 * s, y - 78 * s, 34 * s, 14 * s, 6 * s); ctx.fill();
  ctx.fillStyle = "#ffd977"; ctx.beginPath(); ctx.arc(x - 29 * s, y - 63 * s, 3.4 * s, 0, 7); ctx.fill();
  // arms: forward arm reaches (delivering / holding tiller), back arm swings
  ctx.strokeStyle = "#dd5f1e"; ctx.lineWidth = 12 * s;
  ctx.beginPath(); ctx.moveTo(x - 14 * s, coatTop + 14 * s);
  ctx.quadraticCurveTo(x - 30 * s, y - 96 * s, x - 24 * s, y - 72 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16 * s, coatTop + 14 * s);
  if (pose === "deliver") ctx.quadraticCurveTo(x + 40 * s, y - 112 * s, x + 58 * s, y - 102 * s);
  else if (pose === "sit") ctx.quadraticCurveTo(x + 38 * s, y - 104 * s, x + 48 * s, y - 86 * s);
  else ctx.quadraticCurveTo(x + 34 * s, y - 100 * s, x + 30 * s, y - 74 * s);
  ctx.stroke();
  ctx.fillStyle = "#f2c49b";
  const hx = pose === "deliver" ? x + 60 * s : pose === "sit" ? x + 49 * s : x + 30 * s;
  const hy = pose === "deliver" ? y - 101 * s : pose === "sit" ? y - 85 * s : y - 72 * s;
  ctx.beginPath(); ctx.arc(hx, hy, 6.4 * s, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 24 * s, y - 70 * s, 6 * s, 0, 7); ctx.fill();
  // head: face, hair bun + wind strands, determined expression
  const headY = coatTop - 24 * s;
  ctx.fillStyle = "#e8a878"; ctx.fillRect(x - 5 * s, headY + 12 * s, 11 * s, 14 * s); // neck
  ctx.fillStyle = grad(ctx, x - 17 * s, headY - 18 * s, x + 18 * s, headY + 18 * s,
    [[0, "#f7cf9f"], [1, "#e0a06e"]]);
  ctx.beginPath(); ctx.ellipse(x + 2 * s, headY, 17.5 * s, 19.5 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a2317"; // hair mass + bun
  ctx.beginPath(); ctx.ellipse(x - 3 * s, headY - 11 * s, 18 * s, 13 * s, -0.25, Math.PI * 0.9, Math.PI * 2.15); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 16 * s, headY - 16 * s, 8.5 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = "#3a2317"; ctx.lineWidth = 3.2 * s;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath(); ctx.moveTo(x - 14 * s, headY - 8 * s + k * 5 * s);
    ctx.quadraticCurveTo(x - 34 * s, headY - 12 * s + k * 6 * s + Math.sin(time * 6 + k) * 3 * s,
      x - 48 * s, headY - 6 * s + k * 7 * s);
    ctx.stroke();
  }
  ctx.fillStyle = "#2b1d16"; // eye + brow
  ctx.beginPath(); ctx.ellipse(x + 10 * s, headY - 1 * s, 2.5 * s, 3.4 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x + 11 * s, headY - 2.4 * s, 1 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = "#3a2317"; ctx.lineWidth = 2.8 * s;
  ctx.beginPath(); ctx.moveTo(x + 4 * s, headY - 8 * s); ctx.lineTo(x + 14 * s, headY - 6.4 * s); ctx.stroke();
  ctx.strokeStyle = "rgba(160,90,50,.9)"; ctx.lineWidth = 2.2 * s; // nose + mouth
  ctx.beginPath(); ctx.moveTo(x + 17 * s, headY + 1 * s); ctx.lineTo(x + 14.5 * s, headY + 7 * s); ctx.stroke();
  ctx.strokeStyle = "#9a4a34"; ctx.lineWidth = 2.8 * s;
  ctx.beginPath(); ctx.arc(x + 10 * s, headY + 10 * s, 5.5 * s, 0.15, Math.PI * 0.62); ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = "#e88a5e"; // cheek
  ctx.beginPath(); ctx.ellipse(x + 7 * s, headY + 7 * s, 5.5 * s, 3.6 * s, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = "#ffd977"; ctx.beginPath(); ctx.arc(x - 7 * s, headY + 6 * s, 2.6 * s, 0, 7); ctx.fill(); // earring
}

function drawWheel(ctx, x, y, r, time = 0) {
  ctx.strokeStyle = "#4a2e1c"; ctx.lineWidth = r * 0.13;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.strokeStyle = "#7a4f2a"; ctx.lineWidth = r * 0.07;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + time * 2.4;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94); ctx.stroke();
  }
  ctx.fillStyle = "#5e3d28"; ctx.beginPath(); ctx.arc(x, y, r * 0.20, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffd977"; ctx.beginPath(); ctx.arc(x, y, r * 0.09, 0, 7); ctx.fill();
}
export function drawCrate(ctx, x, y, w, h, label) {
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, "#b98a58"], [1, "#7a552f"]]);
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(74,46,28,.85)"; ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.beginPath();
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
  ctx.stroke();
  if (label) {
    ctx.fillStyle = "#fff6de"; rr(ctx, x + w * 0.18, y + h * 0.30, w * 0.64, h * 0.40, 3); ctx.fill();
    ctx.fillStyle = "#8c2f1d"; ctx.font = `700 ${Math.max(9, h * 0.26)}px Georgia, serif`;
    ctx.textAlign = "center"; ctx.fillText(label, x + w / 2, y + h * 0.60);
  }
}
export function drawMedicineBundle(ctx, x, y, s) {
  ctx.fillStyle = grad(ctx, x, y, x, y + 34 * s, [[0, "#fdf6e0"], [1, "#d9c49a"]]);
  rr(ctx, x, y, 46 * s, 34 * s, 6 * s); ctx.fill();
  ctx.strokeStyle = "#8a6844"; ctx.lineWidth = 2 * s; rr(ctx, x, y, 46 * s, 34 * s, 6 * s); ctx.stroke();
  ctx.fillStyle = "#0e7a72";
  ctx.fillRect(x + 19 * s, y + 7 * s, 8 * s, 20 * s);
  ctx.fillRect(x + 13 * s, y + 13 * s, 20 * s, 8 * s);
  ctx.strokeStyle = "#b5502e"; ctx.lineWidth = 2.6 * s;
  ctx.beginPath(); ctx.moveTo(x, y + 4 * s); ctx.lineTo(x + 46 * s, y + 30 * s);
  ctx.moveTo(x + 46 * s, y + 4 * s); ctx.lineTo(x, y + 30 * s); ctx.stroke();
}

// Sail-cart with Wren aboard, patched emblem sail, crates and cast shadow.
export function drawSailCart(ctx, x, y, s, time = 0) {
  // cast shadow + wet reflection smear
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = "#4a2c1c";
  ctx.beginPath(); ctx.ellipse(x + 30 * s, y + 8 * s, 190 * s, 20 * s, -0.04, 0, 7); ctx.fill();
  ctx.globalAlpha = 0.20; ctx.fillStyle = "#f07c2e";
  ctx.beginPath(); ctx.ellipse(x + 10 * s, y + 26 * s, 130 * s, 11 * s, 0, 0, 7); ctx.fill();
  ctx.restore();
  // wind streaks
  ctx.strokeStyle = "rgba(255,250,230,.75)"; ctx.lineWidth = 3 * s; ctx.lineCap = "round";
  const wr = mulberry(1212);
  for (let i = 0; i < 9; i++) {
    const wy = y - (60 + wr() * 240) * s, wx = x - (150 + wr() * 130) * s, wl = (46 + wr() * 80) * s;
    ctx.beginPath(); ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + wl * 0.5, wy - 6 * s, wx + wl, wy); ctx.stroke();
  }
  drawWheel(ctx, x - 78 * s, y - 44 * s, 46 * s, time);
  drawWheel(ctx, x + 92 * s, y - 38 * s, 38 * s, time);
  // plank bed
  ctx.fillStyle = grad(ctx, x - 130 * s, y - 96 * s, x - 130 * s, y - 62 * s, [[0, "#a8794a"], [1, "#6e4525"]]);
  ctx.beginPath();
  ctx.moveTo(x - 138 * s, y - 92 * s); ctx.lineTo(x + 128 * s, y - 100 * s);
  ctx.lineTo(x + 116 * s, y - 64 * s); ctx.lineTo(x - 122 * s, y - 58 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,36,20,.8)"; ctx.lineWidth = 2.6 * s;
  for (let k = 0; k <= 4; k++) {
    ctx.beginPath();
    ctx.moveTo(x - 138 * s + k * 66 * s, y - 92 * s - k * 2 * s);
    ctx.lineTo(x - 122 * s + k * 60 * s, y - 58 * s - k * 1.5 * s); ctx.stroke();
  }
  ctx.fillStyle = "#5e3d28"; ctx.fillRect(x - 128 * s, y - 112 * s, 10 * s, 26 * s);
  ctx.fillRect(x + 112 * s, y - 118 * s, 10 * s, 26 * s);
  // cargo: crates, sacks, medicine bundle on top
  drawCrate(ctx, x - 126 * s, y - 158 * s, 74 * s, 58 * s, "SALT");
  drawCrate(ctx, x - 118 * s, y - 208 * s, 60 * s, 50 * s, "OIL");
  ctx.fillStyle = grad(ctx, x - 46 * s, y - 150 * s, x - 46 * s, y - 96 * s, [[0, "#d9c49a"], [1, "#a88a5e"]]);
  ctx.beginPath(); ctx.ellipse(x - 22 * s, y - 122 * s, 30 * s, 28 * s, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "#7a5a38"; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x - 34 * s, y - 146 * s); ctx.quadraticCurveTo(x - 22 * s, y - 136 * s, x - 10 * s, y - 146 * s); ctx.stroke();
  drawMedicineBundle(ctx, x - 128 * s, y - 246 * s, s);
  // mast + patched sail with wave emblem
  ctx.strokeStyle = "#4a2e1c"; ctx.lineWidth = 7 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 26 * s, y - 96 * s); ctx.lineTo(x + 34 * s, y - 348 * s); ctx.stroke();
  ctx.lineWidth = 4.5 * s;
  ctx.beginPath(); ctx.moveTo(x + 33 * s, y - 340 * s); ctx.lineTo(x + 138 * s, y - 316 * s); ctx.stroke();
  const belly = Math.sin(time * 2.2) * 7 * s;
  ctx.fillStyle = grad(ctx, x + 34 * s, y - 348 * s, x + 150 * s, y - 150 * s,
    [[0, "#fdf3d8"], [0.6, "#f3dfae"], [1, "#dfc084"]]);
  ctx.beginPath();
  ctx.moveTo(x + 36 * s, y - 346 * s);
  ctx.quadraticCurveTo(x + 120 * s + belly, y - 330 * s, x + 140 * s, y - 314 * s);
  ctx.quadraticCurveTo(x + 128 * s + belly, y - 228 * s, x + 96 * s, y - 152 * s);
  ctx.quadraticCurveTo(x + 62 * s, y - 210 * s, x + 38 * s, y - 250 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(140,100,54,.75)"; ctx.lineWidth = 2.4 * s; ctx.stroke();
  // sail seams + patches
  ctx.strokeStyle = "rgba(160,120,70,.5)"; ctx.lineWidth = 1.8 * s;
  for (let k = 1; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(x + 38 * s, y - (346 - k * 52) * s);
    ctx.quadraticCurveTo(x + 96 * s, y - (330 - k * 52) * s, x + (140 - k * 14) * s, y - (314 - k * 52) * s);
    ctx.stroke();
  }
  ctx.fillStyle = "#2e8a86"; rr(ctx, x + 52 * s, y - 300 * s, 34 * s, 30 * s, 3 * s); ctx.fill();
  ctx.fillStyle = "#c97a3a"; rr(ctx, x + 92 * s, y - 216 * s, 28 * s, 26 * s, 3 * s); ctx.fill();
  ctx.strokeStyle = "rgba(60,36,20,.8)"; ctx.lineWidth = 1.8 * s;
  ctx.setLineDash([5 * s, 4 * s]);
  ctx.strokeRect(x + 52 * s, y - 300 * s, 34 * s, 30 * s);
  ctx.strokeRect(x + 92 * s, y - 216 * s, 28 * s, 26 * s);
  ctx.setLineDash([]);
  // wave emblem
  ctx.strokeStyle = "#0e6e6a"; ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.moveTo(x + 58 * s, y - 248 * s);
  ctx.quadraticCurveTo(x + 74 * s, y - 268 * s, x + 90 * s, y - 248 * s);
  ctx.quadraticCurveTo(x + 106 * s, y - 228 * s, x + 122 * s, y - 248 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 66 * s, y - 228 * s);
  ctx.quadraticCurveTo(x + 82 * s, y - 244 * s, x + 98 * s, y - 228 * s);
  ctx.stroke();
  ctx.fillStyle = "#e2703a"; ctx.beginPath(); ctx.arc(x + 90 * s, y - 282 * s, 11 * s, 0, 7); ctx.fill();
  // pennant
  ctx.fillStyle = "#c8432b"; ctx.beginPath();
  ctx.moveTo(x + 34 * s, y - 348 * s);
  ctx.quadraticCurveTo(x + 66 * s, y - 356 * s + Math.sin(time * 6) * 4 * s, x + 92 * s, y - 344 * s);
  ctx.quadraticCurveTo(x + 64 * s, y - 338 * s, x + 34 * s, y - 334 * s);
  ctx.closePath(); ctx.fill();
  // rigging ropes
  ctx.strokeStyle = "rgba(74,46,28,.85)"; ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.moveTo(x + 34 * s, y - 344 * s); ctx.lineTo(x - 124 * s, y - 104 * s);
  ctx.moveTo(x + 96 * s, y - 152 * s); ctx.lineTo(x + 120 * s, y - 100 * s); ctx.stroke();
  // Wren at the tiller, seated on the cargo bench
  drawWren(ctx, x + 52 * s, y - 84 * s, 1.06 * s, "sit", time);
  ctx.strokeStyle = "#4a2e1c"; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.moveTo(x + 104 * s, y - 168 * s); ctx.lineTo(x + 128 * s, y - 102 * s); ctx.stroke();
  // spray from wheels
  ctx.fillStyle = "rgba(255,250,235,.8)";
  const sr = mulberry(3131);
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    ctx.arc(x - 120 * s - sr() * 60 * s, y - 8 * s - sr() * 34 * s, (1.4 + sr() * 3) * s, 0, 7);
    ctx.fill();
  }
}

// Skiff at dusk: planked hull, lantern, sail, Wren rowing/steering, reflection.
export function drawSkiff(ctx, x, y, s, time = 0) {
  // reflection: wavy vertical smears under hull, sail and lantern
  ctx.save(); ctx.globalAlpha = 0.4;
  const rr2 = mulberry(5151);
  for (let i = 0; i < 60; i++) {
    const rx = x - 170 * s + rr2() * 340 * s;
    const ry = y + 12 * s + rr2() * 86 * s;
    ctx.strokeStyle = ["#f07c2e", "#ffca6a", "#fdf3d8", "#2e8a86"][i % 4];
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + 16 * s, ry + Math.sin(time * 3 + i) * 3 * s, rx + 34 * s, ry);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "rgba(20,14,30,.45)";
  ctx.beginPath(); ctx.ellipse(x, y + 10 * s, 196 * s, 18 * s, 0, 0, 7); ctx.fill();
  // hull with plank strakes
  ctx.fillStyle = grad(ctx, x, y - 64 * s, x, y + 8 * s, [[0, "#9a6a3e"], [0.6, "#6e4525"], [1, "#452a16"]]);
  ctx.beginPath();
  ctx.moveTo(x - 196 * s, y - 58 * s);
  ctx.quadraticCurveTo(x - 150 * s, y + 2 * s, x - 60 * s, y + 8 * s);
  ctx.lineTo(x + 96 * s, y + 8 * s);
  ctx.quadraticCurveTo(x + 168 * s, y - 2 * s, x + 204 * s, y - 72 * s);
  ctx.quadraticCurveTo(x + 120 * s, y - 46 * s, x, y - 44 * s);
  ctx.quadraticCurveTo(x - 120 * s, y - 46 * s, x - 196 * s, y - 58 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(40,22,12,.75)"; ctx.lineWidth = 2.4 * s;
  for (let k = 1; k <= 3; k++) {
    ctx.beginPath();
    ctx.moveTo(x - (196 - k * 16) * s, y - (58 - k * 15) * s);
    ctx.quadraticCurveTo(x, y - (40 - k * 14) * s, x + (204 - k * 22) * s, y - (72 - k * 16) * s);
    ctx.stroke();
  }
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(x - 196 * s, y - 62 * s, 400 * s, 6 * s); // gunwale stripe
  // bow post + lantern
  ctx.strokeStyle = "#4a2e1c"; ctx.lineWidth = 6 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 196 * s, y - 66 * s); ctx.lineTo(x + 216 * s, y - 118 * s); ctx.stroke();
  glow(ctx, x + 220 * s, y - 128 * s, 74 * s, "#ffca6a", 0.95);
  ctx.fillStyle = "#2e2620"; rr(ctx, x + 208 * s, y - 146 * s, 24 * s, 34 * s, 4 * s); ctx.fill();
  ctx.fillStyle = "#ffe9a8"; rr(ctx, x + 212 * s, y - 142 * s, 16 * s, 26 * s, 3 * s); ctx.fill();
  ctx.fillStyle = "#fff8dc"; ctx.beginPath(); ctx.arc(x + 220 * s, y - 129 * s, 5 * s, 0, 7); ctx.fill();
  // mast + dusk sail
  ctx.strokeStyle = "#3a2415"; ctx.lineWidth = 7 * s;
  ctx.beginPath(); ctx.moveTo(x - 30 * s, y - 48 * s); ctx.lineTo(x - 22 * s, y - 330 * s); ctx.stroke();
  ctx.fillStyle = grad(ctx, x - 22 * s, y - 330 * s, x + 130 * s, y - 90 * s,
    [[0, "#f7e3bc"], [0.6, "#e8c48c"], [1, "#c98a5e"]]);
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y - 326 * s);
  ctx.quadraticCurveTo(x + 92 * s, y - 300 * s, x + 138 * s, y - 210 * s);
  ctx.quadraticCurveTo(x + 92 * s, y - 130 * s, x + 44 * s, y - 84 * s);
  ctx.quadraticCurveTo(x + 4 * s, y - 190 * s, x - 20 * s, y - 326 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(120,76,40,.7)"; ctx.lineWidth = 2.4 * s; ctx.stroke();
  ctx.strokeStyle = "#0e6e6a"; ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.moveTo(x + 8 * s, y - 196 * s);
  ctx.quadraticCurveTo(x + 30 * s, y - 218 * s, x + 52 * s, y - 196 * s);
  ctx.quadraticCurveTo(x + 74 * s, y - 174 * s, x + 96 * s, y - 196 * s);
  ctx.stroke();
  ctx.fillStyle = "#2e8a86"; rr(ctx, x - 6 * s, y - 296 * s, 32 * s, 28 * s, 3 * s); ctx.fill();
  ctx.strokeStyle = "rgba(60,36,20,.8)"; ctx.lineWidth = 1.8 * s; ctx.setLineDash([5 * s, 4 * s]);
  ctx.strokeRect(x - 6 * s, y - 296 * s, 32 * s, 28 * s); ctx.setLineDash([]);
  // cargo + barrels
  drawCrate(ctx, x - 168 * s, y - 104 * s, 66 * s, 52 * s, "MAIL");
  drawMedicineBundle(ctx, x - 160 * s, y - 140 * s, 0.92 * s);
  for (const bx of [-84, -46]) {
    ctx.fillStyle = grad(ctx, x + bx * s, y - 104 * s, x + (bx + 34) * s, y - 104 * s,
      [[0, "#8a5f38"], [0.5, "#b98a58"], [1, "#6e4525"]]);
    rr(ctx, x + bx * s, y - 104 * s, 34 * s, 54 * s, 9 * s); ctx.fill();
    ctx.strokeStyle = "#3a2c22"; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(x + bx * s, y - 92 * s); ctx.lineTo(x + (bx + 34) * s, y - 92 * s);
    ctx.moveTo(x + bx * s, y - 64 * s); ctx.lineTo(x + (bx + 34) * s, y - 64 * s); ctx.stroke();
  }
  // Wren steering, oar in the water
  drawWren(ctx, x + 96 * s, y - 52 * s, 1.02 * s, "sit", time);
  ctx.strokeStyle = "#5e3d28"; ctx.lineWidth = 5.5 * s;
  ctx.beginPath(); ctx.moveTo(x + 140 * s, y - 128 * s); ctx.lineTo(x + 196 * s, y - 16 * s); ctx.stroke();
  ctx.fillStyle = "#7a4f2a";
  ctx.beginPath(); ctx.ellipse(x + 200 * s, y - 10 * s, 16 * s, 7 * s, 0.7, 0, 7); ctx.fill();
  // wake foam
  ctx.fillStyle = "rgba(255,246,225,.85)";
  const wr = mulberry(6161);
  for (let i = 0; i < 34; i++) {
    ctx.beginPath();
    ctx.arc(x - 200 * s - wr() * 90 * s, y + 2 * s + (wr() - 0.5) * 22 * s, (1.6 + wr() * 3.6) * s, 0, 7);
    ctx.fill();
  }
}
export function drawTidePosts(ctx, W, horizon, H, time = 0) {
  // painted posts marching along the causeway, flood bands visible
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const x = W * (0.36 + t * 0.30) + Math.sin(t * 2.4) * 26;
    const y = H - 60 - t * (H - horizon - 130);
    const s = 1.15 - t * 0.72;
    ctx.fillStyle = "rgba(60,35,20,.3)";
    ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 3, 20 * s, 5 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = grad(ctx, x - 5 * s, y - 92 * s, x + 5 * s, y, [[0, "#8a6844"], [1, "#5e3d28"]]);
    ctx.fillRect(x - 5 * s, y - 92 * s, 10 * s, 92 * s);
    const bands = ["#c8432b", "#f07c2e", "#ffd977", "#2e8a86"];
    bands.forEach((c, k) => { ctx.fillStyle = c; ctx.fillRect(x - 6.5 * s, y - (88 - k * 17) * s, 13 * s, 9 * s); });
    ctx.fillStyle = "#fff3d6"; ctx.font = `700 ${Math.round(15 * s)}px Georgia, serif`;
    ctx.textAlign = "center"; ctx.fillText(String(i + 1), x, y - 96 * s);
  }
}
