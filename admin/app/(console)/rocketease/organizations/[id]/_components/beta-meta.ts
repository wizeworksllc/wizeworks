import type { RocketEaseBeta } from '@wizeworks/operator';
import { formatDay } from '@/lib/rocketease-format';

/** The line under a beta: who changed it, when, until when, and why. */
export function betaMeta(beta: RocketEaseBeta, now: Date = new Date()): string {
  if (beta.state === null) {
    return beta.on ? "On from RocketEase's own settings. Never set here." : 'Never turned on.';
  }
  const parts: string[] = [];
  const verb = beta.state === 'enabled' ? 'Turned on' : 'Turned off';
  const when = beta.updatedAt ? ` ${formatDay(beta.updatedAt)}` : '';
  const who = beta.grantedBy ? ` by ${beta.grantedBy}` : '';
  parts.push(`${verb}${when}${who}`);
  if (beta.state === 'enabled') {
    if (!beta.expiresAt) parts.push('No end date');
    else {
      const ended = new Date(beta.expiresAt).getTime() <= now.getTime();
      parts.push(`${ended ? 'Ended' : 'Ends'} ${formatDay(beta.expiresAt)}`);
    }
  }
  if (beta.note) parts.push(`Note: ${beta.note}`);
  return parts.join(' · ');
}
