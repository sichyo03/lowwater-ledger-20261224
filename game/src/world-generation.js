// Seeded generation of the whole tidal world. Every headline number in the
// HUD is the length of an array built here — nothing is decorative text.
export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const WORLD_M = 6400;
const VILLAGE_NAMES = [
  "Saltmere", "Gullwick", "Low Fenwick", "Brineholme", "Eelgrass", "Tern's Rest",
  "Mudlark", "Cockle Strand", "Greywater", "Lampfall", "Siltbourne", "Wrackford",
  "Oyster Reach", "Fenlight", "Harbourless", "Crabapple Cay", "Dunlin", "Reedham",
  "Saltpans", "Bellwater", "Kittiwake", "Marshgate", "Pale Anchor", "Wren's Hollow",
  "Heronwick", "Sedgeholm", "Tidepenny", "Whelkstrand", "Ambermere", "Curlew Point",
  "Brinegate", "Mussel Bank", "Paleford", "Fogbell", "Knotgrass", "Lantern Cay",
  "Widow's Causeway", "Salt Chapel", "Eelwick", "Gannet Rock", "Low Bell", "Prawn Market",
  "Silt Abbey", "Cocklewick", "Harbour of Bells", "Mudspire", "Ternwick", "Last Lantern",
];
const FIRST = ["Mara", "Tomas", "Ilsa", "Fen", "Odile", "Bram", "Sella", "Corin", "Anya", "Pell", "Runa", "Hob", "Mireille", "Joss", "Tilda", "Emric", "Noor", "Cas", "Willa", "Dain", "Sorrel", "Ivo", "Petra", "Lio"];
const LAST = ["Vane", "Ostrander", "Mire", "Calloway", "Brine", "Holloway", "Tern", "Salt", "Fenwick", "Marlowe", "Quill", "Anchor", "Reed", "Gull", "Pale", "Wrack", "Silt", "Lamp"];
const CARGO = ["fever medicine", "insulin vials", "a birth letter", "lamp oil", "seed barley", "a wedding ring", "quinine", "spectacles", "a tide chart", "antivenom", "wool blankets", "a christening cup"];
const LANDMARK_TYPES = ["wreck ribs", "salt spire", "bell buoy", "drowned chapel", "oyster bed", "standing stone", "channel marker", "abandoned weir", "gull colony", "peat cutting"];

export function generateWorld(seed = 20261224) {
  const rand = mulberry(seed);
  // 48 villages, rejection-sampled so the map is organic, never a grid.
  const villages = [];
  let guard = 0;
  while (villages.length < 48 && guard++ < 60000) {
    const x = 420 + rand() * (WORLD_M - 840);
    const y = 420 + rand() * (WORLD_M - 840);
    if (villages.every((v) => Math.hypot(v.x - x, v.y - y) > 610)) {
      const i = villages.length;
      villages.push({
        id: i, name: VILLAGE_NAMES[i], x, y,
        houses: 9 + Math.floor(rand() * 14),
        hue: rand(), trust: 42 + Math.floor(rand() * 55),
        lampLit: rand() > 0.22, debt: Math.floor(rand() * 9),
        bell: rand() > 0.45, seed: Math.floor(rand() * 1e9),
      });
    }
  }
  // 192 causeways: nearest-neighbour web first, then longer salt roads
  // to a village's near neighbours, so the chart stays a legible web.
  const seen = new Set(); const causeways = [];
  const addRoad = (a, b) => {
    const key = Math.min(a, b) + "-" + Math.max(a, b);
    if (a === b || seen.has(key) || causeways.length >= 192) return;
    seen.add(key);
    const A = villages[a], B = villages[b];
    const dist = Math.hypot(A.x - B.x, A.y - B.y);
    causeways.push({
      id: causeways.length, a, b,
      sill: 0.25 + rand() * 2.15,               // metres of tide that drown it
      lengthM: Math.round(dist * (1.08 + rand() * 0.22)),
      bend: (rand() - 0.5) * dist * 0.34,       // curved, hand-laid paths
      posts: 40,
    });
  };
  const nearest = villages.map((v, i) =>
    villages.map((w, j) => [Math.hypot(v.x - w.x, v.y - w.y), j])
      .filter(([, j]) => j !== i).sort((p, q) => p[0] - q[0]).map(([, j]) => j));
  nearest.forEach((list, i) => list.slice(0, 6).forEach((j) => addRoad(i, j)));
  guard = 0;
  while (causeways.length < 192 && guard++ < 20000) {
    const a = Math.floor(rand() * villages.length);
    // longer salt roads, but still to one of the ten nearest villages
    addRoad(a, nearest[a][Math.floor(rand() * 10)]);
  }
  // 7,680 tide-posts: 40 per causeway, each with its own painted flood band.
  const posts = [];
  for (const c of causeways) {
    for (let k = 0; k < c.posts; k++) {
      posts.push({ road: c.id, t: k / (c.posts - 1), band: c.sill + (rand() - 0.5) * 0.12 });
    }
  }
  const villagers = [];
  for (let i = 0; i < 864; i++) {
    villagers.push({
      name: FIRST[Math.floor(rand() * FIRST.length)] + " " + LAST[Math.floor(rand() * LAST.length)],
      village: i % villages.length, coat: rand(), age: 6 + Math.floor(rand() * 78),
    });
  }
  const contracts = [];
  for (let i = 0; i < 384; i++) {
    const from = Math.floor(rand() * villages.length);
    let to = Math.floor(rand() * villages.length);
    if (to === from) to = (to + 1) % villages.length;
    contracts.push({
      id: i, from, to, cargo: CARGO[Math.floor(rand() * CARGO.length)],
      kg: Math.round((2 + rand() * 26) * 10) / 10,
      person: villagers[Math.floor(rand() * villagers.length)].name,
      windowMin: 35 + Math.floor(rand() * 150), pay: 4 + Math.floor(rand() * 40),
    });
  }
  const landmarks = [];
  for (let i = 0; i < 480; i++) {
    landmarks.push({
      type: LANDMARK_TYPES[i % LANDMARK_TYPES.length],
      x: rand() * WORLD_M, y: rand() * WORLD_M, size: 0.6 + rand() * 1.6,
    });
  }
  const stranded = [];
  for (let i = 0; i < 96; i++) {
    const road = causeways[Math.floor(rand() * causeways.length)];
    stranded.push({ id: i, road: road.id, t: 0.15 + rand() * 0.7,
      name: villagers[Math.floor(rand() * villagers.length)].name,
      lanternMin: 8 + Math.floor(rand() * 52), rescued: false });
  }
  return { villages, causeways, posts, villagers, contracts, landmarks, stranded, tides: 12, sizeM: WORLD_M };
}
export function roadCurve(c, villages) {
  const A = villages[c.a], B = villages[c.b];
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
  return { A, B, cx: mx - (dy / len) * c.bend, cy: my + (dx / len) * c.bend };
}
