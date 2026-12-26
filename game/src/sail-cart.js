// The sail-cart: fastest thing on the flats while the sand is firm,
// a stranded kite the moment the flood softens the road under its wheels.
export function cartSpeedMPerMin(windKnots, waterDepthM) {
  if (waterDepthM > 0.22) return 0; // bogged; wait for the ebb or unload
  const sail = 55 + windKnots * 16;
  return Math.round(sail * (1 - Math.max(0, waterDepthM) * 2.4));
}
export const CART = { name: "Sail-cart", maxKg: 90, draftNote: "needs firm sand" };
