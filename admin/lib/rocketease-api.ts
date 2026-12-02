import { createRocketEaseOperatorClient, RocketEaseApiError } from '@wizeworks/operator';

// Server-only factory for RocketEase's /internal/operator/* client. Reads the
// in-cluster origin and the shared token from env. NEVER import this into a
// client component: the token must never reach the browser.
export function rocketEaseApi() {
  const token = process.env.ROCKETEASE_OPERATOR_TOKEN ?? '';
  if (!token) {
    throw new RocketEaseApiError(
      0,
      "RocketEase isn't connected: ROCKETEASE_OPERATOR_TOKEN is not set."
    );
  }
  const baseUrl = process.env.ROCKETEASE_OPERATOR_URL ?? 'http://localhost:5001';
  return createRocketEaseOperatorClient({ baseUrl, token });
}

/** The sentence a page shows when a RocketEase call fails. */
export function rocketEaseErrorMessage(err: unknown): string {
  return err instanceof RocketEaseApiError ? err.message : 'Could not reach RocketEase.';
}
