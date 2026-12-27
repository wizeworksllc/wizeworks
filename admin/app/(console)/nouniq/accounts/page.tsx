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
import { NOUNIQ_PAGE_SIZE, type NounIqAccount, type NounIqList } from '@wizeworks/operator';
import { nounIqApi, nounIqErrorMessage } from '@/lib/nouniq-api';
import { nounIqListHref } from '@/lib/nouniq-format';
import { formatDate } from '@/lib/format';
import { ErrorCard } from '../../rocketease/_components/error-card';
import { Pager } from '../../rocketease/_components/pager';
import { AccountChip } from '../_components/chips';
import { ListTools } from '../_components/list-tools';
import { logView } from '../_components/log-view';

const BASE = '/nouniq/accounts';
const FILTERS = [
  { key: '', label: 'All' },
  { key: 'locked', label: 'Locked' },
];

export default async function NounIqAccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; show?: string; offset?: string }>;
}) {
  const operator = await requireCapability('nouniq:read');
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const show = sp.show === 'locked' ? 'locked' : '';
  const offset = Math.max(0, Number.parseInt(sp.offset ?? '', 10) || 0);
  await logView(operator, 'nouniq.account.list.view');

  let result: NounIqList<NounIqAccount> | null = null;
  let error: string | null = null;
  try {
    result = await nounIqApi().listAccounts({ q, show, offset }, operator);
  } catch (err) {
    error = nounIqErrorMessage(err);
  }

  return (
    <Stack gap={6}>
      <PageHeader title="Accounts" description="Every NounIQ account, newest first." />
      <ListTools base={BASE} q={q} show={show} placeholder="Name or email" filters={FILTERS} />
      {error ? (
        <ErrorCard message={error} />
      ) : result && result.items.length > 0 ? (
        <Stack gap={3}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.items.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <Link
                      href={`${BASE}/${encodeURIComponent(a.id)}`}
                      className="text-base-content font-medium hover:underline"
                    >
                      {a.email}
                    </Link>
                  </TableCell>
                  <TableCell>{a.name}</TableCell>
                  <TableCell>
                    <Text size="sm" variant="muted" className="whitespace-nowrap">
                      {formatDate(a.createdAt)}
                    </Text>
                  </TableCell>
                  <TableCell>
                    <AccountChip lockedAt={a.lockedAt} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pager
            total={result.total}
            limit={NOUNIQ_PAGE_SIZE}
            offset={offset}
            hrefFor={(o) => nounIqListHref(BASE, q, show, o)}
          />
        </Stack>
      ) : (
        <ErrorCard message={q || show ? 'No account matches.' : 'No accounts yet.'} />
      )}
    </Stack>
  );
}
