'use client';

// Stop or allow the email invites of one workspace, and give it its own daily
// limit. Both are confirmed first because they change what a customer can do.
// The server action revalidates the page, so it repaints from NounIQ's answer.

import * as React from 'react';
import { Button, Card, Heading, Stack, Text, toast, useConfirm } from '@wizeworks/ui';
import { Field, FieldControl, FieldDescription, FieldLabel } from '@wizeworks/silicaui-react';
import type { NounIqWorkspace } from '@wizeworks/operator';
import { countOf, parseLimit } from '@/lib/nouniq-format';
import { setInvitesAction } from '../../../actions';

export function InvitesCard({
  id,
  title,
  invites,
}: {
  id: string;
  title: string;
  invites: NounIqWorkspace['invites'];
}) {
  const confirm = useConfirm();
  const [note, setNote] = React.useState('');
  const [limit, setLimit] = React.useState(invites.ownLimit?.toString() ?? '');
  const [busy, setBusy] = React.useState<'stop' | 'limit' | null>(null);
  const stopped = invites.stoppedAt !== null;
  const nextLimit = parseLimit(limit);

  async function save(
    kind: 'stop' | 'limit',
    input: { stopped: boolean; limit: number | null },
    done: (canceled: number) => string
  ): Promise<void> {
    setBusy(kind);
    const res = await setInvitesAction(id, { ...input, note });
    setBusy(null);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setNote('');
    toast.success(done(res.canceled));
  }

  async function onStop(): Promise<void> {
    const ok = await confirm({
      title: stopped ? `Allow invites for ${title}?` : `Stop invites for ${title}?`,
      description: stopped
        ? 'The workspace can send invites by email again. Canceled invites stay canceled.'
        : `The workspace cannot send invites by email. This also cancels ${countOf(invites.open, 'open invite')}. A canceled invite does not come back.`,
      confirmLabel: stopped ? 'Allow invites' : 'Stop invites',
      color: stopped ? 'primary' : 'danger',
    });
    if (!ok) return;
    await save('stop', { stopped: !stopped, limit: invites.ownLimit }, (canceled) =>
      stopped ? 'Invites allowed' : `Invites stopped. ${countOf(canceled, 'invite')} canceled.`
    );
  }

  async function onLimit(): Promise<void> {
    if (nextLimit === undefined) return;
    const ok = await confirm({
      title: `Change the limit for ${title}?`,
      description:
        nextLimit === null
          ? 'The normal limit applies again: 25 a day in the first 7 days, then 250.'
          : `The workspace can send ${countOf(nextLimit, 'invite')} in 24 hours.`,
      confirmLabel: 'Change limit',
      color: 'primary',
    });
    if (!ok) return;
    await save('limit', { stopped, limit: nextLimit }, () => 'Limit changed');
  }

  return (
    <Card>
      <Stack gap={4}>
        <Stack direction="row" align="center" justify="between" gap={3} wrap>
          <Heading level={2}>Invites</Heading>
          <Button
            variant={stopped ? 'solid' : 'outline'}
            color={stopped ? 'primary' : 'danger'}
            loading={busy === 'stop'}
            disabled={busy !== null}
            onClick={() => void onStop()}
          >
            {stopped ? 'Allow invites' : 'Stop invites'}
          </Button>
        </Stack>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel>Invites a day</FieldLabel>
            <FieldControl
              name="invite-limit"
              inputMode="numeric"
              value={limit}
              placeholder="Normal limit"
              onChange={(e) => setLimit(e.target.value)}
            />
            <FieldDescription>
              From 1 to 5000. Leave it empty for the normal limit.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Note (why)</FieldLabel>
            <FieldControl
              name="invite-note"
              value={note}
              maxLength={300}
              onChange={(e) => setNote(e.target.value)}
            />
            <FieldDescription>It goes into the log with your email.</FieldDescription>
          </Field>
        </div>
        <Stack direction="row" align="center" gap={3} wrap>
          <Button
            variant="soft"
            loading={busy === 'limit'}
            disabled={busy !== null || nextLimit === undefined || nextLimit === invites.ownLimit}
            onClick={() => void onLimit()}
          >
            Change limit
          </Button>
          {nextLimit === undefined ? (
            <Text size="sm">Write a whole number from 1 to 5000.</Text>
          ) : null}
        </Stack>
      </Stack>
    </Card>
  );
}
