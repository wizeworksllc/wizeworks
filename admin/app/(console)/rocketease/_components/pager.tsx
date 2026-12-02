import Link from 'next/link';
import { Stack, Text } from '@wizeworks/ui';

// Offset pager; renders only when the result is larger than one page.
export function Pager({
  total,
  limit,
  offset,
  hrefFor,
}: {
  total: number;
  limit: number;
  offset: number;
  hrefFor: (offset: number) => string;
}) {
  if (total <= limit) return null;
  const linkClass = 'text-sm font-medium text-module hover:underline';
  const step = (target: number, label: string, enabled: boolean) =>
    enabled ? (
      <Link href={hrefFor(target)} className={linkClass}>
        {label}
      </Link>
    ) : (
      <Text size="sm" variant="muted">
        {label}
      </Text>
    );
  return (
    <Stack direction="row" align="center" justify="between">
      <Text size="sm" variant="muted">
        Showing {offset + 1}–{Math.min(offset + limit, total)} of {total}
      </Text>
      <Stack direction="row" align="center" gap={4}>
        {step(Math.max(0, offset - limit), '← Previous', offset > 0)}
        {step(offset + limit, 'Next →', offset + limit < total)}
      </Stack>
    </Stack>
  );
}
