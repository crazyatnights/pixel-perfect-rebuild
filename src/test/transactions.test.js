import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateTransactions } from '../lib/transactions.js';

afterEach(() => vi.restoreAllMocks());

describe('transaction generation', () => {
  it('includes custom transactions inside the selected period and excludes those outside it', () => {
    const transactions = generateTransactions(new Date(2026, 1, 18), new Date(2026, 1, 20), 0);
    expect(transactions.map((transaction) => transaction.id)).toEqual(['custom-1', 'custom-2']);
    expect(transactions.map((transaction) => transaction.amount)).toEqual([-25, -47.83]);
  });

  it('uses custom merchant descriptions in the automatic generation pool', () => {
    const values = [5 / 7, 0.99, 0, 0];
    vi.spyOn(Math, 'random').mockImplementation(() => values.shift());
    const transactions = generateTransactions(new Date(2026, 0, 1), new Date(2026, 0, 31), 1);
    expect(transactions[0].description).toBe('Bizum - Carlos');
    expect(transactions[0].amount).toBe(-1);
    expect(transactions[0].date).toEqual(new Date(2026, 0, 1));
  });
});