// Stranded-walker rescue: when a causeway drowns mid-crossing, walkers
// climb its tide-posts and swing a lantern. Rescuing one costs the same
// minutes the delivery clock is counting, so every rescue is a trade-off
// against the contract in the ledger — never a free side quest.
export function nearestStranded(world, minute) {
  const waiting = world.stranded.filter((s) => !s.rescued);
  if (!waiting.length) return null;
  return waiting.reduce((a, b) => (a.lanternMin <= b.lanternMin ? a : b));
}
export function rescueWalker(world, walker, ledger) {
  walker.rescued = true;
  ledger.rescued = (ledger.rescued || 0) + 1;
  return { name: walker.name, minutesSpent: 6, trustGain: 4 };
}
export function strandedSummary(world) {
  const waiting = world.stranded.filter((s) => !s.rescued).length;
  return { total: world.stranded.length, waiting, rescued: world.stranded.length - waiting };
}
