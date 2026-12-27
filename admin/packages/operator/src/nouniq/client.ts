// The typed client for NounIQ's `/internal/operator/*` routes (the NounIQ repo's
// docs/05-integrations/OPERATOR-API.md). The console signs the operator in and
// checks the capability FIRST, then presents the shared token plus who is acting.
//
// SERVER-ONLY. The token must never reach a browser.

import type {
  NounIqAccount,
  NounIqAccountDetail,
  NounIqList,
  NounIqListParams,
  NounIqLogEntry,
  NounIqOperator,
  NounIqWorkspace,
  NounIqWorkspaceDetail,
} from './types';

export const NOUNIQ_TOKEN_HEADER = 'x-nouniq-operator-token';
export const NOUNIQ_OPERATOR_EMAIL_HEADER = 'x-nouniq-operator-email';
/** NounIQ answers lists in pages of this size. */
export const NOUNIQ_PAGE_SIZE = 50;

export interface NounIqOperatorClientConfig {
  /** e.g. `http://nouniq-operator.nouniq.svc.cluster.local` in-cluster. */
  baseUrl: string;
  /** The shared secret (env `NOUNIQ_OPERATOR_TOKEN`). */
  token: string;
}

/** A failed call. `status` is the HTTP status, or 0 when nothing answered.
 *  `message` is NounIQ's own sentence when it sent one. */
export class NounIqApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'NounIqApiError';
  }
}

export interface NounIqOperatorClient {
  listWorkspaces(p: NounIqListParams, o: NounIqOperator): Promise<NounIqList<NounIqWorkspace>>;
  getWorkspace(id: string, o: NounIqOperator): Promise<NounIqWorkspaceDetail>;
  /** `limit` null: the normal rule. Stopping cancels every open emailed invite. */
  setInvites(
    id: string,
    input: { stopped: boolean; limit: number | null; note: string },
    o: NounIqOperator
  ): Promise<{ canceled: number }>;
  listAccounts(p: NounIqListParams, o: NounIqOperator): Promise<NounIqList<NounIqAccount>>;
  getAccount(id: string, o: NounIqOperator): Promise<NounIqAccountDetail>;
  setLock(
    id: string,
    input: { locked: boolean; note: string },
    o: NounIqOperator
  ): Promise<{ changed: boolean }>;
  listLog(offset: number, o: NounIqOperator): Promise<NounIqList<NounIqLogEntry>>;
}

export function createNounIqOperatorClient(
  config: NounIqOperatorClientConfig
): NounIqOperatorClient {
  const base = config.baseUrl.endsWith('/') ? config.baseUrl.slice(0, -1) : config.baseUrl;

  async function request<T>(path: string, operator: NounIqOperator, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {
      [NOUNIQ_TOKEN_HEADER]: config.token,
      [NOUNIQ_OPERATOR_EMAIL_HEADER]: operator.email,
    };
    if (body !== undefined) headers['content-type'] = 'application/json';

    let res: Response;
    try {
      res = await fetch(`${base}/internal/operator${path}`, {
        method: body !== undefined ? 'POST' : 'GET',
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: 'no-store',
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new NounIqApiError(0, `Could not reach NounIQ at ${base}.`);
    }
    if (!res.ok) throw new NounIqApiError(res.status, await errorSentence(res));
    return (await res.json()) as T;
  }

  const list = (path: string, p: NounIqListParams) => {
    const qs = new URLSearchParams();
    if (p.q) qs.set('q', p.q);
    if (p.show) qs.set('show', p.show);
    if (p.offset) qs.set('offset', String(p.offset));
    const query = qs.toString();
    return query ? `${path}?${query}` : path;
  };
  const one = (kind: string, id: string) => `/${kind}/${encodeURIComponent(id)}`;

  return {
    listWorkspaces: (p, o) => request(list('/workspaces', p), o),
    getWorkspace: (id, o) => request(one('workspaces', id), o),
    setInvites: (id, input, o) => request(`${one('workspaces', id)}/invites`, o, input),
    listAccounts: (p, o) => request(list('/accounts', p), o),
    getAccount: (id, o) => request(one('accounts', id), o),
    setLock: (id, input, o) => request(`${one('accounts', id)}/lock`, o, input),
    listLog: (offset, o) => request(list('/log', { offset }), o),
  };
}

/** NounIQ answers `{ "error": "<sentence>" }`; anything else gets a fallback. */
async function errorSentence(res: Response): Promise<string> {
  try {
    const parsed = (await res.json()) as { error?: unknown };
    if (typeof parsed.error === 'string' && parsed.error) return parsed.error;
  } catch {
    // not JSON
  }
  return `NounIQ answered ${res.status}.`;
}
