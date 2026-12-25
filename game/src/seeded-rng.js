// Deterministic RNG so every player and every screenshot sees the same world.
window.LW = window.LW || {};
LW.makeRng = function (seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};
LW.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
LW.lerp = (a, b, t) => a + (b - a) * t;
