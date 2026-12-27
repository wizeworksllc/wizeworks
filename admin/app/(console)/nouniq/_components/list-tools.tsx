import Link from 'next/link';
import { Input } from '@wizeworks/silicaui-react';
import { Button, Stack } from '@wizeworks/ui';
// The server entry: this is a server component, and the main entry's copy is client-only.
import { buttonClasses } from '@wizeworks/silicaui-react/server';
import { nounIqListHref } from '@/lib/nouniq-format';

/** The search box and the filter chips above a list. Each one keeps the other. */
export function ListTools({
  base,
  q,
  show,
  placeholder,
  filters,
}: {
  base: string;
  q: string;
  show: string;
  placeholder: string;
  filters: { key: string; label: string }[];
}) {
  return (
    <Stack direction="row" align="center" gap={4} className="flex-wrap">
      <form method="get" className="flex gap-2">
        <Input
          name="q"
          defaultValue={q}
          placeholder={placeholder}
          aria-label={placeholder}
          className="max-w-sm"
        />
        {show ? <input type="hidden" name="show" value={show} /> : null}
        <Button type="submit" variant="soft">
          Search
        </Button>
      </form>
      <nav aria-label="Filter" className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const current = f.key === show;
          return (
            <Link
              key={f.key || 'all'}
              href={nounIqListHref(base, q, f.key)}
              aria-current={current ? 'true' : undefined}
              className={buttonClasses({
                color: current ? 'primary' : 'neutral',
                variant: current ? 'solid' : 'outline',
              })}
            >
              {f.label}
            </Link>
          );
        })}
      </nav>
    </Stack>
  );
}
