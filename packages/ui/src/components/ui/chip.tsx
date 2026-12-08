import { useCallback, useRef, type Ref } from 'react';
import { X } from 'lucide-react';

import { usePress } from '../../lib/press';
import { cn } from '../../lib/utils';

/**
 * 药丸统一件。四态共用一套几何：
 * - 默认：快捷入口、建议标签。
 * - 选中（selected）：单选结果，如当前模型。
 * - 开关（aria-pressed）：可点开点关的行内布尔开关。
 * - 可移除（onRemove）：输入框或筛选栏里的标签，支持点击与退格键移除。
 */
function Chip({
  selected,
  icon,
  size = 'md',
  className,
  children,
  onRemove,
  onClick,
  onKeyDown,
  ref: outerRef,
  ...props
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  children: React.ReactNode;
  /** 单选选中态。 */
  selected?: boolean;
  /** 移除回调；传入后尾部渲染关闭图标，未单设 onClick 时整颗药丸点击即移除。 */
  onRemove?: () => void;
  icon?: React.ReactNode;
  size?: 'sm' | 'md';
  ref?: Ref<HTMLButtonElement>;
}) {
  const own = useRef<HTMLElement | null>(null);
  usePress(own, true);
  const setRef = useCallback(
    (node: HTMLButtonElement | null) => {
      own.current = node;
      if (typeof outerRef === 'function') outerRef(node);
      else if (outerRef) outerRef.current = node;
    },
    [outerRef]
  );

  const removableMode = onRemove !== undefined;

  return (
    <button
      ref={setRef}
      type="button"
      className={cn(
        'inline-flex items-center gap-1 rounded-full outline-none select-none transition-colors duration-150',
        'focus-visible:ring-2 focus-visible:ring-brand/40 disabled:pointer-events-none disabled:opacity-40',
        size === 'sm' ? 'h-6 text-xs' : 'h-7 text-label',
        removableMode
          ? 'bg-fill-hover pr-1.5 pl-2.5 hover:bg-fill-pressed'
          : selected
            ? 'bg-brand px-3 text-white'
            : 'bg-fill px-3 hover:bg-fill-hover active:bg-fill-pressed',
        props['aria-pressed'] === true && !selected ? 'bg-brand text-white hover:bg-brand' : '',
        className
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !onClick && onRemove) {
          onRemove();
        }
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (
          !event.defaultPrevented &&
          removableMode &&
          (event.key === 'Backspace' || event.key === 'Delete')
        ) {
          event.preventDefault();
          onRemove();
        }
      }}
      {...props}
    >
      {icon}
      <span className="min-w-0 truncate">{children}</span>
      {removableMode ? (
        <span
          aria-hidden
          onClick={(event) => {
            if (!onClick) return;
            event.stopPropagation();
            onRemove();
          }}
          className="flex size-4 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:text-foreground [&_svg]:size-3"
        >
          <X />
        </span>
      ) : null}
    </button>
  );
}

export { Chip };
