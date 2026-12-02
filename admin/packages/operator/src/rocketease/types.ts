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
  ceilingUsd: number;
  month: string;
}

export interface RocketEaseSpendByKind {
  kind: string;
  label: string;
  jobs: number;
  vendorCostUsd: number;
  /** null: the price is not set. */
  credits: number | null;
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
    ceilingUsd: number;
    byKind: RocketEaseSpendByKind[];
    /** Music is paid in Epidemic credits, not dollars. */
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
  ceilingUsd: number;
  perJobCeilingUsd: number;
  vendorCostUsd: number;
  jobs: number;
  /** Organizations at 80% of `ceilingUsd` or more. */
  nearLimit: number;
  highest: { organizationId: string; name: string; percent: number } | null;
  byVendor: { vendor: string; label: string; jobs: number; vendorCostUsd: number }[];
  /** Only organizations with a cost that month. */
  byOrganization: {
    organizationId: string;
    name: string;
    jobs: number;
    vendorCostUsd: number;
    percent: number;
  }[];
  /** Every Epidemic call ever (the free credits do not renew); null when the
   *  catalogue is not Epidemic. */
  epidemic: { creditsUsed: number; creditsTotal: number; downloads: number; previews: number } | null;
}
