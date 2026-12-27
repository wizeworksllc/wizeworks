import { describe, expect, it } from 'vitest';
import { CONSOLE_NAV_GROUPS, visibleItems } from './console-nav-items';

describe('console navigation', () => {
  it('groups by product: Overview, sparx, RocketEase, NounIQ, then Platform', () => {
    expect(CONSOLE_NAV_GROUPS.map((g) => g.label)).toEqual([
      null,
      'sparx',
      'RocketEase',
      'NounIQ',
      'Platform',
    ]);
  });

  it('keeps the sparx sections in their order', () => {
    const sparx = CONSOLE_NAV_GROUPS.find((g) => g.label === 'sparx')!;
    expect(sparx.items.map((i) => i.label)).toEqual([
      'Tenants',
      'Users',
      'Sites',
      'Metrics',
      'Partners',
      'Bootcamps',
      'Billing',
      'Support',
      'Feedback',
      'Domains',
    ]);
  });

  it('shows each RocketEase item only with its own capability', () => {
    const re = CONSOLE_NAV_GROUPS.find((g) => g.label === 'RocketEase')!;
    expect(visibleItems(re, [])).toEqual([]);
    expect(visibleItems(re, ['rocketease:read']).map((i) => i.href)).toEqual([
      '/rocketease/organizations',
    ]);
    expect(visibleItems(re, ['rocketease:spend']).map((i) => i.href)).toEqual([
      '/rocketease/spend',
    ]);
  });

  it('shows the NounIQ items only with nouniq:read', () => {
    const nouniq = CONSOLE_NAV_GROUPS.find((g) => g.label === 'NounIQ')!;
    expect(visibleItems(nouniq, ['rocketease:read', 'support:read'])).toEqual([]);
    expect(visibleItems(nouniq, ['nouniq:read']).map((i) => i.href)).toEqual([
      '/nouniq/workspaces',
      '/nouniq/accounts',
      '/nouniq/log',
    ]);
  });
});
