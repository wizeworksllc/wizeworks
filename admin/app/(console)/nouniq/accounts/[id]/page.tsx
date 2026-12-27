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
import type { NounIqAccountDetail } from '@wizeworks/operator';
import { nounIqApi, nounIqErrorMessage } from '@/lib/nouniq-api';
import { rolesLabel } from '@/lib/nouniq-format';
import { formatDate, formatDateTime } from '@/lib/format';
import { ErrorCard } from '../../../rocketease/_components/error-card';
import { AccountChip } from '../../_components/chips';
import { LogTable } from '../../_components/log-table';
import { logView } from '../../_components/log-view';
import { LockCard } from './_components/lock-card';

const backLink = (
  <Link href="/nouniq/accounts" className="text-base-content text-sm hover:underline">
    ← Accounts
  </Link>
);

export default async function NounIqAccountPage({ params }: { params: Promise<{ id: string }> }) {
  const operator = await requireCapability('nouniq:read');
  const { id } = await params;
  await logView(operator, 'nouniq.account.detail.view', { type: 'nouniq.account', id });

  let account: NounIqAccountDetail | null = null;
  let error: string | null = null;
  try {
    account = await nounIqApi().getAccount(id, operator);
  } catch (err) {
    error = nounIqErrorMessage(err);
  }
  if (!account) {
    return (
      <Stack gap={6}>
        {backLink}
        <ErrorCard message={error ?? 'Account unavailable.'} />
      </Stack>
    );
  }

  return (
    <Stack gap={6}>
      <Stack gap={2}>
        {backLink}
        <Stack direction="row" align="center" gap={3} wrap>
          <Heading level={1}>{account.email}</Heading>
          <AccountChip lockedAt={account.lockedAt} />
        </Stack>
        <Text variant="muted">
          {account.name} · Created {formatDate(account.createdAt)}
          {account.lockedAt ? ` · Locked ${formatDateTime(account.lockedAt)}` : ''}
          {account.verified ? '' : ' · Email not confirmed'}
        </Text>
      </Stack>

      {hasCapability(operator, 'nouniq:act') ? (
        <LockCard id={account.id} email={account.email} locked={account.lockedAt !== null} />
      ) : null}

      <Card>
        <Stack gap={4}>
          <Heading level={2}>Workspaces</Heading>
          {account.workspaces.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Workspace</TableHead>
                  <TableHead>Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {account.workspaces.map((w) => (
                  <TableRow key={w.id}>
                    <TableCell>
                      <Link
                        href={`/nouniq/workspaces/${w.id}`}
                        className="text-base-content hover:underline"
                      >
                        {w.title}
                      </Link>
                    </TableCell>
                    <TableCell>{rolesLabel(w.roles)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Text variant="muted">This account is in no workspace.</Text>
          )}
        </Stack>
      </Card>

      {account.history.length > 0 ? (
        <Card>
          <Stack gap={4}>
            <Heading level={2}>Log</Heading>
            <LogTable items={account.history} target={false} />
          </Stack>
        </Card>
      ) : null}
    </Stack>
  );
}
