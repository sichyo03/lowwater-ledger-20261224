// The skiff trades cargo for water: every kilogram sinks the hull, and a
// channel that floated you empty at dawn will ground you loaded at dusk.
export function skiffDraftM(cargoKg) { return 0.18 + cargoKg * 0.006; }
export function skiffSpeedMPerMin(cargoKg, tideHeightM) {
  const drag = Math.max(0.45, 1 - cargoKg / 220);
  return Math.round((95 + tideHeightM * 22) * drag);
}
export const SKIFF = { name: "Skiff", maxKg: 140, draftNote: "draft grows with cargo" };
export const FOOT = { name: "On foot", maxKg: 18, draftNote: "wades to the knee" };
export function footSpeedMPerMin(waterDepthM) {
  return Math.round(82 * Math.max(0.3, 1 - Math.max(0, waterDepthM) * 1.5));
}
