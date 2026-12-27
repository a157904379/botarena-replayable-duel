// Bot contract: bid(frozen visible state) -> integer price or null.
const bots = Object.create(null);
function registerBot(name, strategy, bid) {
  if (!/^[\w+ -]{1,16}$/.test(name) || bots[name]) throw Error('Invalid or duplicate bot name');
  bots[name] = {strategy, bid};
}
registerBot('Sprint', 'Volume', ({cost, capacity, size, ceiling}) =>
  capacity >= size && ceiling > cost ? cost + 1 : null);
registerBot('Marge', 'Margin', ({cost, capacity, size, ceiling}) =>
  capacity >= size && ceiling >= cost + 2 * size ? ceiling - 1 : null);
function adaptiveBid({cost, capacity, size, ceiling, left}, reserve) {
  const room = ceiling - cost;
  if (capacity < size || room < 1) return null;
  const scarce = capacity < left * 1.5;
  if (scarce && room < reserve * size) return null;
  return cost + Math.ceil(room * (scarce ? 0.63 : 0.34));
}
registerBot('Taktik', 'Adaptive', state => adaptiveBid(state, 1));
registerBot('Taktik+', 'Reserve', state => adaptiveBid(state, 3));
registerBot('Zufall-fix', 'Seeded', ({cost, ceiling, capacity, size, roll}) =>
  capacity >= size && ceiling > cost ? cost + 1 + Math.floor(roll * (ceiling - cost)) : null);
