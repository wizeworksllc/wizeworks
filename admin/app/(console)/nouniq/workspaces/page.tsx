import Link from 'next/link';
import { requireCapability } from '@wizeworks/operator-auth/next';
import {
  PageHeader,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from '@wizeworks/ui';
import { NOUNIQ_PAGE_SIZE, type NounIqList, type NounIqWorkspace } from '@wizeworks/operator';
import { nounIqApi, nounIqErrorMessage } from '@/lib/nouniq-api';
import { nounIqListHref } from '@/lib/nouniq-format';
import { formatDate } from '@/lib/format';
import { ErrorCard } from '../../rocketease/_components/error-card';
import { Pager } from '../../rocketease/_components/pager';
import { InvitesChip } from '../_components/chips';
import { ListTools } from '../_components/list-tools';
import { logView } from '../_components/log-view';

const BASE = '/nouniq/workspaces';
const FILTERS = [
  { key: '', label: 'All' },
  { key: 'sending', label: 'Sent invites today' },
  { key: 'stopped', label: 'Invites stopped' },
];

export default async function NounIqWorkspacesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; show?: string; offset?: string }>;
}) {
  const operator = await requireCapability('nouniq:read');
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const show = FILTERS.some((f) => f.key === sp.show) ? (sp.show ?? '') : '';
  const offset = Math.max(0, Number.parseInt(sp.offset ?? '', 10) || 0);
  await logView(operator, 'nouniq.workspace.list.view');

  let result: NounIqList<NounIqWorkspace> | null = null;
  let error: string | null = null;
  try {
    result = await nounIqApi().listWorkspaces({ q, show, offset }, operator);
  } catch (err) {
    error = nounIqErrorMessage(err);
  }

  return (
    <Stack gap={6}>
      <PageHeader
        title="Workspaces"
        description="Every NounIQ workspace, newest first. You see its size and its invites. You cannot see requests, files or messages."
      />
      <ListTools
        base={BASE}
        q={q}
        show={show}
        placeholder="Name or owner email"
        filters={FILTERS}
      />
      {error ? (
        <ErrorCard message={error} />
      ) : result && result.items.length > 0 ? (
        <Stack gap={3}>
          <WorkspacesTable items={result.items} />
          <Pager
            total={result.total}
            limit={NOUNIQ_PAGE_SIZE}
            offset={offset}
            hrefFor={(o) => nounIqListHref(BASE, q, show, o)}
          />
        </Stack>
      ) : (
        <ErrorCard message={q || show ? 'No workspace matches.' : 'No workspaces yet.'} />
      )}
    </Stack>
  );
}

function WorkspacesTable({ items }: { items: NounIqWorkspace[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Workspace</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Accounts</TableHead>
          <TableHead className="text-right">Invites today</TableHead>
          <TableHead className="text-right">Invites in total</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((w) => (
          <TableRow key={w.id}>
            <TableCell>
              <Link
                href={`${BASE}/${w.id}`}
                className="text-base-content font-medium hover:underline"
              >
                {w.title}
              </Link>
            </TableCell>
            <TableCell>
              {w.owner ? (
                <Link
                  href={`/nouniq/accounts/${encodeURIComponent(w.owner.id)}`}
                  className="text-base-content hover:underline"
                >
                  {w.owner.email}
                </Link>
              ) : (
                <Text size="sm" variant="muted">
                  Deleted
                </Text>
              )}
            </TableCell>
            <TableCell>
              <Text size="sm" variant="muted" className="whitespace-nowrap">
                {formatDate(w.createdAt)}
              </Text>
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {w.accounts.toLocaleString('en-US')}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {w.invites.today.toLocaleString('en-US')} of{' '}
              {w.invites.limit.toLocaleString('en-US')}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {w.invites.total.toLocaleString('en-US')}
            </TableCell>
            <TableCell>
              <InvitesChip stoppedAt={w.invites.stoppedAt} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
