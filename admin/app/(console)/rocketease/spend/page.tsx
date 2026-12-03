import type { ReactNode } from 'react';
import { requireCapability } from '@wizeworks/operator-auth/next';
import { logOperatorAction } from '@wizeworks/operator-auth';
import { NativeSelect } from '@wizeworks/silicaui-react';
import { Button, Card, Heading, PageHeader, Stack, Text } from '@wizeworks/ui';
import type { RocketEaseSpendResult } from '@wizeworks/operator';
import { rocketEaseApi, rocketEaseErrorMessage } from '@/lib/rocketease-api';
import {
  formatUsd,
  limitsSentence,
  monthLabel,
  NO_LIMIT,
  recentMonths,
} from '@/lib/rocketease-format';
import { ErrorCard } from '../_components/error-card';
import { StatCard } from '../_components/stat-card';
import { OrganizationSpendTable, VendorTable } from './_components/spend-tables';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const num = (n: number) => n.toLocaleString('en-US');

export default async function RocketEaseSpendPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const operator = await requireCapability('rocketease:spend');
  const sp = await searchParams;
  const month = sp.month && MONTH.test(sp.month) ? sp.month : undefined;

  try {
    await logOperatorAction({
      operatorId: operator.id,
      operatorEmail: operator.email,
      capability: 'rocketease:spend',
      action: 'rocketease.spend.view',
      diff: month ? { month } : undefined,
    });
  } catch {
    // best-effort: a logging failure must never blank the page
  }

  let spend: RocketEaseSpendResult | null = null;
  let error: string | null = null;
  try {
    spend = await rocketEaseApi().getSpend(month, operator);
  } catch (err) {
    error = rocketEaseErrorMessage(err);
  }

  return (
    <Stack gap={6}>
      <PageHeader
        title="Our spend"
        description={
          spend
            ? `What vendors bill us for RocketEase AI. ${limitsSentence(spend.ceilingUsd, spend.perJobCeilingUsd)}`
            : 'What vendors bill us for RocketEase AI.'
        }
        actions={<MonthPicker selected={spend?.month ?? month} />}
      />
      {spend ? <SpendBody spend={spend} /> : <ErrorCard message={error ?? 'Spend unavailable.'} />}
    </Stack>
  );
}

function SpendBody({ spend }: { spend: RocketEaseSpendResult }) {
  const e = spend.epidemic;
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Vendor cost"
          value={formatUsd(spend.vendorCostUsd)}
          detail={`${num(spend.jobs)} ${spend.jobs === 1 ? 'job' : 'jobs'} in ${monthLabel(spend.month)}`}
        />
        <StatCard
          label="Organizations at 80% of their limit or more"
          value={spend.ceilingUsd === null ? NO_LIMIT : num(spend.nearLimit)}
          detail={
            spend.highest
              ? `Highest: ${spend.highest.name}${spend.highest.percent === null ? '' : `, ${spend.highest.percent}%`}`
              : 'No organization has a cost this month.'
          }
        />
        <StatCard
          label="Epidemic free credits used"
          value={e ? num(e.creditsUsed) : 'Not in use'}
          of={e ? `of ${num(e.creditsTotal)}` : undefined}
          detail={
            e
              ? `${num(e.downloads)} downloads, ${num(e.previews)} previews. They do not renew.`
              : 'The music catalogue is not Epidemic.'
          }
        />
        <SongsCard songs={spend.songs} month={spend.month} />
      </div>
      <Section title="By vendor">
        <VendorTable spend={spend} />
      </Section>
      <Section title="By organization">
        <OrganizationSpendTable spend={spend} />
      </Section>
      <Text size="sm" variant="muted">
        Organizations with no cost this month are not listed. Epidemic counts are every call ever
        recorded, not this month: the free credits do not renew.
      </Text>
    </>
  );
}

/** Songs are bought once and reused, so their cost sits beside the ceiling, not in it. */
function SongsCard({ songs, month }: { songs: RocketEaseSpendResult['songs']; month: string }) {
  if (!songs) return <StatCard label="Songs bought" value="Not reported" detail="This RocketEase build does not report songs yet." />;
  return (
    <StatCard
      label="Songs bought"
      value={num(songs.bought)}
      detail={`${songs.costUsd === null ? 'Price not recorded' : formatUsd(songs.costUsd)}. ${num(songs.mixes)} ${songs.mixes === 1 ? 'mix' : 'mixes'} in ${monthLabel(month)}. Each song is bought once and reused.`}
    />
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <Stack gap={4}>
        <Heading level={2}>{title}</Heading>
        {children}
      </Stack>
    </Card>
  );
}

/** A plain GET form, so the month is in the URL and needs no client code. */
function MonthPicker({ selected }: { selected: string | undefined }) {
  const months = recentMonths(12);
  if (selected && !months.includes(selected)) months.push(selected);
  return (
    <form method="get" className="flex items-end gap-2">
      <NativeSelect
        name="month"
        defaultValue={selected ?? months[0]}
        aria-label="Month"
        className="w-48"
      >
        {months.map((m) => (
          <option key={m} value={m}>
            {monthLabel(m)}
          </option>
        ))}
      </NativeSelect>
      <Button type="submit" variant="soft">
        Show
      </Button>
    </form>
  );
}
