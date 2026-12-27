// NounIQ's operator API, as its docs/05-integrations/OPERATOR-API.md defines it.
// Dates are ISO 8601 strings.

/** Who is acting. NounIQ keeps the email in its operator log. */
export interface NounIqOperator {
  email: string;
}

export interface NounIqAccount {
  id: string;
  name: string;
  email: string;
  verified: boolean;
  createdAt: string;
  lockedAt: string | null;
}

export interface NounIqWorkspace {
  id: string;
  title: string;
  createdAt: string;
  /** null: the account that made it is gone. */
  owner: NounIqAccount | null;
  accounts: number;
  invites: {
    /** Emailed in the last 24 hours, sent again included. */
    today: number;
    total: number;
    open: number;
    /** What applies now, per 24 hours. */
    limit: number;
    /** null: the normal rule applies. */
    ownLimit: number | null;
    stoppedAt: string | null;
  };
}

export type NounIqAction =
  | 'account.locked'
  | 'account.unlocked'
  | 'invites.stopped'
  | 'invites.allowed'
  | 'invites.limit';

export interface NounIqLogEntry {
  id: string;
  at: string;
  operator: string;
  action: NounIqAction;
  /** An account id or a workspace id. */
  target: string;
  /** The email or workspace name today; null when it is gone. */
  title: string | null;
  detail: { canceled?: number; from?: number | null; to?: number | null };
  note: string;
}

export interface NounIqWorkspaceDetail extends NounIqWorkspace {
  members: (NounIqAccount & { roles: string[] })[];
  history: NounIqLogEntry[];
}

export interface NounIqAccountDetail extends NounIqAccount {
  workspaces: { id: string; title: string; roles: string[] }[];
  history: NounIqLogEntry[];
}

export interface NounIqListParams {
  q?: string;
  /** Workspaces: `sending` or `stopped`. Accounts: `locked`. */
  show?: string;
  offset?: number;
}

export interface NounIqList<T> {
  total: number;
  items: T[];
}
