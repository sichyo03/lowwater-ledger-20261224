// One resource runs everything: TIDE. Height + minutes-to-flood drive
// causeway passability, wading speed, cart wetness, skiff draft windows,
// cargo limits, village delivery windows and which routes the map remembers.
export const TIDE_CYCLE_MINUTES = 240; // one full tide, game minutes
export const CAMPAIGN_TIDES = 7;

export function tideHeightAt(minute) {
  // -1.6m at low water .. +1.6m at high water, smooth sine over the cycle.
  const phase = ((minute % TIDE_CYCLE_MINUTES) / TIDE_CYCLE_MINUTES) * Math.PI * 2;
  return -Math.cos(phase) * 1.6;
}
export function tideIsRising(minute) {
  return tideHeightAt(minute + 2) > tideHeightAt(minute);
}
export function tidePhaseName(minute) {
  const h = tideHeightAt(minute);
  if (h < -1.1) return 'LOW WATER · roads open';
  if (h > 1.1) return 'HIGH WATER · roads gone';
  return tideIsRising(minute) ? 'FLOOD RISING' : 'EBB FALLING';
}
// Minutes until this causeway's sill goes under (or until it reopens).
export function causewayWindow(causeway, minute) {
  const now = tideHeightAt(minute);
  const openNow = now < causeway.sill;
  for (let step = 1; step <= TIDE_CYCLE_MINUTES; step++) {
    const h = tideHeightAt(minute + step);
    if (openNow && h >= causeway.sill) return { open: true, minutesLeft: step, label: `floods in ${step} min` };
    if (!openNow && h < causeway.sill) return { open: false, minutesLeft: step, label: `opens in ${step} min` };
  }
  return { open: openNow, minutesLeft: TIDE_CYCLE_MINUTES, label: openNow ? 'stays open' : 'stays drowned' };
}
export function waterDepthOnCauseway(causeway, minute) {
  return Math.max(0, tideHeightAt(minute) - causeway.sill); // metres over the sill
}
export function wadingSpeedFactor(depthMetres) {
  // Ankle-deep is fine, knee-deep halves you, waist-deep nearly stops you.
  if (depthMetres <= 0.05) return 1;
  if (depthMetres <= 0.25) return 0.72;
  if (depthMetres <= 0.5) return 0.45;
  return 0.22;
}
export function formatClock(minute) {
  const m = ((Math.floor(minute) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
