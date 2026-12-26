import { neighbours, roadState } from "./causeway-network.js";
import { cartSpeedMPerMin } from "./sail-cart.js";
import { footSpeedMPerMin, skiffSpeedMPerMin, skiffDraftM } from "./skiff-draft.js";
import { tideHeight } from "./tide-simulation.js";
// Three honest ways across, priced in metres and minutes against the flood.
// The planner never hides a drowning road behind a green tick: every option
// carries its floods-in countdown and a plain-language verdict.
export function planRoutes(world, fromId, toId, minute, windKnots, cargoKg) {
  const direct = neighbours(world, fromId)
    .map(({ road, to }) => ({ road, to }))
    .sort((p, q) => p.road.lengthM - q.road.lengthM);
  const options = [];
  const target = world.villages[toId];
  for (const { road, to } of direct.slice(0, 3)) {
    const st = roadState(road, minute);
    const onward = Math.hypot(world.villages[to].x - target.x, world.villages[to].y - target.y);
    const metres = Math.round(road.lengthM + (to === toId ? 0 : onward * 0.9));
    const cart = cartSpeedMPerMin(windKnots, Math.max(0, st.depth));
    const foot = footSpeedMPerMin(Math.max(0, st.depth));
    const speed = cart > 0 ? cart : foot;
    const crossMin = Math.max(1, Math.round(metres / speed));
    const margin = st.floodsIn - crossMin;
    options.push({
      via: world.villages[to].name, metres, crossMin,
      floodsIn: st.floodsIn === Infinity ? 999 : st.floodsIn,
      mode: cart > 0 ? "sail-cart" : "wade",
      verdict: !st.passable ? "DROWNED — wait for ebb"
        : margin >= 25 ? "SAFE — go now"
        : margin >= 0 ? "TIGHT — no stops"
        : "TOO LATE — take the skiff",
      safe: st.passable && margin >= 0,
    });
  }
  // The water way is always on the table, priced by draft.
  const from = world.villages[fromId];
  const channelM = Math.round(Math.hypot(from.x - target.x, from.y - target.y) * 1.35);
  options.push({
    via: "deep channel", metres: channelM,
    crossMin: Math.round(channelM / skiffSpeedMPerMin(cargoKg, tideHeight(minute))),
    floodsIn: 999, mode: `skiff · draft ${skiffDraftM(cargoKg).toFixed(2)}m`,
    verdict: "SLOW BUT SURE", safe: true,
  });
  return options.slice(0, 3).concat(options[options.length - 1]).slice(0, 3).length === 3
    ? options.slice(0, 2).concat(options[options.length - 1])
    : options;
}
