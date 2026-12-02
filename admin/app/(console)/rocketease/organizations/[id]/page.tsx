import Link from 'next/link';
import { hasCapability, requireCapability } from '@wizeworks/operator-auth/next';
import { logOperatorAction } from '@wizeworks/operator-auth';
import { Heading, Stack, Text } from '@wizeworks/ui';
import type { RocketEaseOrganizationDetail } from '@wizeworks/operator';
import { rocketEaseApi, rocketEaseErrorMessage } from '@/lib/rocketease-api';
import { formatDay } from '@/lib/rocketease-format';
import { ErrorCard } from '../../_components/error-card';
import { BetasCard } from './_components/betas-card';
import { CostsCard } from './_components/costs-card';

const backLink = (
  <Link href="/rocketease/organizations" className="text-base-content text-sm hover:underline">
    ← Organizations
  </Link>
);

function plural(n: number, one: string): string {
  return `${n} ${one}${n === 1 ? '' : 's'}`;
}

export default async function RocketEaseOrganizationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const operator = await requireCapability('rocketease:read');
  const { id } = await params;

  try {
    await logOperatorAction({
      operatorId: operator.id,
      operatorEmail: operator.email,
      capability: 'rocketease:read',
      action: 'rocketease.organization.detail.view',
      targetType: 'rocketease.organization',
      targetId: id,
    });
  } catch {
    // best-effort: a logging failure must never blank the page
  }

  // A 404 here is either an unknown id or RocketEase with no token set, so it is
  // shown in RocketEase's own words rather than as this console's 404.
  let org: RocketEaseOrganizationDetail | null = null;
  let error: string | null = null;
  try {
    org = await rocketEaseApi().getOrganization(id, operator);
  } catch (err) {
    error = rocketEaseErrorMessage(err);
  }

  if (!org) {
    return (
      <Stack gap={6}>
        {backLink}
        <ErrorCard message={error ?? 'Organization unavailable.'} />
      </Stack>
    );
  }

  const canSeeSpend = hasCapability(operator, 'rocketease:spend');
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        {backLink}
        <Heading level={1}>{org.name}</Heading>
        <Text variant="muted">
          {org.slug} · Created {formatDay(org.createdAt)} · {plural(org.workspaces, 'workspace')} ·{' '}
          {plural(org.members, 'member')}
        </Text>
        <Text size="sm">
          You see size, betas{canSeeSpend ? ' and our costs' : ''}. You cannot see posts, media or
          messages, and you cannot sign in as this customer.
        </Text>
      </Stack>

      <BetasCard
        organizationId={org.id}
        organizationName={org.name}
        betas={org.betas}
        canEdit={hasCapability(operator, 'rocketease:beta')}
      />

      {canSeeSpend ? <CostsCard spend={org.spend} /> : null}
    </Stack>
  );
}
