import { tideHeight, minutesUntilFlood } from "./tide-simulation.js";
// A causeway is not open or closed — it is a countdown painted on posts.
export function roadState(road, minute) {
  const depth = tideHeight(minute) - road.sill;
  return {
    depth,
    passable: depth < 0.35,
    wading: depth >= 0 && depth < 0.35,
    floodsIn: minutesUntilFlood(road.sill, minute),
  };
}
export function neighbours(world, villageId) {
  const out = [];
  for (const c of world.causeways) {
    if (c.a === villageId) out.push({ road: c, to: c.b });
    if (c.b === villageId) out.push({ road: c, to: c.a });
  }
  return out;
}
export function openRoadCount(world, minute) {
  return world.causeways.filter((c) => roadState(c, minute).passable).length;
}
