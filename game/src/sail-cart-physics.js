// Sail-cart: fastest on a dry flat, bogged by wet sand and heavy cargo.
export function cartSpeedMps({ windKnots, wetness, cargoKg }) {
  const windFactor = 0.55 + Math.min(1.4, windKnots / 14);
  const wetFactor = 1 - Math.min(0.75, wetness * 0.9);
  const loadFactor = 1 - Math.min(0.45, cargoKg / 140);
  return Math.round(16.5 * windFactor * wetFactor * loadFactor * 10) / 10;
}
export function cartWetness(depthMetres, tideRising) {
  // Even before flooding, a rising tide softens the flat under the wheels.
  return Math.min(1, depthMetres * 1.6 + (tideRising ? 0.18 : 0.04));
}
export function cartVerdict(speed) {
  if (speed >= 13) return 'flying on dry flat';
  if (speed >= 8) return 'good rolling';
  if (speed >= 4) return 'wheels dragging in wet sand';
  return 'bogged — lighten cargo or wait';
}
