import Link from 'next/link';
import {
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from '@wizeworks/ui';
import type { RocketEaseOrganizationListItem } from '@wizeworks/operator';
import { formatDay, formatUsd, monthLabel, NO_LIMIT } from '@/lib/rocketease-format';
import { BetaChip } from '../../_components/beta-chip';
import type { BetaColumn } from './beta-columns';

// Every RocketEase organization: size, one column per beta, and (with
// rocketease:spend) what its AI media cost us this month.
export function OrganizationsTable({
  items,
  betas,
  spend,
}: {
  items: RocketEaseOrganizationListItem[];
  betas: BetaColumn[];
  /** Omitted without rocketease:spend. */
  spend?: { month: string; ceilingUsd: number | null };
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Organization</TableHead>
          <TableHead className="text-right">Workspaces</TableHead>
          <TableHead>Created</TableHead>
          {betas.map((b) => (
            <TableHead key={b.feature}>{b.label}</TableHead>
          ))}
          {spend ? (
            <TableHead className="text-right">Our spend · {monthLabel(spend.month, 'short')}</TableHead>
          ) : null}
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((org) => (
          <TableRow key={org.id}>
            <TableCell>
              <Stack gap={0}>
                <Link
                  href={`/rocketease/organizations/${encodeURIComponent(org.id)}`}
                  className="text-base-content font-medium hover:underline"
                >
                  {org.name}
                </Link>
                <Text size="xs" variant="muted">
                  {org.slug}
                </Text>
              </Stack>
            </TableCell>
            <TableCell className="text-right tabular-nums">{org.workspaces}</TableCell>
            <TableCell>
              <Text size="sm" variant="muted">
                {formatDay(org.createdAt)}
              </Text>
            </TableCell>
            {betas.map((b) => (
              <TableCell key={b.feature}>
                <BetaChip on={org.betas.some((x) => x.feature === b.feature && x.on)} />
              </TableCell>
            ))}
            {spend ? (
              <TableCell className="text-right">
                <Text as="span" size="sm" className="tabular-nums">
                  {formatUsd(org.spendUsd)}
                </Text>
                <Text as="span" size="sm" variant="muted">
                  {spend.ceilingUsd === null
                    ? ` · ${NO_LIMIT}`
                    : ` of ${formatUsd(spend.ceilingUsd)}`}
                </Text>
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
