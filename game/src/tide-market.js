// Tide market: when the flood cuts a village off, what it cannot make
// doubles in price and what it cannot sell rots. Prices are read off the
// same tide height that drowns the roads, so the market is the tide
// wearing a second hat — carry against the flood, sell into scarcity.
export function tidePrice(baseSalt, tideM, isolated) {
  const scarcity = isolated ? 2.1 : 1 + Math.max(0, tideM - 1) * 0.35;
  return Math.round(baseSalt * scarcity);
}
export function marketBoard(world, tideM) {
  const goods = [["lamp oil", 12], ["quinine", 30], ["seed barley", 8], ["salt", 5]];
  return goods.map(([name, base], i) => ({
    name, price: tidePrice(base, tideM, i === 1),
    note: i === 1 ? "cut off: price doubles" : tideM > 1.4 ? "flood premium" : "ebb price",
  }));
}
export function windKnots(minute) {
  return Math.round(9 + 7 * Math.sin(minute / 23) + 3 * Math.cos(minute / 7));
}
