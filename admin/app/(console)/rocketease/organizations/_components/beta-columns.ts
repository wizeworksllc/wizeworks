import type { RocketEaseOrganizationListItem } from '@wizeworks/operator';

export interface BetaColumn {
  feature: string;
  label: string;
}

// Used only when there is no row to read the betas from, so the filter chips
// still show on an empty page. Every row carries the live list.
const KNOWN_BETAS: BetaColumn[] = [
  { feature: 'media.generation', label: 'Media generation' },
  { feature: 'music.library', label: 'Music library' },
];

/** One column per beta, in the order RocketEase sends them. */
export function betaColumns(items: RocketEaseOrganizationListItem[]): BetaColumn[] {
  const seen = new Map<string, BetaColumn>();
  for (const item of items) {
    for (const b of item.betas) {
      if (!seen.has(b.feature)) seen.set(b.feature, { feature: b.feature, label: b.label });
    }
  }
  return seen.size > 0 ? [...seen.values()] : KNOWN_BETAS;
}
