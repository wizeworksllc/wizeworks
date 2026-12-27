import { requireCapability } from '@wizeworks/operator-auth/next';
import { PageHeader, Stack } from '@wizeworks/ui';
import { NOUNIQ_PAGE_SIZE, type NounIqList, type NounIqLogEntry } from '@wizeworks/operator';
import { nounIqApi, nounIqErrorMessage } from '@/lib/nouniq-api';
import { nounIqListHref } from '@/lib/nouniq-format';
import { ErrorCard } from '../../rocketease/_components/error-card';
import { Pager } from '../../rocketease/_components/pager';
import { LogTable } from '../_components/log-table';
import { logView } from '../_components/log-view';

export default async function NounIqLogPage({
  searchParams,
}: {
  searchParams: Promise<{ offset?: string }>;
}) {
  const operator = await requireCapability('nouniq:read');
  const offset = Math.max(0, Number.parseInt((await searchParams).offset ?? '', 10) || 0);
  await logView(operator, 'nouniq.log.view');

  let result: NounIqList<NounIqLogEntry> | null = null;
  let error: string | null = null;
  try {
    result = await nounIqApi().listLog(offset, operator);
  } catch (err) {
    error = nounIqErrorMessage(err);
  }

  return (
    <Stack gap={6}>
      <PageHeader title="Log" description="What operators did in NounIQ, newest first." />
      {error ? (
        <ErrorCard message={error} />
      ) : result && result.items.length > 0 ? (
        <Stack gap={3}>
          <LogTable items={result.items} target />
          <Pager
            total={result.total}
            limit={NOUNIQ_PAGE_SIZE}
            offset={offset}
            hrefFor={(o) => nounIqListHref('/nouniq/log', '', '', o)}
          />
        </Stack>
      ) : (
        <ErrorCard message="No operator did anything yet." />
      )}
    </Stack>
  );
}
