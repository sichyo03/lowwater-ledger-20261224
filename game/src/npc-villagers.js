// 432 named villagers (18 per village) who walk their home streets,
// carry a need the tide can starve, and gather at the lamp when their
// village is cut off. Movement and needs update in the live loop.
LW.buildVillagers = function (rng) {
  const first = ["Mara", "Sef", "Piotr", "Anais", "Tam", "Ruth", "Casper", "Ilya",
    "Bryn", "Odile", "Fen", "Halla", "Joss", "Miren", "Odo", "Sanna", "Tove", "Wick"];
  const needs = ["fever medicine", "lamp oil", "seed grain", "bell rope",
    "a wedding letter", "a midwife's kit", "salt", "fresh water"];
  const coats = ["#7a5aa0", "#2e7d8f", "#c2692e", "#4a7d4f", "#a03a4a", "#3a5a8f"];
  const villagers = [];
  LW.VILLAGES.forEach((v, vi) => {
    for (let i = 0; i < 18; i++) {
      villagers.push({
        name: first[(vi * 7 + i) % first.length],
        village: vi,
        need: needs[(vi + i * 3) % needs.length],
        urgency: 20 + Math.floor(rng() * 75),
        coat: coats[(vi + i) % coats.length],
        // home-street position in world fractions, plus a walk phase
        x: v.x + (rng() - 0.5) * 0.05,
        y: v.y + (rng() - 0.5) * 0.05,
        phase: rng() * 6.28,
        speed: 0.4 + rng() * 0.9,
      });
    }
  });
  return villagers;
};
// Villagers pace a small street loop; when the tide cuts their village
// off (every causeway drowned) they stop and cluster at the lamp.
LW.updateVillagers = function (villagers, world, dtMin, t) {
  const cutOff = LW.VILLAGES.map((v, vi) =>
    !world.causeways.some(c =>
      (c.a === vi || c.b === vi) && LW.Tide.floodsIn(c) > 0));
  for (const p of villagers) {
    const home = LW.VILLAGES[p.village];
    if (cutOff[p.village]) {
      p.x += (home.x - p.x) * 0.02;
      p.y += (home.y - p.y) * 0.02;
      p.urgency = Math.min(100, p.urgency + dtMin * 0.6);
    } else {
      p.x = home.x + Math.sin(t * p.speed + p.phase) * 0.028;
      p.y = home.y + Math.cos(t * p.speed * 0.8 + p.phase) * 0.020;
      p.urgency = Math.max(5, p.urgency - dtMin * 0.15);
    }
  }
  return cutOff;
};
LW.urgentVillagers = function (villagers, n) {
  return [...villagers].sort((a, b) => b.urgency - a.urgency).slice(0, n);
};

// The village crowd on screen: this village's 18 villagers at street
// scale, walking their loop, so shot 3 shows people, not icons.
LW.drawCrowd = function (ctx, villagers, villageIdx, cx, groundY, t) {
  const mine = villagers.filter(p => p.village === villageIdx);
  mine.forEach((p, i) => {
    const row = i % 3, col = Math.floor(i / 3);
    const walk = Math.sin(t * p.speed * 2 + p.phase) * 16;
    const x = cx + (col - 2.5) * 52 + walk;
    const y = groundY - row * 26 + Math.abs(Math.sin(t * 3 + p.phase)) * 3;
    LW.drawNpc(ctx, x, y, 0.42 - row * 0.06, p.coat);
  });
  return mine.length;
};
