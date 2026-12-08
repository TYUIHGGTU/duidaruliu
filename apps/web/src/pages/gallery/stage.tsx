import type { ReactNode } from 'react';

import { Badge, cn } from '@ddrl/ui';

import { GROUPS, sectionOf, type GroupId, type SectionId } from './catalog';

export function PillarHeader({ id }: { id: GroupId }) {
  const group = GROUPS.find((entry) => entry.id === id);
  if (!group) return null;
  return (
    <header className="border-b border-line pb-4 pt-2">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-title font-semibold">{group.label}</h2>
        <Badge>{group.items.length} 项</Badge>
      </div>
      <p className="mt-1 text-label leading-relaxed text-muted-foreground">{group.summary}</p>
    </header>
  );
}

export function Section({ id, children }: { id: SectionId; children: ReactNode }) {
  const item = sectionOf(id);
  return (
    <section id={id} className="scroll-mt-44 space-y-3">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`#${id}`}
            className="text-title font-semibold outline-none transition-colors duration-150 hover:text-brand focus-visible:text-brand"
          >
            {item?.label}
          </a>
          {item?.source ? <Badge variant="outline">{item.source}</Badge> : null}
        </div>
        <p className="mt-1 text-label leading-relaxed text-muted-foreground">{item?.note}</p>
      </div>
      {children}
    </section>
  );
}

export function Specimen({
  label,
  note,
  plain = false,
  children,
}: {
  label?: string;
  note?: string;
  /** 玻璃或自带卡片外框的模块直接放在画布上，不再垫一层底板。 */
  plain?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={
        plain ? 'space-y-3' : 'space-y-3 rounded-card border border-line bg-background/70 p-4'
      }
    >
      {label || note ? (
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          {label ? <p className="text-xs font-medium text-muted-foreground">{label}</p> : null}
          {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function RuleList({ items }: { items: readonly [string, string][] }) {
  return (
    <div className="divide-y divide-line">
      {items.map(([name, value]) => (
        <div key={name} className="flex items-baseline justify-between gap-4 py-1.5">
          <span className="min-w-0 text-label">{name}</span>
          <span className="shrink-0 text-right text-xs text-muted-foreground">{value}</span>
        </div>
      ))}
    </div>
  );
}

export function Control({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-label text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

export function NavButton({
  active,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { active: boolean }) {
  return (
    <button
      type="button"
      className={cn(
        'rounded-control px-2 py-1.5 text-left text-label transition-colors duration-150',
        active
          ? 'bg-fill-hover font-medium text-foreground'
          : 'text-muted-foreground hover:bg-fill',
        className
      )}
      {...props}
    />
  );
}
