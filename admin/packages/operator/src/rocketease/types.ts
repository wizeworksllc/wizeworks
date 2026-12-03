// RocketEase's operator API, as its docs/operator-api.md defines it. Money is US
// dollars, dates are ISO 8601 strings, months are `YYYY-MM` (UTC).

/** Who is acting. RocketEase writes the email into the customer's audit log. */
export interface RocketEaseOperator {
  id: string;
  email: string;
}

/** One beta on a list row. */
export interface RocketEaseBetaSummary {
  feature: string;
  label: string;
  on: boolean;
}

/** One beta on the detail page. `on` is the access decision (it accounts for
 *  expiry and the env bootstrap); `state` is only what was last written. */
export interface RocketEaseBeta extends RocketEaseBetaSummary {
  description: string;
  state: 'enabled' | 'disabled' | null;
  grantedBy: string | null;
  updatedAt: string | null;
  note: string | null;
  expiresAt: string | null;
}

export interface RocketEaseOrganizationListItem {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  workspaces: number;
  members: number;
  betas: RocketEaseBetaSummary[];
  spendUsd: number;
}

export interface RocketEaseOrganizationListParams {
  q?: string;
  /** A feature key: only organizations where it is ON. */
  beta?: string;
  limit?: number;
  offset?: number;
}

export interface RocketEaseOrganizationListResult {
  items: RocketEaseOrganizationListItem[];
  total: number;
  /** null: no monthly limit is configured. */
  ceilingUsd: number | null;
  month: string;
}

export interface RocketEaseSpendByKind {
  kind: string;
  label: string;
  jobs: number;
  vendorCostUsd: number;
  credits: number;
}

export interface RocketEaseOrganizationDetail {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  workspaces: number;
  members: number;
  betas: RocketEaseBeta[];
  spend: {
    month: string;
    vendorCostUsd: number;
    ceilingUsd: number | null;
    byKind: RocketEaseSpendByKind[];
    /** Music is paid in Epidemic credits, not dollars. `credits` null: mixes
     *  were made but no price is set. */
    music: { mixes: number; credits: number | null };
  };
}

export interface RocketEaseBetaInput {
  feature: string;
  enabled: boolean;
  note?: string;
  /** `YYYY-MM-DD`, or null for no end date. */
  expiresAt: string | null;
}

export interface RocketEaseSpendResult {
  month: string;
  /** null: no limit configured (so every `percent` below is null too). */
  ceilingUsd: number | null;
  perJobCeilingUsd: number | null;
  vendorCostUsd: number;
  jobs: number;
  /** Organizations at 80% of `ceilingUsd` or more. */
  nearLimit: number;
  highest: { organizationId: string; name: string; percent: number | null } | null;
  byVendor: { vendor: string; label: string; jobs: number; vendorCostUsd: number }[];
  /** Only organizations with a cost that month. */
  byOrganization: {
    organizationId: string;
    name: string;
    jobs: number;
    vendorCostUsd: number;
    percent: number | null;
  }[];
  /** Every Epidemic call ever (the free credits do not renew); null when the
   *  catalogue is not Epidemic. */
  epidemic: { creditsUsed: number; creditsTotal: number; downloads: number; previews: number } | null;
  /** The month's songs: downloads (each bought once, reused by every customer),
   *  mixes finished, and what the downloads cost (null = a price not recorded).
   *  Not in `vendorCostUsd`. Absent from a RocketEase build older than M15.3. */
  songs?: { bought: number; mixes: number; costUsd: number | null };
}
