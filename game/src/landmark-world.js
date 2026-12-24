// Horizon landmarks: you navigate by silhouette, not by minimap alone.
// 60 in total: a bell tower (or lighthouse) for each of the 12 villages,
// plus 48 wild silhouettes — 24 wreck ribs and 24 salt spires — spread on
// a jittered grid so the horizon is dense everywhere without clumping.
import { mulberry32, hashSeed, rngRange, dist } from './seeded-rng.js';

export const LANDMARK_COUNT = 60;
export const WILD_LANDMARK_COUNT = 48;

const WRECK_NAMES = ['Wreck of the Amaranth', 'Widow Ribs', 'Gull Roost Wreck', 'The Drowned Cart', 'Marrow Hulk', 'Lantern Wreck'];
const SPIRE_NAMES = ['Salt Spires', 'White Teeth', 'Fenlight Spires', 'The Salt Choir', 'Plover Spires', 'Crake Spires'];

export function generateLandmarks(villages) {
  const rng = mulberry32(hashSeed('lowwater-landmarks'));
  const marks = [];
  villages.forEach((v, i) => {
    marks.push({ kind: i === 1 ? 'lighthouse' : 'bell-tower', x: v.x + 128, y: v.y - 30, name: `${v.name} ${i === 1 ? 'Lighthouse' : 'Bell Tower'}`, tall: 3 });
  });
  // 8 x 6 jittered grid over the 3,200m flat; wreck ribs and salt spires
  // alternate like a chessboard so both silhouettes cover the whole map.
  let wrecks = 0, spires = 0;
  for (let i = 0; i < WILD_LANDMARK_COUNT; i++) {
    const col = i % 8, row = Math.floor(i / 8);
    const kind = (col + row) % 2 === 0 ? 'wreck-ribs' : 'salt-spire';
    let x = 0, y = 0;
    for (let attempt = 0; attempt < 24; attempt++) {
      x = 200 + col * 400 + rngRange(rng, -110, 110);
      y = 267 + row * 533 + rngRange(rng, -140, 140);
      // Keep wild silhouettes clear of village islands and each other so
      // labels and towers stay legible at contact-sheet size.
      const clearOfVillages = villages.every(v => dist(x, y, v.x, v.y) > 250);
      const clearOfMarks = marks.every(m => dist(x, y, m.x, m.y) > 210);
      if (clearOfVillages && clearOfMarks) break;
    }
    marks.push({
      kind, x, y,
      name: kind === 'wreck-ribs' ? WRECK_NAMES[wrecks++ % WRECK_NAMES.length] : SPIRE_NAMES[spires++ % SPIRE_NAMES.length],
      tall: kind === 'salt-spire' ? 2 : 1,
    });
  }
  return marks; // 12 village towers + 48 wild landmarks = 60 horizon silhouettes
}
export function drawLandmark(ctx, mark, sx, sy, scale, dusk) {
  const h = (46 + mark.tall * 26) * scale;
  ctx.save();
  ctx.translate(sx, sy);
  if (mark.kind === 'bell-tower' || mark.kind === 'lighthouse') {
    ctx.fillStyle = dusk ? '#2b2340' : '#5b4a68';
    ctx.fillRect(-11 * scale, -h, 22 * scale, h);
    ctx.fillStyle = '#ffb84d';
    ctx.beginPath(); ctx.moveTo(-16 * scale, -h); ctx.lineTo(0, -h - 22 * scale); ctx.lineTo(16 * scale, -h); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(0, -h + 14 * scale, 7 * scale, 0, 7); ctx.fill(); // lamp / bell glow
  } else if (mark.kind === 'wreck-ribs') {
    ctx.strokeStyle = dusk ? '#241c33' : '#4a3b2c';
    ctx.lineWidth = 7 * scale;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(i * 16 * scale, 0, 34 * scale, Math.PI, Math.PI * 2); ctx.stroke();
    }
  } else {
    ctx.fillStyle = dusk ? '#3a2f52' : '#e8e2d4';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 20 * scale - 10 * scale, 0); ctx.lineTo(i * 20 * scale, -h * (1 - Math.abs(i) * 0.3));
      ctx.lineTo(i * 20 * scale + 10 * scale, 0); ctx.fill();
    }
  }
  ctx.restore();
}
