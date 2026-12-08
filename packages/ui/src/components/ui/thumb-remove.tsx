import { X } from 'lucide-react';

import { cn } from '../../lib/utils';

/** 缩略图右上角的暗幕移除角标。待发图片和网页附图共用同一套尺寸。 */
export function ThumbRemoveButton({
  label,
  onClick,
  className,
}: {
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cn(
        'absolute top-0.5 right-0.5 flex size-5 items-center justify-center rounded-full bg-scrim-strong text-white outline-none transition-colors duration-150 hover:bg-scrim-stronger focus-visible:ring-2 focus-visible:ring-brand/40',
        className
      )}
      aria-label={label}
      onClick={onClick}
    >
      <X className="size-3" />
    </button>
  );
}
