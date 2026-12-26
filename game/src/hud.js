// Integrated HUD: translucent clustered panels, headline numbers huge,
// the world always dominates the frame.
import { rr } from "./render-world.js";
import { tideHeight, tideLabel } from "./tide-simulation.js";

export function panel(ctx, x, y, w, h, alpha = 0.86) {
  ctx.save();
  ctx.shadowColor = "rgba(20,12,8,.45)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  ctx.fillStyle = `rgba(13,42,46,${alpha})`;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,217,150,.75)"; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
}
export function text(ctx, str, x, y, size, color = "#fff3d6", align = "left", weight = 700, italic = false) {
  ctx.font = `${italic ? "italic " : ""}${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}
export function titleBlock(ctx, x, y) {
  ctx.save();
  ctx.shadowColor = "rgba(40,20,10,.65)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  ctx.font = "700 47px Georgia, serif"; ctx.textAlign = "left";
  ctx.strokeStyle = "rgba(66,36,18,.85)"; ctx.lineWidth = 7; ctx.lineJoin = "round";
  ctx.strokeText("LOWWATER LEDGER", x, y);
  text(ctx, "LOWWATER LEDGER", x, y, 47, "#fff6de");
  ctx.font = "italic 700 19px Georgia, serif"; ctx.lineWidth = 5;
  ctx.strokeText("“The road exists only while the sea is taking it back.”", x + 2, y + 30);
  text(ctx, "“The road exists only while the sea is taking it back.”", x + 2, y + 30, 19, "#ffe9b8", "left", 700, true);
  ctx.restore();
}
export function scaleStrip(ctx, x, y, world) {
  const items = [
    [`${world.villages.length}`, "villages"], [`${world.causeways.length}`, "causeways"],
    [`${world.posts.length.toLocaleString("en-US")}`, "tide-posts"],
    [`${world.contracts.length}`, "contracts"], [`${world.landmarks.length}`, "landmarks"],
    [`${world.villagers.length}`, "villagers"], [`${world.tides}`, "tides"],
  ];
  const w = 664;
  panel(ctx, x, y, w, 60, 0.78);
  let cx = x + 18;
  for (const [num, label] of items) {
    text(ctx, num, cx, y + 32, 28, "#ffd977");
    text(ctx, label, cx, y + 51, 12.5, "#cfe3d8", "left", 400);
    cx += Math.max(78, num.length * 19 + 28);
  }
}
export function tideGauge(ctx, x, y, minute) {
  const h = tideHeight(minute);
  panel(ctx, x, y, 118, 252, 0.82);
  text(ctx, "TIDE", x + 59, y + 30, 17, "#ffd977", "center");
  text(ctx, h.toFixed(2) + "m", x + 59, y + 66, 30, "#fff6de", "center");
  text(ctx, tideLabel(minute), x + 59, y + 88, 11.5, "#9fd8d2", "center");
  // gauge tube
  const gx = x + 34, gy = y + 102, gw = 30, gh = 118;
  ctx.fillStyle = "rgba(255,246,222,.16)"; rr(ctx, gx, gy, gw, gh, 9); ctx.fill();
  const fill = Math.min(1, h / 2.8);
  const g = ctx.createLinearGradient(0, gy + gh, 0, gy);
  g.addColorStop(0, "#14555e"); g.addColorStop(1, "#3fb8ac");
  ctx.fillStyle = g;
  rr(ctx, gx + 3, gy + gh - fill * (gh - 6) - 3, gw - 6, fill * (gh - 6), 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,243,214,.8)"; ctx.lineWidth = 1.8;
  rr(ctx, gx, gy, gw, gh, 9); ctx.stroke();
  // sill marks: roads drown as the water passes their line
  ctx.font = "700 11px Georgia, serif"; ctx.textAlign = "left";
  for (const [sill, label] of [[2.4, "high"], [1.6, "mid"], [0.8, "low"]]) {
    const my = gy + gh - (sill / 2.8) * gh;
    ctx.strokeStyle = "#ffb35c"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(gx - 6, my); ctx.lineTo(gx + gw + 6, my); ctx.stroke();
    ctx.fillStyle = "#ffd977"; ctx.fillText(label, gx + gw + 10, my + 4);
  }
  text(ctx, "roads drown ↑", x + 59, y + 240, 11.5, "#cfe3d8", "center", 400, true);
}
export function deliveryCard(ctx, x, y, contract, dest, minutesLeft, trust) {
  panel(ctx, x, y, 342, 148, 0.88);
  text(ctx, "DELIVER BEFORE THE FLOOD", x + 18, y + 30, 14, "#ffb35c");
  text(ctx, contract.person, x + 18, y + 62, 27, "#fff6de");
  text(ctx, `${contract.cargo} · ${contract.kg} kg → ${dest.name}`, x + 18, y + 88, 16, "#cfe3d8", "left", 400);
  text(ctx, String(minutesLeft), x + 18, y + 134, 44, minutesLeft < 30 ? "#ff8a5e" : "#ffd977");
  text(ctx, "min left", x + 18 + String(minutesLeft).length * 26 + 8, y + 134, 16, "#cfe3d8", "left", 400);
  text(ctx, `trust ${trust}`, x + 324, y + 134, 19, "#9fd8d2", "right");
  // trust hearts as lamp dots
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < Math.round(trust / 20) ? "#ffd977" : "rgba(255,243,214,.25)";
    ctx.beginPath(); ctx.arc(x + 252 + i * 17, y + 106, 6, 0, 7); ctx.fill();
  }
}
export function routePanel(ctx, x, y, options) {
  panel(ctx, x, y, 400, 196, 0.90);
  text(ctx, "THREE WAYS ACROSS — priced against the flood", x + 18, y + 30, 14.5, "#ffb35c");
  options.forEach((o, i) => {
    const ry = y + 52 + i * 48;
    ctx.fillStyle = o.safe ? "rgba(46,138,134,.35)" : "rgba(200,67,43,.35)";
    rr(ctx, x + 12, ry - 24, 376, 42, 10); ctx.fill();
    text(ctx, `${i + 1}. via ${o.via}`, x + 22, ry - 2, 17, "#fff6de");
    text(ctx, `${o.metres.toLocaleString("en-US")} m · cross ${o.crossMin} min · ${o.floodsIn > 300 ? "never floods" : o.floodsIn === 0 ? "already flooding" : "floods in " + o.floodsIn + " min"}`,
      x + 22, ry + 15, 13.5, "#cfe3d8", "left", 400);
    text(ctx, o.verdict, x + 378, ry - 2, 14, o.safe ? "#9fe8c8" : "#ff9a7a", "right");
    text(ctx, o.mode, x + 378, ry + 15, 12.5, "#cfe3d8", "right", 400, true);
  });
}
export function controlsHint(ctx, x, y) {
  panel(ctx, x, y, 470, 40, 0.72);
  text(ctx, "WASD move · 1 foot  2 sail-cart  3 skiff · M chart · E deliver", x + 16, y + 27, 15, "#fff3d6", "left", 400);
}

export function rescueCard(ctx, x, y, summary, nearest) {
  panel(ctx, x, y, 342, 64, 0.88);
  text(ctx, "LANTERNS ON THE POSTS — stranded walkers", x + 16, y + 24, 13.5, "#ffb35c");
  text(ctx, `${summary.waiting} waiting · nearest lantern ${nearest.lanternMin} min · R rescue`, x + 16, y + 48, 14.5, "#fff6de", "left", 400);
}
