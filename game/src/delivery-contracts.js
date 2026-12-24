// 96 delivery contracts: named people, human deadlines, cargo weight.
// The tide decides whether the deadline is kind or cruel.
import { mulberry32, hashSeed, rngInt, rngPick } from './seeded-rng.js';

export const CONTRACT_COUNT = 96;
const PEOPLE = ['Mara', 'Jonah', 'Priya', 'Elder Sef', 'Tomas', 'Ines', 'Bram', 'Odile', 'Kester', 'Lina', 'Hob', 'Sanna'];
const GOODS = [
  ['fever medicine', 6], ['a wedding letter', 1], ['bell rope', 18], ['lamp oil', 24],
  ['seed barley', 40], ['a midwife kit', 9], ['salt pork', 32], ['chart paper', 3],
  ['a christening shawl', 2], ['iron nails', 28], ['dried eel', 14], ['a tide almanac', 4],
];

export function generateContracts(villages) {
  const rng = mulberry32(hashSeed('lowwater-contracts'));
  const contracts = [];
  for (let i = 0; i < CONTRACT_COUNT; i++) {
    const from = rngInt(rng, 0, villages.length - 1);
    let to = rngInt(rng, 0, villages.length - 1);
    if (to === from) to = (to + 5) % villages.length;
    const [goods, kg] = GOODS[i % GOODS.length];
    contracts.push({
      id: i, person: PEOPLE[i % PEOPLE.length], goods, cargoKg: kg,
      from, to, deadlineMinutes: 55 + rngInt(rng, 0, 150),
      trustReward: 6 + rngInt(rng, 0, 9), coins: 12 + rngInt(rng, 0, 60),
      urgent: i % 5 === 0, status: 'waiting',
      note: rngPick(rng, ['before the flood', 'while the lamp still burns', 'before the bell must ring', 'before fever peaks']),
    });
  }
  return contracts;
}
export function contractHeadline(c, villages) {
  return `${c.person} needs ${c.goods} (${c.cargoKg} kg) at ${villages[c.to].name} ${c.note}`;
}
