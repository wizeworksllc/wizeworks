import type { NounIqLogEntry } from '@wizeworks/operator';

const number = (n: number) => n.toLocaleString('en-US');

/** `1 invite`, `4,034 invites`. */
export function countOf(n: number, one: string): string {
  return `${number(n)} ${one}${n === 1 ? '' : 's'}`;
}

/** NounIQ's role names are internal; these are the words its own screens use. */
const ROLES: Record<string, string> = {
  designer: 'Administrator',
  manager: 'Manager',
  provider: 'Support staff',
  initiator: 'Requester',
  agent: 'Agent',
};

export function rolesLabel(roles: string[]): string {
  return roles.map((r) => ROLES[r] ?? r).join(', ');
}

/** What an operator did, as a sentence without its subject. */
export function actionLabel(entry: Pick<NounIqLogEntry, 'action' | 'detail'>): string {
  switch (entry.action) {
    case 'account.locked':
      return 'Locked the account';
    case 'account.unlocked':
      return 'Unlocked the account';
    case 'invites.stopped':
      return `Stopped invites and canceled ${countOf(entry.detail.canceled ?? 0, 'open invite')}`;
    case 'invites.allowed':
      return 'Allowed invites again';
    case 'invites.limit':
      return entry.detail.to == null
        ? 'Put back the normal invite limit'
        : `Set the invite limit to ${number(entry.detail.to)} a day`;
    default:
      return entry.action;
  }
}

/** Where a log entry points: its account page or its workspace page. */
export function targetHref(entry: Pick<NounIqLogEntry, 'action' | 'target'>): string {
  const kind = entry.action.startsWith('account.') ? 'accounts' : 'workspaces';
  return `/nouniq/${kind}/${encodeURIComponent(entry.target)}`;
}

/** A list address that keeps the search and filter; the first page has no offset. */
export function nounIqListHref(base: string, q: string, show: string, offset = 0): string {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (show) params.set('show', show);
  if (offset > 0) params.set('offset', String(offset));
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/** The typed limit: '' is the normal rule (null); undefined is not a valid number. */
export function parseLimit(value: string): number | null | undefined {
  const text = value.trim();
  if (!text) return null;
  const n = Number(text);
  return Number.isInteger(n) && n >= 1 && n <= 5000 ? n : undefined;
}
