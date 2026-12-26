// The hand-inked nautical chart: parchment, depth contours, curved salt
// roads with flood-minute badges, lit and dark lamps, compass rose.
// Geometry comes from the same generated world the game simulates.
import { mulberry, roadCurve } from "./world-generation.js";
import { roadState } from "./causeway-network.js";
import { rr, glow } from "./render-world.js";

function parchment(ctx, x, y, w, h) {
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.2, x + w / 2, y + h / 2, w * 0.72);
  g.addColorStop(0, "#f7e8c4"); g.addColorStop(0.7, "#eed9ab"); g.addColorStop(1, "#d9ba7e");
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const rand = mulberry(1717);
  ctx.save(); ctx.globalAlpha = 0.16;
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = rand() > 0.5 ? "#b98d5c" : "#fff6de";
    ctx.beginPath();
    ctx.ellipse(x + rand() * w, y + rand() * h, 1 + rand() * 3, 0.7 + rand() * 1.6, rand() * 3, 0, 7);
    ctx.fill();
  }
  ctx.restore();
  // coffee-ring stains and fold lines, like a chart that has been to sea
  ctx.save(); ctx.globalAlpha = 0.14; ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x + w * 0.86, y + h * 0.82, 44, 0, 7); ctx.stroke();
  ctx.globalAlpha = 0.10; ctx.lineWidth = 2;
  for (const fx of [0.33, 0.66]) { ctx.beginPath(); ctx.moveTo(x + w * fx, y); ctx.lineTo(x + w * fx, y + h); ctx.stroke(); }
  ctx.restore();
}
function compass(ctx, x, y, r) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = "rgba(90,58,36,.75)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, 7); ctx.stroke();
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, long = k % 4 === 0;
    const len = long ? r : r * 0.55, wid = long ? r * 0.16 : r * 0.09;
    ctx.fillStyle = k % 2 ? "#8c4a3a" : "#2e4a52";
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.lineTo(Math.cos(a + Math.PI / 2) * wid, Math.sin(a + Math.PI / 2) * wid);
    ctx.lineTo(Math.cos(a - Math.PI / 2) * wid, Math.sin(a - Math.PI / 2) * wid);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#5e3d28"; ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, 7); ctx.fill();
  ctx.font = `700 ${Math.round(r * 0.42)}px Georgia, serif`; ctx.textAlign = "center";
  ctx.fillStyle = "#5e3d28"; ctx.fillText("N", 0, -r - 8);
  ctx.restore();
}
export function drawChart(ctx, world, ledger, minute, X, Y, W, H, opts = {}) {
  const { title = true, highlight = null, badges = true, names = true } = opts;
  parchment(ctx, X, Y, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
  const pad = W * 0.045;
  const px = (wx) => X + pad + (wx / world.sizeM) * (W - pad * 2);
  const py = (wy) => Y + pad + (wy / world.sizeM) * (H - pad * 2);
  const rand = mulberry(2323);
  // depth contours: wobbly closed ink loops
  ctx.save();
  for (let ring = 0; ring < 9; ring++) {
    ctx.strokeStyle = `rgba(46,110,116,${0.26 - ring * 0.021})`;
    ctx.lineWidth = 1.5;
    for (let blob = 0; blob < 3; blob++) {
      const cx = X + W * (0.24 + blob * 0.28), cy = Y + H * (0.36 + (blob % 2) * 0.3);
      const base = 40 + ring * 34;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.22) {
        const wob = 1 + Math.sin(a * 3 + blob * 2 + ring) * 0.16 + Math.sin(a * 7 + ring) * 0.06;
        const vx = cx + Math.cos(a) * base * 1.5 * wob, vy = cy + Math.sin(a) * base * 0.92 * wob;
        if (a === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    }
  }
  // deep channels: teal ribbons that stay navigable at low water
  ctx.lineCap = "round";
  for (let ch = 0; ch < 5; ch++) {
    ctx.strokeStyle = "rgba(20,100,110,.40)"; ctx.lineWidth = 12 - ch * 1.3;
    ctx.beginPath();
    let cx = X + rand() * W * 0.3, cy = Y + H * (0.12 + ch * 0.19);
    ctx.moveTo(cx, cy);
    for (let k = 0; k < 5; k++) {
      cx += W * 0.16; cy += (rand() - 0.5) * H * 0.16;
      ctx.quadraticCurveTo(cx - W * 0.08, cy + (rand() - 0.5) * 40, cx, cy);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(190,230,220,.5)"; ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
  // causeways: curved ink roads, colour = minutes left before drowning.
  // 144 roads: the unselected web stays thin and translucent, the chosen
  // routes are drawn last, bold, so the chart never turns to spaghetti.
  const ordered = [...world.causeways].sort((p, q) =>
    ((highlight && highlight.includes(p.id)) ? 1 : 0) -
    ((highlight && highlight.includes(q.id)) ? 1 : 0));
  for (const c of ordered) {
    const { A, B, cx, cy } = roadCurve(c, world.villages);
    const st = roadState(c, minute);
    const isHi = highlight && highlight.includes(c.id);
    ctx.strokeStyle = isHi ? "#e2703a" : !st.passable ? "rgba(140,60,50,.48)"
      : st.floodsIn < 45 ? "rgba(200,110,40,.60)" : "rgba(94,61,40,.52)";
    ctx.lineWidth = isHi ? 5.5 : W > 500 ? 1.7 : 1.1;
    ctx.setLineDash(st.passable ? [] : [6, 6]);
    ctx.beginPath(); ctx.moveTo(px(A.x), py(A.y));
    ctx.quadraticCurveTo(px(cx), py(cy), px(B.x), py(B.y)); ctx.stroke();
    ctx.setLineDash([]);
    if (badges && (isHi || c.id % 6 === 4)) {
      // flood-minute badge at the road's midpoint
      const mx = px((A.x + 2 * cx + B.x) / 4), my = py((A.y + 2 * cy + B.y) / 4);
      const label = !st.passable ? "✕" : st.floodsIn === 0 ? "wade" : st.floodsIn > 300 ? "dry" : st.floodsIn + "m";
      ctx.fillStyle = !st.passable ? "#8c2f1d" : st.floodsIn < 45 ? "#e2703a" : "#2e7a72";
      ctx.beginPath(); ctx.arc(mx, my, 12, 0, 7); ctx.fill();
      ctx.strokeStyle = "#fff6de"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#fff6de"; ctx.font = "700 10px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText(label, mx, my + 3.6);
    }
  }
  // villages: house glyphs, lamp glow or darkness, names in ink
  world.villages.forEach((v, i) => {
    const x = px(v.x), y = py(v.y), lit = ledger ? ledger.lampLit[i] : v.lampLit;
    if (lit) glow(ctx, x, y, 22, "#ffca6a", 0.55);
    ctx.fillStyle = lit ? "#8c4a2a" : "#5a5148";
    ctx.fillRect(x - 5.5, y - 2, 11, 8);
    ctx.fillStyle = lit ? "#c8432b" : "#4a4238";
    ctx.beginPath(); ctx.moveTo(x - 8, y - 2); ctx.lineTo(x, y - 11); ctx.lineTo(x + 8, y - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = lit ? "#ffd977" : "#33302e";
    ctx.beginPath(); ctx.arc(x + 9, y - 7, 3, 0, 7); ctx.fill();
    if (names) {
      ctx.font = "700 11px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(247,232,196,.88)";
      const tw = ctx.measureText(v.name).width;
      rr(ctx, x - tw / 2 - 3.5, y + 6, tw + 7, 14.5, 4); ctx.fill();
      ctx.fillStyle = "#43301f"; ctx.fillText(v.name, x, y + 17);
    }
  });
  // landmark marks: wrecks, spires, buoys scattered truthfully (360 in world)
  ctx.save(); ctx.globalAlpha = 0.40; ctx.fillStyle = "#6e5638";
  for (const lm of world.landmarks) {
    const x = px(lm.x), y = py(lm.y);
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (W > 500) compass(ctx, X + W - 86, Y + 92, 46);
  else compass(ctx, X + W - 40, Y + 44, 24);
  // scale bar: 0 — 1 km — 2 km
  if (W <= 500) { ctx.restore(); return; }
  const kmPx = (1000 / world.sizeM) * (W - pad * 2);
  const sx = X + 34, sy = Y + H - 40;
  ctx.fillStyle = "#43301f"; ctx.fillRect(sx, sy, kmPx, 7);
  ctx.fillStyle = "#f7e8c4"; ctx.strokeStyle = "#43301f"; ctx.lineWidth = 1.6;
  ctx.fillRect(sx + kmPx, sy, kmPx, 7); ctx.strokeRect(sx + kmPx, sy, kmPx, 7);
  ctx.strokeRect(sx, sy, kmPx * 2, 7);
  ctx.fillStyle = "#43301f"; ctx.font = "700 12px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("0", sx, sy - 6); ctx.fillText("1 km", sx + kmPx, sy - 6); ctx.fillText("2 km", sx + kmPx * 2, sy - 6);
  ctx.textAlign = "left"; ctx.font = "italic 700 13px Georgia, serif";
  ctx.fillText("6,400 m × 6,400 m of tidal flat", sx, sy + 26);
  if (title) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#43301f"; ctx.font = "700 34px Georgia, serif";
    ctx.fillText("The Lowwater Chart", X + 34, Y + 52);
    ctx.font = "italic 16px Georgia, serif"; ctx.fillStyle = "#6e5638";
    ctx.fillText(`${world.villages.length} villages · ${world.causeways.length} causeways · badges = minutes until the road drowns`, X + 36, Y + 78);
  }
  ctx.restore();
  // ink border, double-ruled
  ctx.strokeStyle = "#6e5638"; ctx.lineWidth = 3; ctx.strokeRect(X + 8, Y + 8, W - 16, H - 16);
  ctx.lineWidth = 1.2; ctx.strokeRect(X + 15, Y + 15, W - 30, H - 30);
}
export function drawMinimap(ctx, world, ledger, minute, X, Y, W, H, fromId, toId) {
  ctx.save();
  rr(ctx, X, Y, W, H, 14); ctx.clip();
  drawChart(ctx, world, ledger, minute, X, Y, W, H, { title: false, badges: false, names: false });
  const pad = W * 0.045;
  const px = (wx) => X + pad + (wx / world.sizeM) * (W - pad * 2);
  const py = (wy) => Y + pad + (wy / world.sizeM) * (H - pad * 2);
  const A = world.villages[fromId], B = world.villages[toId];
  ctx.strokeStyle = "#e2703a"; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.moveTo(px(A.x), py(A.y));
  ctx.quadraticCurveTo(px((A.x + B.x) / 2), py((A.y + B.y) / 2 - 500), px(B.x), py(B.y));
  ctx.stroke(); ctx.setLineDash([]);
  for (const [v, c] of [[A, "#2e7a72"], [B, "#c8432b"]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px(v.x), py(v.y), 8, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fff6de"; ctx.lineWidth = 2.6; ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(255,243,214,.9)"; ctx.lineWidth = 2.6;
  rr(ctx, X, Y, W, H, 14); ctx.stroke();
  ctx.fillStyle = "rgba(14,40,44,.88)"; rr(ctx, X + 8, Y + 8, 118, 24, 8); ctx.fill();
  ctx.fillStyle = "#fff3d6"; ctx.font = "700 13px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("M — full chart", X + 18, Y + 25);
}
