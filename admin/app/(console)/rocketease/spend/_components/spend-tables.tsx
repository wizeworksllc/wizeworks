import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from '@wizeworks/ui';
import type { RocketEaseSpendResult } from '@wizeworks/operator';
import { formatUsd, NO_LIMIT } from '@/lib/rocketease-format';
import { LimitBar } from '../../_components/limit-bar';

const num = (n: number) => n.toLocaleString('en-US');

/** What each vendor billed us that month. Epidemic is credits, not dollars,
 *  and its counts are every call ever, because the free credits do not renew. */
export function VendorTable({ spend }: { spend: RocketEaseSpendResult }) {
  const epidemic = spend.epidemic;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Vendor</TableHead>
          <TableHead className="text-right">Jobs</TableHead>
          <TableHead className="text-right">Billed to us</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {spend.byVendor.map((v) => (
          <TableRow key={v.vendor}>
            <TableCell>{v.label}</TableCell>
            <TableCell className="text-right tabular-nums">{num(v.jobs)}</TableCell>
            <TableCell className="text-right tabular-nums">{formatUsd(v.vendorCostUsd)}</TableCell>
          </TableRow>
        ))}
        {epidemic ? (
          <TableRow>
            <TableCell>Epidemic Sound</TableCell>
            <TableCell className="text-right tabular-nums">
              {num(epidemic.downloads + epidemic.previews)} calls, all time
            </TableCell>
            <TableCell className="text-right tabular-nums">
              Free tier · {num(epidemic.creditsUsed)} credits
            </TableCell>
          </TableRow>
        ) : null}
        {spend.byVendor.length === 0 && !epidemic ? (
          <TableRow>
            <TableCell colSpan={3}>
              <Text size="sm" variant="muted">
                No vendor billed us this month.
              </Text>
            </TableCell>
          </TableRow>
        ) : null}
      </TableBody>
    </Table>
  );
}

/** Organizations with a cost that month, and how much of their limit it is. */
export function OrganizationSpendTable({ spend }: { spend: RocketEaseSpendResult }) {
  if (spend.byOrganization.length === 0) {
    return (
      <Text size="sm" variant="muted">
        No organization has a cost this month.
      </Text>
    );
  }
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Organization</TableHead>
          <TableHead className="text-right">Jobs</TableHead>
          <TableHead>
            {spend.ceilingUsd === null
              ? `Monthly limit: ${NO_LIMIT.toLowerCase()}`
              : `Of the ${formatUsd(spend.ceilingUsd)} limit`}
          </TableHead>
          <TableHead className="text-right">Our cost</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {spend.byOrganization.map((o) => (
          <TableRow key={o.organizationId}>
            <TableCell>
              <Link
                href={`/rocketease/organizations/${encodeURIComponent(o.organizationId)}`}
                className="text-base-content font-medium hover:underline"
              >
                {o.name}
              </Link>
            </TableCell>
            <TableCell className="text-right tabular-nums">{num(o.jobs)}</TableCell>
            <TableCell>
              <LimitBar percent={o.percent} label={`${o.name}: ${o.percent} percent of the limit`} />
            </TableCell>
            <TableCell className="text-right tabular-nums">{formatUsd(o.vendorCostUsd)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
