'use client';

// Lock or unlock one NounIQ account, confirmed first. The server action
// revalidates the page, so it repaints from NounIQ's answer.

import * as React from 'react';
import { Button, Card, Heading, Stack, Text, toast, useConfirm } from '@wizeworks/ui';
import { Field, FieldControl, FieldDescription, FieldLabel } from '@wizeworks/silicaui-react';
import { setLockAction } from '../../../actions';

export function LockCard({ id, email, locked }: { id: string; email: string; locked: boolean }) {
  const confirm = useConfirm();
  const [note, setNote] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  async function onLock(): Promise<void> {
    const ok = await confirm({
      title: `${locked ? 'Unlock' : 'Lock'} ${email}?`,
      description: locked
        ? 'This person can sign in again with the same password.'
        : 'This ends every open sign-in, and this person cannot sign in again. Their workspaces stay. To stop invites, open the workspace.',
      confirmLabel: locked ? 'Unlock' : 'Lock',
      color: locked ? 'primary' : 'danger',
    });
    if (!ok) return;
    setBusy(true);
    const res = await setLockAction(id, { locked: !locked, note });
    setBusy(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setNote('');
    toast.success(locked ? 'Account unlocked' : 'Account locked');
  }

  return (
    <Card>
      <Stack gap={4}>
        <Stack direction="row" align="center" justify="between" gap={3} wrap>
          <Stack gap={1}>
            <Heading level={2}>Sign-in</Heading>
            <Text size="sm">
              {locked ? 'This account cannot sign in.' : 'This account can sign in.'}
            </Text>
          </Stack>
          <Button
            variant={locked ? 'solid' : 'outline'}
            color={locked ? 'primary' : 'danger'}
            loading={busy}
            disabled={busy}
            onClick={() => void onLock()}
          >
            {locked ? 'Unlock' : 'Lock'}
          </Button>
        </Stack>
        <Field>
          <FieldLabel>Note (why)</FieldLabel>
          <FieldControl
            name="lock-note"
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
          />
          <FieldDescription>It goes into the log with your email.</FieldDescription>
        </Field>
      </Stack>
    </Card>
  );
}
