// The ledger remembers: trust, debts, dark lamps. Consequences persist
// across all 7 tides — a missed village stays missed until you make it right.
export function applyDelivery(village, contract, minutesEarly) {
  const bonus = minutesEarly > 30 ? 4 : 0;
  village.trust = Math.min(100, village.trust + contract.trustReward + bonus);
  village.delivered += 1;
  village.lampLit = true;
  village.debt = Math.max(0, village.debt - 1);
  return `+${contract.trustReward + bonus} trust at ${village.name}`;
}
export function applyMissedDeadline(village, contract) {
  village.trust = Math.max(0, village.trust - 14);
  village.missed += 1;
  village.debt += 1;
  village.lampLit = village.trust >= 35; // a village that stops trusting lets its lamp die
  return `${village.name} lamp ${village.lampLit ? 'flickers' : 'GOES DARK'} — trust ${village.trust}`;
}
export function ledgerRows(villages) {
  return villages.map(v => ({
    name: v.name, trust: v.trust, debt: v.debt,
    lamp: v.lampLit ? 'LIT' : 'DARK', delivered: v.delivered, missed: v.missed,
  }));
}
export function campaignVerdict(villages, coins) {
  const avgTrust = Math.round(villages.reduce((s, v) => s + v.trust, 0) / villages.length);
  const dark = villages.filter(v => !v.lampLit).length;
  if (avgTrust >= 70 && dark === 0) return { win: true, text: `Every lamp lit. The flats trust Wren. Avg trust ${avgTrust}, ${coins} coins.` };
  if (avgTrust >= 45) return { win: true, text: `The post survives, scarred. Avg trust ${avgTrust}, ${dark} dark lamp(s), ${coins} coins.` };
  return { win: false, text: `The ledger closes in red. Avg trust ${avgTrust}, ${dark} dark lamp(s). The sea keeps the roads.` };
}
