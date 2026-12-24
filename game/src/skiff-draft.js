// Skiff: the high-water answer. Draft grows with cargo; channels have depth.
export function skiffDraftCm(cargoKg) { return Math.round(22 + cargoKg * 1.15); }
export function channelDepthCm(tideHeightM) { return Math.round(95 + tideHeightM * 55); }
export function skiffCanFloat(cargoKg, tideHeightM) {
  return channelDepthCm(tideHeightM) >= skiffDraftCm(cargoKg) + 8;
}
export function skiffSpeedMps(cargoKg, tideHeightM) {
  if (!skiffCanFloat(cargoKg, tideHeightM)) return 0;
  return Math.round((8.6 - Math.min(3.4, cargoKg / 22)) * 10) / 10;
}
export function draftVerdict(cargoKg, tideHeightM) {
  const draft = skiffDraftCm(cargoKg), depth = channelDepthCm(tideHeightM);
  return `draft ${draft} cm vs channel ${depth} cm — ${depth >= draft + 8 ? 'floats clear' : 'GROUNDED: shed cargo'}`;
}
