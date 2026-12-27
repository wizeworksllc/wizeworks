import { Ban, Check, Lock } from 'lucide-react';
import { Badge } from '@wizeworks/ui';

// States as icon + label, never colour alone.
export function AccountChip({ lockedAt }: { lockedAt: string | null }) {
  return lockedAt ? (
    <Badge color="danger" variant="soft">
      <Lock className="size-3.5" aria-hidden="true" />
      Locked
    </Badge>
  ) : (
    <Badge color="success" variant="soft">
      <Check className="size-3.5" aria-hidden="true" />
      Active
    </Badge>
  );
}

export function InvitesChip({ stoppedAt }: { stoppedAt: string | null }) {
  return stoppedAt ? (
    <Badge color="danger" variant="soft">
      <Ban className="size-3.5" aria-hidden="true" />
      Stopped
    </Badge>
  ) : (
    <Badge color="success" variant="soft">
      <Check className="size-3.5" aria-hidden="true" />
      Allowed
    </Badge>
  );
}
