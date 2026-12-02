import { Check, Minus } from 'lucide-react';
import { Badge } from '@wizeworks/ui';

// A beta's state as icon + label, never colour alone.
export function BetaChip({ on }: { on: boolean }) {
  return on ? (
    <Badge color="success" variant="soft">
      <Check className="size-3.5" aria-hidden="true" />
      On
    </Badge>
  ) : (
    <Badge color="neutral" variant="soft">
      <Minus className="size-3.5" aria-hidden="true" />
      Off
    </Badge>
  );
}
