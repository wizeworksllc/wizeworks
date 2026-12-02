// The typed client for RocketEase's `/internal/operator/*` routes (the
// RocketEase repo's docs/operator-api.md). Same trust model as the sparx client:
// the console signs the operator in and checks the capability FIRST, then
// presents the shared token plus who is acting. RocketEase fails closed: no
// token configured there answers 404, a wrong one 401.
//
// SERVER-ONLY. The token must never reach a browser.

import type {
  RocketEaseBeta,
  RocketEaseBetaInput,
  RocketEaseOperator,
  RocketEaseOrganizationDetail,
  RocketEaseOrganizationListParams,
  RocketEaseOrganizationListResult,
  RocketEaseSpendResult,
} from './types';

export const ROCKETEASE_TOKEN_HEADER = 'x-rocketease-operator-token';
export const ROCKETEASE_OPERATOR_ID_HEADER = 'x-rocketease-operator-id';
export const ROCKETEASE_OPERATOR_EMAIL_HEADER = 'x-rocketease-operator-email';

export interface RocketEaseOperatorClientConfig {
  /** e.g. `http://platform.rocketease.svc.cluster.local` in-cluster. */
  baseUrl: string;
  /** The shared secret (env `ROCKETEASE_OPERATOR_TOKEN`). */
  token: string;
}

/** A failed call. `status` is the HTTP status, or 0 when nothing answered.
 *  `message` is RocketEase's own sentence when it sent one. */
export class RocketEaseApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'RocketEaseApiError';
  }
}

export interface RocketEaseOperatorClient {
  listOrganizations(
    params: RocketEaseOrganizationListParams,
    operator: RocketEaseOperator
  ): Promise<RocketEaseOrganizationListResult>;
  getOrganization(id: string, operator: RocketEaseOperator): Promise<RocketEaseOrganizationDetail>;
  setBeta(
    id: string,
    input: RocketEaseBetaInput,
    operator: RocketEaseOperator
  ): Promise<{ beta: RocketEaseBeta }>;
  /** `month` is `YYYY-MM`; omitted, RocketEase uses the current month. */
  getSpend(month: string | undefined, operator: RocketEaseOperator): Promise<RocketEaseSpendResult>;
}

export function createRocketEaseOperatorClient(
  config: RocketEaseOperatorClientConfig
): RocketEaseOperatorClient {
  const base = config.baseUrl.replace(/\/+$/, '');

  async function request<T>(
    path: string,
    operator: RocketEaseOperator,
    body?: unknown
  ): Promise<T> {
    const headers: Record<string, string> = {
      [ROCKETEASE_TOKEN_HEADER]: config.token,
      [ROCKETEASE_OPERATOR_ID_HEADER]: operator.id,
      [ROCKETEASE_OPERATOR_EMAIL_HEADER]: operator.email,
    };
    if (body !== undefined) headers['content-type'] = 'application/json';

    let res: Response;
    try {
      res = await fetch(`${base}/internal/operator${path}`, {
        method: body !== undefined ? 'POST' : 'GET',
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: 'no-store',
      });
    } catch {
      throw new RocketEaseApiError(0, `Could not reach RocketEase at ${base}.`);
    }
    if (!res.ok) throw new RocketEaseApiError(res.status, await errorSentence(res));
    return (await res.json()) as T;
  }

  const org = (id: string) => `/organizations/${encodeURIComponent(id)}`;

  return {
    listOrganizations: (params, operator) => {
      const qs = new URLSearchParams();
      if (params.q) qs.set('q', params.q);
      if (params.beta) qs.set('beta', params.beta);
      if (params.limit !== undefined) qs.set('limit', String(params.limit));
      if (params.offset !== undefined) qs.set('offset', String(params.offset));
      const query = qs.toString();
      return request(`/organizations${query ? `?${query}` : ''}`, operator);
    },
    getOrganization: (id, operator) => request(org(id), operator),
    setBeta: (id, input, operator) => request(`${org(id)}/betas`, operator, input),
    getSpend: (month, operator) =>
      request(`/spend${month ? `?month=${encodeURIComponent(month)}` : ''}`, operator),
  };
}

/** RocketEase answers `{ "error": "<sentence>" }`; anything else gets a fallback. */
async function errorSentence(res: Response): Promise<string> {
  try {
    const parsed = (await res.json()) as { error?: unknown };
    if (typeof parsed.error === 'string' && parsed.error) return parsed.error;
  } catch {
    // not JSON
  }
  return `RocketEase answered ${res.status}.`;
}
