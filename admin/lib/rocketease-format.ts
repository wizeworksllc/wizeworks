// Formatters for the RocketEase pages. Its API sends dollars (not cents) and
// months as `YYYY-MM` in UTC.

/** Dollars → `$4.12` (always two places: these are vendor bills, not prices). */
export function formatUsd(dollars: number): string {
  return dollars.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

/** `2026-12` → `December 2026` (long) or `Dec` (short). */
export function monthLabel(month: string, style: 'long' | 'short' = 'long'): string {
  const [year, mon] = month.split('-').map(Number);
  if (!year || !mon) return month;
  const date = new Date(Date.UTC(year, mon - 1, 1));
  return style === 'long'
    ? date.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    : date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
}

/** The current UTC month and the `count - 1` before it, newest first. */
export function recentMonths(count: number, now: Date = new Date()): string[] {
  const months: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    months.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

/** Spend as a whole percent of a ceiling; null when no limit is set. */
export function percentOf(value: number, ceiling: number | null): number | null {
  return ceiling !== null && ceiling > 0 ? Math.round((value / ceiling) * 100) : null;
}

/** The words shown wherever a limit would be, when none is configured. */
export const NO_LIMIT = 'No limit set';

/** The spend page's limits line. A limit that is not set is left out. */
export function limitsSentence(perOrgUsd: number | null, perJobUsd: number | null): string {
  const parts: string[] = [];
  if (perOrgUsd !== null) parts.push(`${formatUsd(perOrgUsd)} per organization each month`);
  if (perJobUsd !== null) parts.push(`${formatUsd(perJobUsd)} per job`);
  return parts.length > 0 ? `Limits: ${parts.join(', ')}.` : 'No limits are set.';
}

/** At or over this share of the monthly limit an organization is "near" it. */
export const NEAR_LIMIT_PERCENT = 80;

/** ISO date or `YYYY-MM-DD` → `Dec 31, 2026`, read in UTC so a bare date never
 *  slips a day in a western timezone. */
export function formatDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
