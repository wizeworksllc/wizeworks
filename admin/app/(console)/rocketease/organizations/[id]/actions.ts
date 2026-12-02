'use server';

// Turn one RocketEase beta on or off for one organization. Re-checks the
// capability here (never trust the client gate); RocketEase writes the change
// into the customer's own audit log with the operator's email, and we write ours.

import { revalidatePath } from 'next/cache';
import { requireCapability } from '@wizeworks/operator-auth/next';
import { logOperatorAction } from '@wizeworks/operator-auth';
import type { RocketEaseBeta } from '@wizeworks/operator';
import { rocketEaseApi, rocketEaseErrorMessage } from '@/lib/rocketease-api';

export type BetaActionResult = { ok: true; beta: RocketEaseBeta } | { ok: false; error: string };

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export async function setBetaAction(
  organizationId: string,
  input: { feature: string; enabled: boolean; note?: string; expiresAt: string | null }
): Promise<BetaActionResult> {
  const operator = await requireCapability('rocketease:beta');
  const note = input.note?.trim() || undefined;
  const expiresAt = input.enabled ? input.expiresAt || null : null;
  if (expiresAt && !DAY.test(expiresAt)) {
    return { ok: false, error: 'The end date must be a day, like 2026-12-31.' };
  }
  try {
    const { beta } = await rocketEaseApi().setBeta(
      organizationId,
      { feature: input.feature, enabled: input.enabled, note, expiresAt },
      operator
    );
    try {
      await logOperatorAction({
        operatorId: operator.id,
        operatorEmail: operator.email,
        capability: 'rocketease:beta',
        action: input.enabled ? 'rocketease.beta.grant' : 'rocketease.beta.revoke',
        // Not targetTenantId: that column is a sparx tenant UUID.
        targetType: 'rocketease.organization',
        targetId: organizationId,
        diff: { feature: input.feature, enabled: input.enabled, note: note ?? null, expiresAt },
      });
    } catch {
      // best-effort audit
    }
    revalidatePath(`/rocketease/organizations/${organizationId}`);
    return { ok: true, beta };
  } catch (err) {
    return { ok: false, error: rocketEaseErrorMessage(err) };
  }
}
