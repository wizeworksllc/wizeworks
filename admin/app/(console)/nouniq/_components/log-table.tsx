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
import type { NounIqLogEntry } from '@wizeworks/operator';
import { formatDateTime } from '@/lib/format';
import { actionLabel, targetHref } from '@/lib/nouniq-format';

/** What operators did, newest first. A detail page leaves out the target. */
export function LogTable({ items, target }: { items: NounIqLogEntry[]; target: boolean }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>When</TableHead>
          <TableHead>Operator</TableHead>
          {target ? <TableHead>Where</TableHead> : null}
          <TableHead>What</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((entry) => (
          <TableRow key={entry.id}>
            <TableCell>
              <Text size="sm" variant="muted" className="whitespace-nowrap">
                {formatDateTime(entry.at)}
              </Text>
            </TableCell>
            <TableCell>{entry.operator}</TableCell>
            {target ? (
              <TableCell>
                <Link href={targetHref(entry)} className="text-base-content hover:underline">
                  {entry.title ?? 'Deleted'}
                </Link>
              </TableCell>
            ) : null}
            <TableCell>
              <Stack gap={0}>
                <Text size="sm">{actionLabel(entry)}</Text>
                {entry.note ? (
                  <Text size="sm" variant="muted">
                    {entry.note}
                  </Text>
                ) : null}
              </Stack>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
