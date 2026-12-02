import { describe, expect, it } from 'vitest';
import { formatDay, formatUsd, limitsSentence, monthLabel, percentOf, recentMonths } from './rocketease-format';

describe('rocketease-format', () => {
  it('formats dollars with two places', () => {
    expect(formatUsd(4.12)).toBe('$4.12');
    expect(formatUsd(25)).toBe('$25.00');
    expect(formatUsd(0)).toBe('$0.00');
  });

  it('labels a YYYY-MM month in UTC', () => {
    expect(monthLabel('2026-12')).toBe('December 2026');
    expect(monthLabel('2026-01', 'short')).toBe('Jan');
    expect(monthLabel('nonsense')).toBe('nonsense');
  });

  it('lists recent months newest first, across a year boundary', () => {
    expect(recentMonths(3, new Date(Date.UTC(2027, 0, 15)))).toEqual([
      '2027-01',
      '2026-12',
      '2026-11',
    ]);
  });

  it('leaves an unset limit out of the limits line', () => {
    expect(limitsSentence(25, 3)).toBe('Limits: $25.00 per organization each month, $3.00 per job.');
    expect(limitsSentence(null, 3)).toBe('Limits: $3.00 per job.');
    expect(limitsSentence(25, null)).toBe('Limits: $25.00 per organization each month.');
    expect(limitsSentence(null, null)).toBe('No limits are set.');
  });

  it('reads a bare date in UTC', () => {
    expect(formatDay('2026-12-31')).toBe('Dec 31, 2026');
    expect(formatDay('2026-11-28T23:30:00.000Z')).toBe('Nov 28, 2026');
  });

  it('rounds a share of the ceiling; no ceiling means no percent', () => {
    expect(percentOf(4.12, 25)).toBe(16);
    expect(percentOf(3, null)).toBeNull();
    expect(percentOf(3, 0)).toBeNull();
  });
});
