import { TriangleAlert } from 'lucide-react';
import { Progress } from '@wizeworks/silicaui-react';
import { Badge, Stack, Text } from '@wizeworks/ui';
import { NEAR_LIMIT_PERCENT, NO_LIMIT } from '@/lib/rocketease-format';

// How much of the monthly limit an organization has used: a bar, the percent
// as text, and a labelled warning at 80% or more. No limit, no bar.
export function LimitBar({ percent, label }: { percent: number | null; label: string }) {
  if (percent === null) {
    return (
      <Text size="sm" variant="muted">
        {NO_LIMIT}
      </Text>
    );
  }
  const near = percent >= NEAR_LIMIT_PERCENT;
  return (
    <Stack direction="row" align="center" gap={3} className="flex-wrap">
      <Progress
        value={Math.min(percent, 100)}
        color={near ? 'warning' : 'neutral'}
        aria-label={label}
        className="w-32"
      />
      <Text size="sm" className="tabular-nums">
        {percent}%
      </Text>
      {near ? (
        <Badge color="warning" variant="soft" size="sm">
          <TriangleAlert className="size-3.5" aria-hidden="true" />
          Near the limit
        </Badge>
      ) : null}
    </Stack>
  );
}
