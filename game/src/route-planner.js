// Route choice is the game: fast vs heavy vs safe, priced in real numbers
// against a named human deadline. Three honest options, every crossing.
import { causewayWindow, waterDepthOnCauseway } from './tide-simulation.js';
import { cartSpeedMps, cartWetness } from './sail-cart-physics.js';
import { skiffDraftCm, channelDepthCm, skiffSpeedMps } from './skiff-draft.js';
import { tideHeightAt, tideIsRising } from './tide-simulation.js';

export function planThreeRoutes(world, fromId, toId, minute, cargoKg, windKnots) {
  const direct = world.causeways.filter(c =>
    (c.a === fromId && c.b === toId) || (c.a === toId && c.b === fromId));
  const touching = world.causeways.filter(c => c.a === fromId || c.b === fromId)
    .sort((x, y) => y.sill - x.sill);
  const fast = direct[0] || touching[0];
  const safe = touching.find(c => c !== fast) || fast;
  const height = tideHeightAt(minute);
  const mk = (label, mode, causeway, speedMps, extra) => {
    const win = causewayWindow(causeway, minute);
    const travelMin = speedMps > 0 ? Math.ceil(causeway.lengthM / speedMps / 6) : 999;
    return {
      label, mode, causeway, distanceM: causeway.lengthM,
      floodsInMin: win.open ? win.minutesLeft : -win.minutesLeft,
      windowLabel: win.label, travelMin,
      marginMin: (win.open ? win.minutesLeft : 0) - travelMin,
      depthCm: Math.round(waterDepthOnCauseway(causeway, minute) * 100),
      ...extra,
    };
  };
  const cartSpeed = cartSpeedMps({ windKnots, wetness: cartWetness(waterDepthOnCauseway(fast, minute), tideIsRising(minute)), cargoKg });
  const footSpeed = 5.2;
  return [
    mk('FAST — sail-cart', 'cart', fast, cartSpeed, { speedMps: cartSpeed, note: `wind ${windKnots} kn, cargo ${cargoKg} kg` }),
    mk('SAFE — high causeway on foot', 'foot', safe, footSpeed, { speedMps: footSpeed, note: `sill ${safe.sill.toFixed(2)} m, wading slows you` }),
    mk('WET — skiff the channel', 'skiff', fast, skiffSpeedMps(cargoKg, height), {
      speedMps: skiffSpeedMps(cargoKg, height),
      note: `draft ${skiffDraftCm(cargoKg)} cm vs depth ${channelDepthCm(height)} cm`,
    }),
  ];
}
export function routeRiskWord(route) {
  if (route.speedMps === 0) return 'IMPOSSIBLE NOW';
  if (route.marginMin < 0) return 'DROWNS MID-CROSSING';
  if (route.marginMin < 12) return 'RACE THE FLOOD';
  return 'COMFORTABLE';
}
