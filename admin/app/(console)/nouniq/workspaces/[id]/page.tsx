import Link from 'next/link';
import { hasCapability, requireCapability } from '@wizeworks/operator-auth/next';
import {
  Card,
  Heading,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from '@wizeworks/ui';
import type { NounIqWorkspaceDetail } from '@wizeworks/operator';
import { nounIqApi, nounIqErrorMessage } from '@/lib/nouniq-api';
import { countOf, rolesLabel } from '@/lib/nouniq-format';
import { formatDate, formatDateTime } from '@/lib/format';
import { ErrorCard } from '../../../rocketease/_components/error-card';
import { StatCard } from '../../../rocketease/_components/stat-card';
import { AccountChip } from '../../_components/chips';
import { LogTable } from '../../_components/log-table';
import { logView } from '../../_components/log-view';
import { InvitesCard } from './_components/invites-card';

const backLink = (
  <Link href="/nouniq/workspaces" className="text-base-content text-sm hover:underline">
    ← Workspaces
  </Link>
);

export default async function NounIqWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const operator = await requireCapability('nouniq:read');
  const { id } = await params;
  await logView(operator, 'nouniq.workspace.detail.view', { type: 'nouniq.workspace', id });

  let workspace: NounIqWorkspaceDetail | null = null;
  let error: string | null = null;
  try {
    workspace = await nounIqApi().getWorkspace(id, operator);
  } catch (err) {
    error = nounIqErrorMessage(err);
  }
  if (!workspace) {
    return (
      <Stack gap={6}>
        {backLink}
        <ErrorCard message={error ?? 'Workspace unavailable.'} />
      </Stack>
    );
  }

  const { invites, members, owner } = workspace;
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        {backLink}
        <Heading level={1}>{workspace.title}</Heading>
        <Text variant="muted">
          {owner ? (
            <Link
              href={`/nouniq/accounts/${encodeURIComponent(owner.id)}`}
              className="hover:underline"
            >
              {owner.email}
            </Link>
          ) : (
            'The owner is deleted'
          )}{' '}
          · Created {formatDate(workspace.createdAt)} · {countOf(workspace.accounts, 'account')}
        </Text>
      </Stack>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Invites today"
          value={invites.today.toLocaleString('en-US')}
          of={`of ${invites.limit.toLocaleString('en-US')}`}
          detail={invites.ownLimit === null ? 'The normal limit' : 'An operator set this limit'}
        />
        <StatCard
          label="Invites in total"
          value={invites.total.toLocaleString('en-US')}
          detail="Sent by email"
        />
        <StatCard
          label="Open invites"
          value={invites.open.toLocaleString('en-US')}
          detail={
            invites.stoppedAt
              ? `Invites stopped ${formatDateTime(invites.stoppedAt)}`
              : 'Not used yet'
          }
        />
      </div>

      {hasCapability(operator, 'nouniq:act') ? (
        <InvitesCard id={workspace.id} title={workspace.title} invites={invites} />
      ) : null}

      <Card>
        <Stack gap={4}>
          <Heading level={2}>Accounts</Heading>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <Link
                      href={`/nouniq/accounts/${encodeURIComponent(m.id)}`}
                      className="text-base-content hover:underline"
                    >
                      {m.email}
                    </Link>
                  </TableCell>
                  <TableCell>{rolesLabel(m.roles)}</TableCell>
                  <TableCell>
                    <AccountChip lockedAt={m.lockedAt} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {workspace.accounts > members.length ? (
            <Text size="sm" variant="muted">
              Showing {members.length} of {workspace.accounts}.
            </Text>
          ) : null}
        </Stack>
      </Card>

      {workspace.history.length > 0 ? (
        <Card>
          <Stack gap={4}>
            <Heading level={2}>Log</Heading>
            <LogTable items={workspace.history} target={false} />
          </Stack>
        </Card>
      ) : null}
    </Stack>
  );
}
