import { describe, it, expect } from 'vitest';
import { reviewInput, reviewEditInput } from '@/features/reviews/schema';
const valid = {
  authorName: 'An',
  rating: 5,
  content: 'Không gian rất dễ chịu.',
  consent: true,
};
describe('real review input', () => {
  it('accepts a public review with explicit consent', () =>
    expect(reviewInput.parse(valid)).toEqual(valid));
  it('requires consent and rejects private ownership fields', () => {
    expect(reviewInput.safeParse({ ...valid, consent: false }).success).toBe(
      false,
    );
    expect(reviewInput.safeParse({ ...valid, userId: 'other' }).success).toBe(
      false,
    );
  });
  it('only accepts integer ratings 1 through 5', () => {
    for (const rating of [0, 6, 2.5, NaN])
      expect(reviewInput.safeParse({ ...valid, rating }).success).toBe(false);
  });
  it('trims names/content and rejects empty or oversized input', () => {
    expect(
      reviewInput.parse({ ...valid, authorName: '  An  ' }).authorName,
    ).toBe('An');
    expect(
      reviewInput.safeParse({ ...valid, content: ' '.repeat(20) }).success,
    ).toBe(false);
    expect(
      reviewInput.safeParse({ ...valid, content: 'x'.repeat(2001) }).success,
    ).toBe(false);
  });
  it('requires a version for conflict-safe edits', () => {
    expect(reviewEditInput.safeParse(valid).success).toBe(false);
    expect(reviewEditInput.safeParse({ ...valid, version: 0 }).success).toBe(
      false,
    );
    expect(reviewEditInput.safeParse({ ...valid, version: 1 }).success).toBe(
      true,
    );
  });
});
