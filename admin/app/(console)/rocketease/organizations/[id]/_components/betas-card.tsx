'use client';

// One row per RocketEase beta. With rocketease:beta each row has a Turn on /
// Turn off button, confirmed first because it changes what a customer can do;
// the note and end date below apply when turning one ON. Without it the card is
// read-only. The server action revalidates the page, so the rows repaint from
// RocketEase's answer rather than from a guess here.

import * as React from 'react';
import { Button, Card, Heading, Stack, Text, cn, toast, useConfirm } from '@wizeworks/ui';
import { Field, FieldControl, FieldLabel } from '@wizeworks/silicaui-react';
import type { RocketEaseBeta } from '@wizeworks/operator';
import { formatDay } from '@/lib/rocketease-format';
import { BetaChip } from '../../../_components/beta-chip';
import { setBetaAction } from '../actions';
import { betaMeta } from './beta-meta';

export function BetasCard({
  organizationId,
  organizationName,
  betas,
  canEdit,
}: {
  organizationId: string;
  organizationName: string;
  betas: RocketEaseBeta[];
  canEdit: boolean;
}) {
  const confirm = useConfirm();
  const [note, setNote] = React.useState('');
  const [endsOn, setEndsOn] = React.useState('');
  const [busy, setBusy] = React.useState<string | null>(null);

  async function onToggle(beta: RocketEaseBeta): Promise<void> {
    const enabled = !beta.on;
    const ends = enabled && endsOn ? ` until ${formatDay(endsOn)}` : '';
    const ok = await confirm({
      title: `${enabled ? 'Turn on' : 'Turn off'} ${beta.label} for ${organizationName}?`,
      description: enabled
        ? `${organizationName} gets ${beta.label}${ends}. The change goes into their audit log with your email.`
        : `${organizationName} loses ${beta.label} now. Anything already made stays. The change goes into their audit log with your email.`,
      confirmLabel: enabled ? 'Turn on' : 'Turn off',
      color: enabled ? 'primary' : 'warning',
    });
    if (!ok) return;
    setBusy(beta.feature);
    const res = await setBetaAction(organizationId, {
      feature: beta.feature,
      enabled,
      note: enabled ? note : undefined,
      expiresAt: enabled ? endsOn || null : null,
    });
    setBusy(null);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`${beta.label} ${enabled ? 'turned on' : 'turned off'}`);
    if (enabled) {
      setNote('');
      setEndsOn('');
    }
  }

  return (
    <Card>
      <Stack gap={4}>
        <Stack direction="row" align="center" justify="between" gap={3} wrap>
          <Heading level={2}>Betas</Heading>
          <Text size="sm" variant="muted">
            Every change goes into this customer&apos;s own audit log.
          </Text>
        </Stack>
        <div>
          {betas.map((beta, i) => (
            <BetaRow
              key={beta.feature}
              beta={beta}
              isLast={i === betas.length - 1}
              action={
                canEdit ? (
                  <Button
                    variant={beta.on ? 'outline' : 'solid'}
                    color={beta.on ? 'neutral' : 'primary'}
                    loading={busy === beta.feature}
                    disabled={busy !== null}
                    onClick={() => void onToggle(beta)}
                  >
                    {beta.on ? 'Turn off' : 'Turn on'}
                  </Button>
                ) : null
              }
            />
          ))}
        </div>
        {canEdit ? (
          <TurnOnFields note={note} setNote={setNote} endsOn={endsOn} setEndsOn={setEndsOn} />
        ) : null}
      </Stack>
    </Card>
  );
}

function BetaRow({
  beta,
  isLast,
  action,
}: {
  beta: RocketEaseBeta;
  isLast: boolean;
  action: React.ReactNode;
}) {
  return (
    <div className={cn('flex items-start gap-4 py-3', !isLast && 'border-base-300 border-b')}>
      <Stack gap={1} className="min-w-0 flex-1">
        <Stack direction="row" align="center" gap={2} className="flex-wrap">
          <Text weight="medium">{beta.label}</Text>
          <BetaChip on={beta.on} />
        </Stack>
        <Text size="sm">{beta.description}</Text>
        <Text size="sm" variant="muted">
          {betaMeta(beta)}
        </Text>
      </Stack>
      {action}
    </div>
  );
}

function TurnOnFields({
  note,
  setNote,
  endsOn,
  setEndsOn,
}: {
  note: string;
  setNote: (v: string) => void;
  endsOn: string;
  setEndsOn: (v: string) => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <Stack gap={2} className="bg-base-200 rounded-box p-4">
      <Text size="sm" weight="medium">
        When you turn one on
      </Text>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel>Note (why)</FieldLabel>
          <FieldControl
            name="beta-note"
            value={note}
            maxLength={200}
            placeholder="e.g. Pilot for their spring campaign"
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>Ends (optional)</FieldLabel>
          <FieldControl
            name="beta-ends"
            type="date"
            min={today}
            value={endsOn}
            onChange={(e) => setEndsOn(e.target.value)}
          />
        </Field>
      </div>
    </Stack>
  );
}
