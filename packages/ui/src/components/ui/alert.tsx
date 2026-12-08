import { cn } from '../../lib/utils';

function Alert({
  tone = 'info',
  children,
  action,
  className,
}: {
  tone?: 'info' | 'success' | 'warning' | 'danger';
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  const toneClass =
    tone === 'danger'
      ? 'bg-danger-soft text-danger'
      : tone === 'warning'
        ? 'bg-warning-soft text-warning'
        : tone === 'success'
          ? 'bg-success-soft text-success'
          : 'bg-fill';
  return (
    <div
      className={cn(
        'flex items-start gap-2 rounded-bubble px-3 py-2 text-sm',
        toneClass,
        className
      )}
      role="status"
    >
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  );
}

export { Alert };
