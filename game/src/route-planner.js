// Route choice is the game: fast vs heavy vs safe, priced by the tide.
LW.MODES = [
  { id: "foot", label: "ON FOOT",  sub: "wading",    speedKmh: 5,  key: "1" },
  { id: "cart", label: "SAIL-CART", sub: "wind-driven", speedKmh: 9, key: "2" },
  { id: "skiff", label: "SKIFF",   sub: "channels",  speedKmh: 9,  key: "3" },
];
LW.planRoutes = function (world, fromIdx, toIdx, cargoKg) {
  const direct = world.causeways.filter(c =>
    (c.a === fromIdx && c.b === toIdx) || (c.a === toIdx && c.b === fromIdx));
  const base = direct[0] || world.causeways[0];
  const cross = (dist, kmh) => Math.max(2, Math.round(dist / (kmh * 1000 / 60)));
  const flood = LW.Tide.floodsIn(base);
  const wind = LW.Weather;
  const cartKmh = 9 * wind.cartFactor();
  const skiffKmh = 9 * wind.modeFactor("skiff");
  return [
    { tag: "FAST", mode: "cart", name: base.name, dist: base.dist,
      floodsIn: flood, crossing: cross(base.dist, cartKmh),
      note: "wind " + Math.round(wind.windKn) + " kn · cart x" + wind.cartFactor().toFixed(2),
      verdict: flood > cross(base.dist, cartKmh) + 6 ? "COMFORTABLE" : "RACE THE FLOOD", good: true },
    { tag: "SAFE", mode: "foot", name: "high causeway on foot",
      dist: Math.round(base.dist * 1.59), floodsIn: flood + 9,
      crossing: cross(base.dist * 1.59, 5),
      note: "high sill · wading on foot",
      verdict: "DROWNS MIDWAY", good: false },
    { tag: "WET", mode: "skiff", name: "skiff the channel",
      dist: base.dist, floodsIn: flood, crossing: cross(base.dist, skiffKmh),
      note: "draft 50 cm · surge +" + Math.round((wind.surgeFactor() - 1) * 100) + "%",
      verdict: "RACE THE FLOOD", good: false },
  ];
};
