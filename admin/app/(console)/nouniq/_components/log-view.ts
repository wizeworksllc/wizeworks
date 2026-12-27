import { logOperatorAction } from '@wizeworks/operator-auth';

/** Records that an operator looked at a NounIQ page. */
export async function logView(
  operator: { id: string; email: string },
  action: string,
  target?: { type: 'nouniq.workspace' | 'nouniq.account'; id: string }
): Promise<void> {
  try {
    await logOperatorAction({
      operatorId: operator.id,
      operatorEmail: operator.email,
      capability: 'nouniq:read',
      action,
      targetType: target?.type,
      targetId: target?.id,
    });
  } catch {
    // best-effort: a logging failure must never blank the page
  }
}
