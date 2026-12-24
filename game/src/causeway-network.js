// Procedural-but-seeded world: 3,200m x 3,200m, 12 villages, 36 causeways,
// 720 tide-posts (20 surveyed posts along every causeway). The counts are
// generated, not claimed.
import { mulberry32, hashSeed, rngRange, dist } from './seeded-rng.js';

export const WORLD_METRES = 3200;
export const VILLAGE_COUNT = 12;
export const CAUSEWAY_COUNT = 36;
export const TIDE_POST_COUNT = 720;

const VILLAGE_DEFS = [
  ['Saltmere', 420, 520], ['Bellhaven', 1180, 380], ['Lowick', 1960, 460], ['Gullrest', 2760, 560],
  ['Marrowgate', 560, 1280], ['Ternwick', 1320, 1160], ['Oysterham', 2080, 1240], ['Fenlight', 2820, 1360],
  ['Crakeholm', 480, 2160], ['Dunmarsh', 1240, 2260], ['Ploverton', 2040, 2140], ['Wrackley', 2740, 2320],
];
const CAUSEWAY_WORDS = ['Widow', 'Salt', 'Bell', 'Gull', 'Mud', 'Lantern', 'Oyster', 'Fen', 'Crake', 'Dun', 'Plover', 'Wrack'];

export function generateVillages() {
  return VILLAGE_DEFS.map(([name, x, y], i) => ({
    id: i, name, x, y, radius: 150 + (i % 4) * 18,
    lampLit: true, trust: 55 + ((i * 7) % 30), debt: 0, missed: 0, delivered: 0,
  }));
}

export function generateCauseways(villages) {
  const pairs = [];
  for (let i = 0; i < villages.length; i++) {
    for (let j = i + 1; j < villages.length; j++) {
      pairs.push({ a: i, b: j, d: dist(villages[i].x, villages[i].y, villages[j].x, villages[j].y) });
    }
  }
  pairs.sort((p, q) => p.d - q.d);
  // Greedily take short links, but cap degree so the network stays a choice,
  // then top up with longer daring crossings until exactly 36 exist.
  const degree = new Array(villages.length).fill(0);
  const chosen = [];
  for (const p of pairs) {
    if (chosen.length >= CAUSEWAY_COUNT) break;
    if (degree[p.a] >= 7 || degree[p.b] >= 7) continue;
    chosen.push(p); degree[p.a]++; degree[p.b]++;
  }
  const rng = mulberry32(hashSeed('lowwater-causeways'));
  return chosen.map((p, i) => {
    const va = villages[p.a], vb = villages[p.b];
    // Slight bow so roads curve like real tidal causeways.
    const mx = (va.x + vb.x) / 2 + rngRange(rng, -130, 130);
    const my = (va.y + vb.y) / 2 + rngRange(rng, -130, 130);
    return {
      id: i, a: p.a, b: p.b, mx, my,
      name: `${CAUSEWAY_WORDS[i % CAUSEWAY_WORDS.length]} Causeway`,
      lengthM: Math.round(p.d * 1.08),
      sill: Math.round(rngRange(rng, -0.9, 1.15) * 100) / 100, // metres; low sill floods first
      surveyed: i % 3 === 0,
    };
  });
}

export function causewayPoint(c, villages, t) {
  const va = villages[c.a], vb = villages[c.b];
  const u = 1 - t;
  return {
    x: u * u * va.x + 2 * u * t * c.mx + t * t * vb.x,
    y: u * u * va.y + 2 * u * t * c.my + t * t * vb.y,
  };
}

export function generateTidePosts(causeways, villages) {
  const rng = mulberry32(hashSeed('lowwater-posts'));
  const posts = [];
  // 720 posts / 36 causeways = 20 posts per causeway, spread evenly along
  // each road so the denser survey line stays readable instead of clumping.
  const perCauseway = Math.ceil(TIDE_POST_COUNT / causeways.length);
  for (let i = 0; i < TIDE_POST_COUNT; i++) {
    const c = causeways[i % causeways.length];
    const slot = Math.floor(i / causeways.length);
    const t = 0.04 + 0.92 * ((slot + 0.15 + rng() * 0.7) / perCauseway);
    const p = causewayPoint(c, villages, Math.min(0.97, t));
    posts.push({
      id: i, x: p.x + rngRange(rng, -16, 16), y: p.y + rngRange(rng, -16, 16),
      causewayId: c.id, staked: i % 4 === 0, heightM: 2 + (i % 3),
    });
  }
  return posts;
}

export function generateChannels() {
  // Deep-water channels the skiff can use when the roads are gone.
  return [
    { name: 'Main Channel', pts: [[0, 900], [700, 820], [1400, 900], [2200, 800], [3200, 920]] },
    { name: 'South Gut', pts: [[0, 2620], [800, 2500], [1600, 2680], [2400, 2540], [3200, 2660]] },
    { name: 'Bell Reach', pts: [[1500, 0], [1580, 800], [1460, 1700], [1600, 2500], [1520, 3200]] },
    { name: 'Wrack Cut', pts: [[300, 3200], [900, 2400], [700, 1500], [1100, 600], [900, 0]] },
  ];
}

export function nearestVillage(villages, x, y) {
  let best = villages[0], bd = Infinity;
  for (const v of villages) { const d = dist(x, y, v.x, v.y); if (d < bd) { bd = d; best = v; } }
  return { village: best, distanceM: Math.round(bd) };
}
