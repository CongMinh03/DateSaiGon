import { it, expect } from 'vitest';
import { parseCsv } from '@/features/csv';
it('reads quoted commas/newlines, escaped quotes and typed fields', () => {
  const rows = parseCsv(
    'name,description,priceMin,priceMax,activityIds\r\n"Nhà, nhỏ","Hai ""đứa""\nđi chơi",,100000,a|b',
  );
  expect(rows).toEqual([
    {
      name: 'Nhà, nhỏ',
      description: 'Hai "đứa"\nđi chơi',
      priceMin: null,
      priceMax: 100000,
      activityIds: ['a', 'b'],
    },
  ]);
});
it('rejects malformed/oversized imports', () => {
  expect(() => parseCsv('a,a\nx,y')).toThrow();
  expect(() => parseCsv('name\n"unclosed')).toThrow();
  expect(() => parseCsv('a,b\nx')).toThrow();
  expect(() => parseCsv('a'.repeat(131073))).toThrow();
});
