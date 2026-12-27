import { describe, expect, it } from 'vitest';
import {
  actionLabel,
  countOf,
  nounIqListHref,
  parseLimit,
  rolesLabel,
  targetHref,
} from './nouniq-format';

describe('NounIQ formatters', () => {
  it('counts in words', () => {
    expect(countOf(1, 'invite')).toBe('1 invite');
    expect(countOf(4034, 'invite')).toBe('4,034 invites');
  });

  it('says what an operator did', () => {
    expect(actionLabel({ action: 'invites.stopped', detail: { canceled: 2 } })).toBe(
      'Stopped invites and canceled 2 open invites'
    );
    expect(actionLabel({ action: 'invites.limit', detail: { from: null, to: 500 } })).toBe(
      'Set the invite limit to 500 a day'
    );
    expect(actionLabel({ action: 'invites.limit', detail: { from: 500, to: null } })).toBe(
      'Put back the normal invite limit'
    );
  });

  it('links an entry to its account or workspace', () => {
    expect(targetHref({ action: 'account.locked', target: 'a1' })).toBe('/nouniq/accounts/a1');
    expect(targetHref({ action: 'invites.limit', target: 'w1' })).toBe('/nouniq/workspaces/w1');
  });

  it('keeps the search in a list address', () => {
    expect(nounIqListHref('/nouniq/accounts', '', '')).toBe('/nouniq/accounts');
    expect(nounIqListHref('/nouniq/accounts', 'a b', 'locked', 50)).toBe(
      '/nouniq/accounts?q=a+b&show=locked&offset=50'
    );
  });

  it('reads a limit from 1 to 5000, or the normal rule', () => {
    expect(['', ' 25 ', '5000'].map(parseLimit)).toEqual([null, 25, 5000]);
    expect(['0', '5001', '2.5', 'x', '-1'].map(parseLimit)).toEqual(Array(5).fill(undefined));
  });

  it('uses the words of NounIQ for roles', () => {
    expect(rolesLabel(['designer', 'provider'])).toBe('Administrator, Support staff');
  });
});
