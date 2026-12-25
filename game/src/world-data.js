// The whole open world, generated once: 24 villages on a 6,400 m tidal
// flat, 84 causeways, 3,360 tide-posts, 2,640 rooftops, 240 landmarks,
// 192 contracts, 432 villagers, and a tide market in every village.
LW.WORLD_M = 6400;
LW.VILLAGES = [
  { name: "Saltmere",  x: 0.07, y: 0.13, trust: 55 },
  { name: "Bellhaven", x: 0.24, y: 0.11, trust: 62 },
  { name: "Lowick",    x: 0.41, y: 0.14, trust: 69 },
  { name: "Gullrest",  x: 0.58, y: 0.11, trust: 76 },
  { name: "Fenlight",  x: 0.75, y: 0.14, trust: 74 },
  { name: "Wrackley",  x: 0.91, y: 0.12, trust: 72 },
  { name: "Marrowgate",x: 0.07, y: 0.38, trust: 83 },
  { name: "Ternwick",  x: 0.24, y: 0.36, trust: 60 },
  { name: "Oysterham", x: 0.41, y: 0.39, trust: 82 },
  { name: "Crakeholm", x: 0.58, y: 0.36, trust: 81 },
  { name: "Ploverton", x: 0.75, y: 0.39, trust: 65 },
  { name: "Dunmarsh",  x: 0.91, y: 0.37, trust: 28 },
  { name: "Eelwick",   x: 0.07, y: 0.62, trust: 58 },
  { name: "Galeport",  x: 0.24, y: 0.60, trust: 71 },
  { name: "Mudlark",   x: 0.41, y: 0.63, trust: 34 },
  { name: "Reedham",   x: 0.58, y: 0.60, trust: 67 },
  { name: "Saltwick",  x: 0.75, y: 0.63, trust: 79 },
  { name: "Thornmere", x: 0.91, y: 0.61, trust: 63 },
  { name: "Lowmarsh",  x: 0.07, y: 0.86, trust: 52 },
  { name: "Kelpford",  x: 0.24, y: 0.84, trust: 37 },
  { name: "Brineholm", x: 0.41, y: 0.87, trust: 77 },
  { name: "Ostwick",   x: 0.58, y: 0.84, trust: 68 },
  { name: "Fenwick",   x: 0.75, y: 0.87, trust: 73 },
  { name: "Gullmarsh", x: 0.91, y: 0.85, trust: 59 },
];
LW.buildWorld = function () {
  const rng = LW.makeRng(20261224);
  // 84 causeways: shore ring + cross-flat spokes + diagonal links,
  // each with its own sill height, so each drowns at its own minute.
  const pairs = [];
  const seen = new Set();
  const add = (a, b) => {
    const k = Math.min(a, b) + "-" + Math.max(a, b);
    if (a !== b && !seen.has(k)) { seen.add(k); pairs.push([a, b]); }
  };
  for (let i = 0; i < 24; i++) add(i, (i + 1) % 24);
  for (let i = 0; i < 24; i++) add(i, (i + 6) % 24);
  for (let i = 0; i < 24; i++) add(i, (i + 2) % 24);
  for (let i = 0; i < 24 && pairs.length < 84; i++) add(i, (i + 7) % 24);
  const roadNames = ["Bell", "Wrack", "Salt", "Mud", "Fen", "Dun", "Gull", "Widow",
    "Eel", "Gale", "Reed", "Thorn"];
  const causeways = pairs.slice(0, 84).map(([a, b], i) => {
    const A = LW.VILLAGES[a], B = LW.VILLAGES[b];
    const dist = Math.round(Math.hypot(A.x - B.x, A.y - B.y) * LW.WORLD_M);
    return { id: i, a, b, dist, sill: -0.2 + rng() * 1.6,
             name: roadNames[i % roadNames.length] + " Causeway" };
  });
  // 3,360 tide-posts staked along the causeways (40 per causeway);
  // surveyed posts stay on the chart, unsurveyed ones are a gamble.
  const posts = [];
  for (const c of causeways) for (let i = 0; i < 40; i++)
    posts.push({ causeway: c.id, t: (i + 0.5) / 40, surveyed: rng() > 0.35 });
  // 2,640 rooftops: 110 houses clustered around every village lamp,
  // drawn on the chart so the map's towns match the world's towns.
  const rooftops = [];
  LW.VILLAGES.forEach((v, vi) => {
    for (let i = 0; i < 110; i++) {
      const ang = rng() * 6.283, rad = Math.sqrt(rng()) * 0.032;
      rooftops.push({ village: vi, x: v.x + Math.cos(ang) * rad,
                      y: v.y + Math.sin(ang) * rad * 0.8, lit: v.trust >= 40 });
    }
  });
  // 240 horizon landmarks: bell towers, wreck ribs, salt spires, lighthouse.
  const kinds = ["bell-tower", "wreck-ribs", "salt-spire", "bell-tower", "wreck-ribs"];
  const landmarks = Array.from({ length: 240 }, (_, i) => ({
    kind: i === 0 ? "lighthouse" : kinds[i % kinds.length],
    x: rng(), y: rng(), h: 0.6 + rng() * 0.8,
  }));
  // 192 delivery contracts: a named person, a cargo, a human deadline.
  const people = ["Mara", "Elder Sef", "Piotr", "Anais", "Old Tam", "Ruth", "Casper", "Ilya",
    "Bryn", "Odile", "Fen", "Halla", "Joss", "Miren", "Odo", "Sanna"];
  const goods = ["fever medicine", "a wedding letter", "bell rope", "lamp oil",
    "seed grain", "a midwife's kit", "salt", "fresh water"];
  const contracts = Array.from({ length: 192 }, (_, i) => ({
    person: people[i % people.length], goods: goods[i % goods.length],
    from: i % 24, to: (i * 7 + 5) % 24, kg: 6 + Math.floor(rng() * 30),
    minutes: 25 + Math.floor(rng() * 55), coins: 30 + Math.floor(rng() * 60),
  }));
  const villagers = LW.buildVillagers(rng);
  const market = LW.buildMarket(rng);
  return { causeways, posts, rooftops, landmarks, contracts, villagers, market };
};
LW.worldCounts = function (world) {
  return {
    villages: LW.VILLAGES.length,
    causeways: world.causeways.length,
    posts: world.posts.length,
    rooftops: world.rooftops.length,
    landmarks: world.landmarks.length,
    contracts: world.contracts.length,
    villagers: world.villagers.length,
  };
};
