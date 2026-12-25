// Tide market: every village prices six goods, and the price moves
// with the water. A drowning village pays famine prices for medicine;
// a village the flood just reopened is cheap. Delivery rewards read
// these prices, so route choice is also a trading decision.
LW.GOODS = ["fever medicine", "lamp oil", "seed grain", "bell rope", "salt", "fresh water"];
LW.buildMarket = function (rng) {
  // base price per village per good, seeded so the chart is stable
  return LW.VILLAGES.map(() =>
    LW.GOODS.map(() => 8 + Math.floor(rng() * 22)));
};
// Live price: base x isolation x trust. Isolation grows as the tide
// rises and as wind surge closes the roads early.
LW.marketPrice = function (world, market, villageIdx, goodIdx) {
  const open = world.causeways.filter(c =>
    (c.a === villageIdx || c.b === villageIdx) && LW.Tide.floodsIn(c) > 0).length;
  const isolation = open === 0 ? 2.6 : open === 1 ? 1.7 : open === 2 ? 1.25 : 1.0;
  const trust = LW.VILLAGES[villageIdx].trust;
  const trustFactor = trust < 40 ? 1.35 : trust > 75 ? 0.9 : 1.0;
  return Math.round(market[villageIdx][goodIdx] * isolation * trustFactor);
};
LW.marketRows = function (world, market, villageIdx) {
  return LW.GOODS.map((good, gi) => ({
    good,
    price: LW.marketPrice(world, market, villageIdx, gi),
    base: market[villageIdx][gi],
  })).sort((a, b) => b.price - a.price);
};
// What a delivery actually pays right now, at today's drowning price.
LW.deliveryReward = function (world, market, contract) {
  const gi = Math.max(0, LW.GOODS.indexOf(contract.goods));
  const unit = LW.marketPrice(world, market, contract.to, gi);
  return unit + Math.round(contract.kg * 0.8);
};
