// World rendering: wet flat, blue channels, sand causeways, island villages,
// tall landmark silhouettes, and a big bright Wren in all three travel modes.
import { causewayPoint } from './causeway-network.js';
import { causewayWindow, tideHeightAt } from './tide-simulation.js';
import { drawLandmark } from './landmark-world.js';
import { mulberry32, hashSeed, rngRange } from './seeded-rng.js';

export const VIEW_SCALE = 0.58; // px per metre: ~2,200m of world on screen

export function makeMudBlobs() {
  const rng = mulberry32(hashSeed('lowwater-mud'));
  const blobs = [];
  for (let i = 0; i < 260; i++) {
    blobs.push({ x: rngRange(rng, 0, 3200), y: rngRange(rng, 0, 3200), r: rngRange(rng, 60, 240), wet: rng() });
  }
  return blobs;
}
export function worldToScreen(state, x, y) {
  return {
    x: (x - state.camera.x) * VIEW_SCALE + 640,
    y: (y - state.camera.y) * VIEW_SCALE + 400,
  };
}
function onScreen(p, pad = 260) { return p.x > -pad && p.x < 1280 + pad && p.y > -pad && p.y < 800 + pad; }

function drawFigure(ctx, x, y, scale, coat, hat) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 30 * scale, 20 * scale, 7 * scale, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat; // coat
  ctx.beginPath(); ctx.roundRect(x - 13 * scale, y - 16 * scale, 26 * scale, 42 * scale, 10 * scale); ctx.fill();
  ctx.fillStyle = '#f2c79b'; // head
  ctx.beginPath(); ctx.arc(x, y - 28 * scale, 13 * scale, 0, 7); ctx.fill();
  ctx.fillStyle = hat; // wide tide hat
  ctx.beginPath(); ctx.ellipse(x, y - 36 * scale, 22 * scale, 7 * scale, 0, 0, 7); ctx.fill();
  ctx.fillRect(x - 10 * scale, y - 50 * scale, 20 * scale, 15 * scale);
}

function drawPlayer(ctx, state) {
  const p = worldToScreen(state, state.player.x, state.player.y);
  const bob = Math.sin(state.minute * 6) * 2;
  if (state.mode === 'cart') {
    // Sail-cart: two big wheels, mast, bright sail, cargo crates.
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(p.x - 52, p.y + 26); ctx.lineTo(p.x + 58, p.y + 26); ctx.stroke();
    for (const wx of [-44, 46]) {
      ctx.fillStyle = '#5b4128'; ctx.beginPath(); ctx.arc(p.x + wx, p.y + 34, 21, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8cf9a'; ctx.beginPath(); ctx.arc(p.x + wx, p.y + 34, 8, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(p.x - 40, p.y + 2, 34, 24); // cargo crate
    ctx.fillStyle = '#c98a4b'; ctx.fillRect(p.x - 36, p.y - 14, 26, 18);
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(p.x + 8, p.y + 26); ctx.lineTo(p.x + 8, p.y - 118); ctx.stroke();
    ctx.fillStyle = '#fff3d6'; // sail
    ctx.beginPath(); ctx.moveTo(p.x + 12, p.y - 116); ctx.lineTo(p.x + 12, p.y - 18);
    ctx.lineTo(p.x + 86, p.y - 18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff5d3a'; ctx.beginPath(); ctx.arc(p.x + 38, p.y - 58, 13, 0, 7); ctx.fill(); // sail mark
    drawFigure(ctx, p.x - 18, p.y - 6 + bob * 0.4, 0.95, '#ff5d3a', '#ffb84d');
  } else if (state.mode === 'skiff') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 30, 86, 16, 0, 0, 7); ctx.fill(); // wake
    ctx.fillStyle = '#7a4a26'; // hull
    ctx.beginPath();
    ctx.moveTo(p.x - 82, p.y + 6); ctx.lineTo(p.x + 88, p.y + 6); ctx.lineTo(p.x + 58, p.y + 34);
    ctx.lineTo(p.x - 52, p.y + 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a06a38'; ctx.fillRect(p.x - 58, p.y - 8, 116, 16);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(p.x + 22, p.y - 26, 30, 20); // cargo
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(p.x - 6, p.y); ctx.lineTo(p.x - 6, p.y - 96); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.moveTo(p.x - 2, p.y - 94); ctx.lineTo(p.x - 2, p.y - 14); ctx.lineTo(p.x + 62, p.y - 14); ctx.closePath(); ctx.fill();
    drawFigure(ctx, p.x - 34, p.y - 14 + bob * 0.4, 0.95, '#ff5d3a', '#ffb84d');
  } else {
    drawFigure(ctx, p.x, p.y + bob, 1.25, '#ff5d3a', '#ffb84d');
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(p.x + 16, p.y - 8 + bob, 20, 24); // satchel
  }
  // Name tag so the character reads at contact-sheet size.
  ctx.font = 'bold 17px system-ui, sans-serif';
  const label = `WREN · ${state.mode.toUpperCase()}`;
  const w = ctx.measureText(label).width + 20;
  ctx.fillStyle = 'rgba(8,32,38,0.9)';
  ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - 158, w, 28, 8); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillText(label, p.x - w / 2 + 10, p.y - 138);
}

export function drawWorld(ctx, state) {
  const height = tideHeightAt(state.minute);
  const dusk = state.dusk;
  // Sky-tinted sea/flat base; dusk turns it violet, high tide deepens blue.
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  if (dusk) { grad.addColorStop(0, '#3d2b5c'); grad.addColorStop(0.5, '#7a4a6e'); grad.addColorStop(1, '#2c4a6e'); }
  else if (height > 0.5) { grad.addColorStop(0, '#7fc4d8'); grad.addColorStop(1, '#4a9ec4'); }
  else { grad.addColorStop(0, '#cfe0c8'); grad.addColorStop(1, '#a8c8a0'); }
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);

  // Wet mudflat blobs (darker = wetter = slower cart ground).
  for (const b of state.blobs) {
    const p = worldToScreen(state, b.x, b.y);
    if (!onScreen(p, b.r)) continue;
    ctx.fillStyle = dusk
      ? `rgba(70,52,96,${0.25 + b.wet * 0.3})`
      : b.wet > 0.6 ? 'rgba(120,140,110,0.55)' : 'rgba(196,205,160,0.6)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, b.r * VIEW_SCALE, b.r * VIEW_SCALE * 0.62, b.wet * 3, 0, 7); ctx.fill();
  }
  // Rising water sheet over the low flat.
  if (height > -0.4) {
    ctx.fillStyle = `rgba(43,140,190,${Math.min(0.42, (height + 0.4) * 0.24)})`;
    ctx.fillRect(0, 0, 1280, 800);
  }
  // Channels (skiff water, always wet).
  ctx.strokeStyle = dusk ? '#2c5a8e' : '#1b7fb8'; ctx.lineCap = 'round';
  ctx.lineWidth = 46;
  for (const ch of state.world.channels) {
    ctx.beginPath();
    ch.pts.forEach(([x, y], i) => {
      const p = worldToScreen(state, x, y);
      i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
    });
    ctx.stroke();
  }
  // Causeways: sand ribbon, foam edge when flooding, red wash when drowned.
  for (const c of state.world.causeways) {
    const win = causewayWindow(c, state.minute);
    const selected = state.routes?.[state.selectedRoute]?.causeway.id === c.id;
    const pts = [];
    for (let i = 0; i <= 20; i++) pts.push(worldToScreen(state, ...Object.values(causewayPoint(c, state.world.villages, i / 20))));
    if (!pts.some(p => onScreen(p))) continue;
    const trace = () => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); };
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = selected ? 30 : 22; trace(); // foam edge
    ctx.strokeStyle = win.open ? '#ecd9a8' : '#b98a7a'; ctx.lineWidth = selected ? 22 : 15; trace();
    if (selected) { ctx.strokeStyle = '#ffb84d'; ctx.lineWidth = 5; ctx.setLineDash([16, 12]); trace(); ctx.setLineDash([]); }
    const mid = pts[10];
    const nearPlayer = Math.hypot(mid.x - 640, mid.y - 400) < 430;
    if (onScreen(mid, 60) && (selected || nearPlayer)) {
      ctx.font = 'bold 15px system-ui, sans-serif';
      const label = `${c.name} · ${win.label}`;
      const w = ctx.measureText(label).width + 16;
      ctx.fillStyle = win.open ? 'rgba(8,60,44,0.88)' : 'rgba(120,30,20,0.9)';
      ctx.beginPath(); ctx.roundRect(mid.x - w / 2, mid.y - 34, w, 24, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(label, mid.x - w / 2 + 8, mid.y - 17);
    }
  }
  // Tide-posts: 720 of them (20 per causeway), drawn slim so the dense
  // survey line reads as a dotted road edge; staked ones fly a flag and
  // stay surveyed between tides.
  for (const post of state.world.posts) {
    const p = worldToScreen(state, post.x, post.y);
    if (!onScreen(p, 30)) continue;
    ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 22); ctx.stroke();
    if (post.staked) {
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 22); ctx.lineTo(p.x + 13, p.y - 17); ctx.lineTo(p.x, p.y - 12); ctx.fill();
    }
  }
  // Villages: island, houses, lamp glow or darkness, name.
  for (const v of state.world.villages) {
    const p = worldToScreen(state, v.x, v.y);
    if (!onScreen(p, 240)) continue;
    const r = v.radius * VIEW_SCALE;
    ctx.fillStyle = dusk ? '#4a5a4e' : '#6fae62';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.78, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 5; ctx.stroke();
    const rng = mulberry32(hashSeed(v.name));
    for (let i = 0; i < 9; i++) {
      const hx = p.x + rngRange(rng, -r * 0.62, r * 0.62);
      const hy = p.y + rngRange(rng, -r * 0.45, r * 0.45);
      ctx.fillStyle = ['#fff3d6', '#ffd9b0', '#f7e8ff'][i % 3];
      ctx.fillRect(hx - 13, hy - 10, 26, 20);
      ctx.fillStyle = '#b5522f';
      ctx.beginPath(); ctx.moveTo(hx - 16, hy - 10); ctx.lineTo(hx, hy - 26); ctx.lineTo(hx + 16, hy - 10); ctx.fill();
    }
    if (v.lampLit) {
      const glow = ctx.createRadialGradient(p.x, p.y - 30, 4, p.x, p.y - 30, 90);
      glow.addColorStop(0, 'rgba(255,220,130,0.85)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y - 30, 90, 0, 7); ctx.fill();
    }
    ctx.font = 'bold 22px system-ui, sans-serif';
    const label = `${v.name} · trust ${v.trust}${v.lampLit ? '' : ' · LAMP DARK'}`;
    const w = ctx.measureText(label).width + 22;
    ctx.fillStyle = 'rgba(8,32,38,0.9)';
    ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - r * 0.78 - 44, w, 32, 9); ctx.fill();
    ctx.fillStyle = v.lampLit ? '#ffe9a8' : '#ff9d8a';
    ctx.fillText(label, p.x - w / 2 + 11, p.y - r * 0.78 - 21);
    // Villagers waiting on the island edge.
    const coats = ['#2e7db8', '#7d4ab8', '#2e9e6e', '#c46a1e'];
    for (let i = 0; i < 4; i++) {
      drawFigure(ctx, p.x - 54 + i * 36, p.y + r * 0.42, 0.72, coats[(i + v.id) % 4], '#f2e3c8');
    }
  }
  // Landmarks last so silhouettes stand over the flat.
  for (const mark of state.world.landmarks) {
    const p = worldToScreen(state, mark.x, mark.y);
    if (!onScreen(p, 160)) continue;
    drawLandmark(ctx, mark, p.x, p.y, 1, dusk);
  }
  drawPlayer(ctx, state);
  if (dusk) { // low sun band
    const sun = ctx.createRadialGradient(1080, 150, 10, 1080, 150, 340);
    sun.addColorStop(0, 'rgba(255,170,90,0.75)'); sun.addColorStop(1, 'rgba(255,170,90,0)');
    ctx.fillStyle = sun; ctx.fillRect(0, 0, 1280, 800);
  }
}
