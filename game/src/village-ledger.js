// The ledger remembers what the tide made you do. A village you fail loses
// trust, its lamp goes dark on the chart next tide, and the debt is written
// down in ink that nine tides of good deliveries only slowly wash out.
export function createLedger(world) {
  return {
    tide: 1, delivered: 0, missed: 0, earned: 0,
    trust: world.villages.map((v) => v.trust),
    lampLit: world.villages.map((v) => v.lampLit),
    debt: world.villages.map((v) => v.debt),
    entries: [],
  };
}
export function recordDelivery(ledger, village, contract, onTime) {
  if (onTime) {
    ledger.delivered++; ledger.earned += contract.pay;
    ledger.trust[village.id] = Math.min(100, ledger.trust[village.id] + 6);
    ledger.lampLit[village.id] = true;
    ledger.debt[village.id] = Math.max(0, ledger.debt[village.id] - 1);
    ledger.entries.unshift(`Tide ${ledger.tide}: ${contract.cargo} reached ${village.name}. Lamp lit.`);
  } else {
    ledger.missed++;
    ledger.trust[village.id] = Math.max(0, ledger.trust[village.id] - 14);
    ledger.lampLit[village.id] = false; // dark on the chart next tide
    ledger.debt[village.id] += 2;
    ledger.entries.unshift(`Tide ${ledger.tide}: ${village.name} waited. The lamp went dark.`);
  }
  return ledger;
}
export function litLampCount(ledger) { return ledger.lampLit.filter(Boolean).length; }
