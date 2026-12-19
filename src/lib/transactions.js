import { customTransactions, extraDescriptions } from './custom-transactions.js';

const baseDescriptions = {
  shopping: ['Amazon', 'Zara', 'El Corte Inglés', 'MediaMarkt', 'IKEA'],
  food: ['Mercadona', 'Carrefour', 'Lidl', 'Uber Eats', 'Glovo'],
  transport: ['Renfe', 'Metro Madrid', 'Cabify', 'Repsol', 'BP Gasolinera'],
  bills: ['Iberdrola', 'Vodafone', 'Naturgy', 'Movistar', 'Endesa'],
  entertainment: ['Netflix', 'Spotify', 'HBO Max', 'Steam', 'PlayStation Store'],
  transfer: ['Bizum - Juan', 'Bizum - María', 'Transfer to savings', 'BBVA plan estars...'],
  subscription: ['Gym membership', 'iCloud Storage', 'Google One', 'Debit viva agua s...'],
};

const descriptions = { ...baseDescriptions };
for (const [category, extras] of Object.entries(extraDescriptions)) {
  descriptions[category] = [...new Set([...descriptions[category], ...extras])];
}
for (const transaction of customTransactions) {
  if (!descriptions[transaction.category].includes(transaction.description)) {
    descriptions[transaction.category].push(transaction.description);
  }
}

const categoryIcons = {
  shopping: '🛍️',
  food: '🛒',
  transport: '🚗',
  bills: '🏠',
  entertainment: '🎬',
  transfer: '🏦',
  subscription: '📦',
};

export function generateTransactions(startDate, endDate, count = 20) {
  const transactions = [];
  const categories = Object.keys(descriptions);
  const range = endDate.getTime() - startDate.getTime();

  for (let index = 0; index < count; index += 1) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const categoryDescriptions = descriptions[category];
    const description = categoryDescriptions[Math.floor(Math.random() * categoryDescriptions.length)];
    const amount = -(Math.random() * 150 + 1);
    const date = new Date(startDate.getTime() + Math.random() * range);
    transactions.push({
      id: `txn-${index}`,
      description,
      amount: Math.round(amount * 100) / 100,
      date,
      category,
      icon: categoryIcons[category],
    });
  }

  const filteredCustom = customTransactions.filter(
    (transaction) => transaction.date >= startDate && transaction.date <= endDate,
  );
  return [...transactions, ...filteredCustom].sort((a, b) => b.date.getTime() - a.date.getTime());
}
