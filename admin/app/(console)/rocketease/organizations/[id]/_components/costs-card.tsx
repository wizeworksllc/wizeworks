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
import type { RocketEaseOrganizationDetail } from '@wizeworks/operator';
import { formatUsd, monthLabel, NO_LIMIT, percentOf } from '@/lib/rocketease-format';
import { LimitBar } from '../../../_components/limit-bar';

type Spend = RocketEaseOrganizationDetail['spend'];

// What this organization's AI media cost us this month. Vendor dollars are our
// cost of goods: shown here (rocketease:spend), never to the customer, who sees
// credits.
export function CostsCard({ spend }: { spend: Spend }) {
  const percent = percentOf(spend.vendorCostUsd, spend.ceilingUsd);
  const ceiling = spend.ceilingUsd === null ? null : formatUsd(spend.ceilingUsd);
  return (
    <Card>
      <Stack gap={4}>
        <Stack direction="row" align="center" justify="between" gap={3} wrap>
          <Heading level={2}>Costs · {monthLabel(spend.month)}</Heading>
          <Text size="sm" variant="muted">
            Our cost. The customer never sees these dollars.
          </Text>
        </Stack>
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          <Stack gap={2}>
            <Text size="sm" variant="muted">
              Vendor cost this month
            </Text>
            <Text className="text-2xl font-medium tracking-tight tabular-nums">
              {formatUsd(spend.vendorCostUsd)}
              <Text as="span" size="sm" variant="muted" className="ml-1 font-normal tracking-normal">
                {ceiling ? `of ${ceiling}` : `· ${NO_LIMIT}`}
              </Text>
            </Text>
            {ceiling ? (
              <>
                <LimitBar percent={percent} label={`${percent} percent of the monthly limit used`} />
                <Text size="sm" variant="muted">
                  New jobs stop at {ceiling}. Jobs already running finish.
                </Text>
              </>
            ) : (
              <Text size="sm" variant="muted">
                No monthly limit is set, so nothing stops new jobs.
              </Text>
            )}
          </Stack>
          <KindTable spend={spend} />
        </div>
      </Stack>
    </Card>
  );
}

function KindTable({ spend }: { spend: Spend }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Kind</TableHead>
          <TableHead className="text-right">Jobs</TableHead>
          <TableHead className="text-right">Our cost</TableHead>
          <TableHead className="text-right">Credits charged</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {spend.byKind.map((k) => (
          <TableRow key={k.kind}>
            <TableCell>{k.label}</TableCell>
            <TableCell className="text-right tabular-nums">{k.jobs}</TableCell>
            <TableCell className="text-right tabular-nums">{formatUsd(k.vendorCostUsd)}</TableCell>
            <TableCell className="text-right tabular-nums">
              <Credits credits={k.credits} />
            </TableCell>
          </TableRow>
        ))}
        <TableRow>
          <TableCell>Music mixes</TableCell>
          <TableCell className="text-right tabular-nums">{spend.music.mixes}</TableCell>
          <TableCell className="text-right">
            <Text as="span" size="sm" variant="muted">
              Epidemic credits, not dollars
            </Text>
          </TableCell>
          <TableCell className="text-right tabular-nums">
            <Credits credits={spend.music.credits} />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}

function Credits({ credits }: { credits: number | null }) {
  if (credits === null) {
    return (
      <Text as="span" size="sm" variant="muted">
        Price not set
      </Text>
    );
  }
  return <>{credits.toLocaleString('en-US')}</>;
}
