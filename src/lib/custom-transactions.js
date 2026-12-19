/**
 * Add your own transactions here. They are merged with generated transactions
 * and sorted by date, newest first. Custom descriptions also join the random
 * generation pool for their category.
 *
 * amount: negative for expenses, positive for income
 * date: new Date(year, monthIndex, day); January is month 0
 * category: shopping, food, transport, bills, entertainment, transfer or subscription
 */
export const customTransactions = [
  {
    id: 'custom-1',
    description: 'Bizum - Carlos',
    amount: -25.00,
    date: new Date(2026, 1, 20),
    category: 'transfer',
    icon: '🏦',
  },
  {
    id: 'custom-2',
    description: 'Mercadona',
    amount: -47.83,
    date: new Date(2026, 1, 18),
    category: 'food',
    icon: '🛒',
  },
  {
    id: 'custom-3',
    description: 'Netflix',
    amount: -17.99,
    date: new Date(2026, 1, 15),
    category: 'entertainment',
    icon: '🎬',
  },
];

/** Additional merchant names for the automatic generator. */
export const extraDescriptions = {
  // food: ['Aldi', 'Día', 'Alcampo'],
  // shopping: ['Primark', 'Decathlon'],
};
