// Weather is a second linked system: wind drives the sail-cart, and a
// storm surge makes the flood itself arrive faster. Both effects are
// computed here and read by movement, route pricing, and the HUD.
LW.Weather = {
  windKn: 18,          // knots, tailwind on the staged cover crossing
  windDir: "SW",       // blowing toward the destination village
  squall: true,        // rain streaks + surge while a squall passes
  minutes: 0,
  // Sail-cart speed multiplier: calm air strands the cart, a strong
  // tailwind nearly doubles it. Foot and skiff barely feel the wind.
  cartFactor() { return 0.55 + this.windKn / 22; },
  modeFactor(mode) {
    if (mode === "cart") return this.cartFactor();
    if (mode === "skiff") return 0.9 + this.windKn / 90;
    return 1;
  },
  // Storm surge: wind piles water onto the flat, so every causeway
  // floods sooner than the tide table alone promises.
  surgeFactor() { return 1 + Math.max(0, this.windKn - 8) * 0.018; },
  floodRate(baseRate) { return baseRate * this.surgeFactor(); },
  label() {
    if (this.windKn >= 20) return "STORM SQUALL";
    if (this.windKn >= 13) return "FRESH TAILWIND";
    if (this.windKn >= 7) return "LIGHT BREEZE";
    return "DEAD CALM";
  },
  // Live weather drifts: gusts build, squalls pass, calm strands carts.
  update(dtMin, rng) {
    this.minutes += dtMin;
    const gust = Math.sin(this.minutes * 0.11) * 6 + Math.sin(this.minutes * 0.031) * 5;
    this.windKn = LW.clamp(13 + gust + (rng ? rng() * 2 - 1 : 0), 2, 28);
    this.squall = this.windKn >= 17;
  },
  // Rain streaks leaning with the wind, drawn over the crossing scene.
  drawRain(ctx, W, H, t) {
    if (!this.squall) return;
    ctx.strokeStyle = "rgba(220,240,255,0.55)";
    ctx.lineWidth = 2.5; ctx.lineCap = "round";
    const lean = this.windKn * 1.1;
    for (let i = 0; i < 90; i++) {
      const x = ((i * 173 + t * 620) % (W + 160)) - 80;
      const y = ((i * 97 + t * 900) % (H * 0.72));
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - lean, y + 34); ctx.stroke();
    }
  },
};
