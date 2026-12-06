import { describe, it, expect } from 'vitest';
import { filtersSchema } from '@/lib/validation';

describe('search form filters', () => {
  it('treats an empty budget as unlimited', () => {
    const filters = filtersSchema.parse({ q: '  Dim   Tu Tac  ', budget: '', area: '', category: '' });
    expect(filters.budget).toBeUndefined();
    expect(filters.q).toBe('Dim Tu Tac');
  });
  it('preserves explicit zero and positive budgets', () => {
    expect(filtersSchema.parse({ budget: '0' }).budget).toBe(0);
    expect(filtersSchema.parse({ budget: '200000' }).budget).toBe(200000);
    expect(filtersSchema.safeParse({ budget: '-1' }).success).toBe(false);
  });
});
