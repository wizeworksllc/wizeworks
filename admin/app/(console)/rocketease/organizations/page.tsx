import Link from 'next/link';
import { hasCapability, requireCapability } from '@wizeworks/operator-auth/next';
import { logOperatorAction } from '@wizeworks/operator-auth';
import { Input } from '@wizeworks/silicaui-react';
import { Button, PageHeader, Stack, Text } from '@wizeworks/ui';
// The server entry: this page is a server component, and the main entry's copy is client-only.
import { buttonClasses } from '@wizeworks/silicaui-react/server';
import type { RocketEaseOrganizationListResult } from '@wizeworks/operator';
import { rocketEaseApi, rocketEaseErrorMessage } from '@/lib/rocketease-api';
import { formatUsd } from '@/lib/rocketease-format';
import { ErrorCard } from '../_components/error-card';
import { Pager } from '../_components/pager';
import { betaColumns, type BetaColumn } from './_components/beta-columns';
import { OrganizationsTable } from './_components/organizations-table';

const PAGE_SIZE = 50;
const BASE = '/rocketease/organizations';

function listHref(q: string, beta: string, offset = 0): string {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (beta) params.set('beta', beta);
  if (offset > 0) params.set('offset', String(offset));
  const qs = params.toString();
  return qs ? `${BASE}?${qs}` : BASE;
}

export default async function RocketEaseOrganizationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; beta?: string; offset?: string }>;
}) {
  const operator = await requireCapability('rocketease:read');
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const beta = (sp.beta ?? '').trim();
  const offset = Math.max(0, Number.parseInt(sp.offset ?? '', 10) || 0);
  const canSeeSpend = hasCapability(operator, 'rocketease:spend');

  try {
    await logOperatorAction({
      operatorId: operator.id,
      operatorEmail: operator.email,
      capability: 'rocketease:read',
      action: 'rocketease.organization.list.view',
    });
  } catch {
    // best-effort: a logging failure must never blank the page
  }

  let result: RocketEaseOrganizationListResult | null = null;
  let error: string | null = null;
  try {
    result = await rocketEaseApi().listOrganizations(
      { q: q || undefined, beta: beta || undefined, limit: PAGE_SIZE, offset },
      operator
    );
  } catch (err) {
    error = rocketEaseErrorMessage(err);
  }
  const columns = betaColumns(result?.items ?? []);

  return (
    <Stack gap={6}>
      <PageHeader
        title="Organizations"
        description="Every RocketEase customer. Size, betas and what their media costs us this month. No customer content, and no way to sign in as a customer."
      />

      <Stack direction="row" align="center" gap={4} className="flex-wrap">
        <form method="get" className="flex gap-2">
          <Input
            name="q"
            defaultValue={q}
            placeholder="Name or slug"
            aria-label="Search organizations"
            className="max-w-sm"
          />
          {/* Carried through, or a search would silently drop the beta filter. */}
          {beta ? <input type="hidden" name="beta" value={beta} /> : null}
          <Button type="submit" variant="soft">
            Search
          </Button>
        </form>
        <FilterChips q={q} active={beta} columns={columns} />
      </Stack>

      {error ? (
        <ErrorCard message={error} />
      ) : result && result.items.length > 0 ? (
        <Stack gap={3}>
          <OrganizationsTable
            items={result.items}
            betas={columns}
            spend={canSeeSpend ? { month: result.month, ceilingUsd: result.ceilingUsd } : undefined}
          />
          <Pager
            total={result.total}
            limit={PAGE_SIZE}
            offset={offset}
            hrefFor={(o) => listHref(q, beta, o)}
          />
          {canSeeSpend ? (
            <Text size="sm" variant="muted">
              Spend is what vendors bill us for this organization&apos;s AI media.{' '}
              {result.ceilingUsd === null
                ? 'No monthly limit per organization is set.'
                : `${formatUsd(result.ceilingUsd)} is the monthly limit per organization.`}
            </Text>
          ) : null}
        </Stack>
      ) : (
        <ErrorCard message={emptyMessage(q, beta, columns)} />
      )}
    </Stack>
  );
}

function emptyMessage(q: string, beta: string, columns: BetaColumn[]): string {
  const label = columns.find((c) => c.feature === beta)?.label ?? beta;
  if (q && beta) return `No organization with ${label} on matches “${q}”.`;
  if (beta) return `No organization has ${label} on.`;
  if (q) return `No organizations match “${q}”.`;
  return 'No organizations yet.';
}

/** All, then one chip per beta: "<beta> on". The search text is kept. */
function FilterChips({ q, active, columns }: { q: string; active: string; columns: BetaColumn[] }) {
  const chips = [
    { key: '', label: 'All' },
    ...columns.map((c) => ({ key: c.feature, label: `${c.label} on` })),
  ];
  return (
    <nav aria-label="Filter by beta" className="flex flex-wrap gap-2">
      {chips.map((chip) => {
        const current = chip.key === active;
        return (
          <Link
            key={chip.key || 'all'}
            href={listHref(q, chip.key)}
            aria-current={current ? 'true' : undefined}
            className={buttonClasses({
              color: current ? 'primary' : 'neutral',
              variant: current ? 'solid' : 'outline',
            })}
          >
            {chip.label}
          </Link>
        );
      })}
    </nav>
  );
}
