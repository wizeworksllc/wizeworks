'use server';

// The writes of the NounIQ section. Each one re-checks the capability here
// (never trust the client gate). NounIQ keeps its own operator log with the
// operator's email; we write ours too.

import { revalidatePath } from 'next/cache';
import { requireCapability } from '@wizeworks/operator-auth/next';
import { logOperatorAction } from '@wizeworks/operator-auth';
import { nounIqApi, nounIqErrorMessage } from '@/lib/nouniq-api';

export type NounIqActionResult<T> = ({ ok: true } & T) | { ok: false; error: string };

export async function setInvitesAction(
  workspaceId: string,
  input: { stopped: boolean; limit: number | null; note: string }
): Promise<NounIqActionResult<{ canceled: number }>> {
  const operator = await requireCapability('nouniq:act');
  try {
    const { canceled } = await nounIqApi().setInvites(workspaceId, input, operator);
    try {
      await logOperatorAction({
        operatorId: operator.id,
        operatorEmail: operator.email,
        capability: 'nouniq:act',
        action: 'nouniq.invites.set',
        // Not targetTenantId: that column is a sparx tenant UUID.
        targetType: 'nouniq.workspace',
        targetId: workspaceId,
        diff: { ...input, canceled },
      });
    } catch {
      // best-effort audit
    }
    revalidatePath(`/nouniq/workspaces/${workspaceId}`);
    return { ok: true, canceled };
  } catch (err) {
    return { ok: false, error: nounIqErrorMessage(err) };
  }
}

export async function setLockAction(
  accountId: string,
  input: { locked: boolean; note: string }
): Promise<NounIqActionResult<{ changed: boolean }>> {
  const operator = await requireCapability('nouniq:act');
  try {
    const { changed } = await nounIqApi().setLock(accountId, input, operator);
    try {
      await logOperatorAction({
        operatorId: operator.id,
        operatorEmail: operator.email,
        capability: 'nouniq:act',
        action: input.locked ? 'nouniq.account.lock' : 'nouniq.account.unlock',
        targetType: 'nouniq.account',
        targetId: accountId,
        diff: { ...input, changed },
      });
    } catch {
      // best-effort audit
    }
    revalidatePath(`/nouniq/accounts/${accountId}`);
    return { ok: true, changed };
  } catch (err) {
    return { ok: false, error: nounIqErrorMessage(err) };
  }
}
