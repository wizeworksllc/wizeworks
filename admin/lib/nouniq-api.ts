import { createNounIqOperatorClient, NounIqApiError } from '@wizeworks/operator';

// Server-only factory for NounIQ's /internal/operator/* client. Reads the
// in-cluster origin and the shared token from env. NEVER import this into a
// client component: the token must never reach the browser.
export function nounIqApi() {
  const token = process.env.NOUNIQ_OPERATOR_TOKEN ?? '';
  if (!token) {
    throw new NounIqApiError(0, "NounIQ isn't connected: NOUNIQ_OPERATOR_TOKEN is not set.");
  }
  const baseUrl = process.env.NOUNIQ_OPERATOR_URL ?? 'http://localhost:4312';
  return createNounIqOperatorClient({ baseUrl, token });
}

/** The sentence a page shows when a NounIQ call fails. */
export function nounIqErrorMessage(err: unknown): string {
  return err instanceof NounIqApiError ? err.message : 'Could not reach NounIQ.';
}
