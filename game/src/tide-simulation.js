// ONE linked resource: the tide. Its height decides which causeways exist,
// how fast feet wade, whether the sail-cart rolls or bogs, how deep the
// skiff may load, and which delivery windows are still honest promises.
export const TIDE_PERIOD_MIN = 372; // one full rise-and-fall, in game minutes
export function tideHeight(minute) {
  const phase = (minute % TIDE_PERIOD_MIN) / TIDE_PERIOD_MIN;
  return 1.45 + 1.35 * Math.sin(phase * Math.PI * 2 - Math.PI / 2); // 0.10 .. 2.80 m
}
export function tideRatePerMin(minute) {
  return (tideHeight(minute + 1) - tideHeight(minute - 1)) / 2;
}
export function minutesUntilFlood(sill, minute) {
  if (tideHeight(minute) >= sill) return 0;
  for (let m = 1; m <= TIDE_PERIOD_MIN; m++) {
    if (tideHeight(minute + m) >= sill) return m;
  }
  return Infinity;
}
export function minutesUntilDry(sill, minute) {
  if (tideHeight(minute) < sill) return 0;
  for (let m = 1; m <= TIDE_PERIOD_MIN; m++) {
    if (tideHeight(minute + m) < sill) return m;
  }
  return Infinity;
}
export function tideLabel(minute) {
  const r = tideRatePerMin(minute);
  if (r > 0.004) return "FLOOD RISING";
  if (r < -0.004) return "EBB FALLING";
  return tideHeight(minute) > 1.45 ? "HIGH SLACK" : "LOW SLACK";
}
