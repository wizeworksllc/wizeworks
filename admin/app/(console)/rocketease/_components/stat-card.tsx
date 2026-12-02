import { Card, Stack, Text } from '@wizeworks/ui';

/** One figure with a label above and a line of context below. */
export function StatCard({
  label,
  value,
  of,
  detail,
}: {
  label: string;
  value: string;
  /** A muted "of …" after the value. */
  of?: string;
  detail: string;
}) {
  return (
    <Card>
      <Stack gap={1}>
        <Text size="sm" variant="muted">
          {label}
        </Text>
        <Text className="text-2xl font-medium tracking-tight tabular-nums">
          {value}
          {of ? (
            <Text as="span" size="sm" variant="muted" className="ml-1 font-normal tracking-normal">
              {of}
            </Text>
          ) : null}
        </Text>
        <Text size="sm" variant="muted">
          {detail}
        </Text>
      </Stack>
    </Card>
  );
}
