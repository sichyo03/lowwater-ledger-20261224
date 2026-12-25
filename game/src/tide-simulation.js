// One linked resource: the tide. Its height prices every road in the world.
LW.Tide = {
  height: -0.17,          // metres, -1.6 low water .. +1.6 high water
  minutes: 56,            // clock inside the current tide
  tideNo: 3, tidesTotal: 7,
  ratePerMin: 0.045,      // flood rise once the turn comes
  update(dtMin) {
    this.minutes += dtMin;
    const rate = LW.Weather ? LW.Weather.floodRate(this.ratePerMin) : this.ratePerMin;
    this.height = LW.clamp(this.height + rate * dtMin, -1.6, 1.6);
  },
  // Minutes until a causeway sill drowns (negative = already under).
  floodsIn(causeway) {
    const rate = LW.Weather ? LW.Weather.floodRate(this.ratePerMin) : this.ratePerMin;
    return Math.round((causeway.sill - this.height) / rate);
  },
  depthOn(causeway) { return Math.max(0, this.height - causeway.sill); },
  label() {
    if (this.height > 1.0) return "HIGH WATER";
    if (this.height > 0.2) return "FLOOD RISING FAST";
    return "FLOOD RISING";
  },
};
