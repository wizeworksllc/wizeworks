import { Card, Text } from '@wizeworks/ui';

/** The plain state a page shows when RocketEase cannot answer. */
export function ErrorCard({ message }: { message: string }) {
  return (
    <Card>
      <Text variant="muted">{message}</Text>
    </Card>
  );
}
