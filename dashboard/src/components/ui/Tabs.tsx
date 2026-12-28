import { type KeyboardEvent, type ReactNode, useId, useRef } from 'react';
import { cn } from '@/utils/cn';

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  activeTabId: string;
  onChange: (tabId: string) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Accessible tab strip with full keyboard support (Left/Right arrows, Home, End).
 */
export function Tabs({ items, activeTabId, onChange, ariaLabel, className }: TabsProps) {
  const baseId = useId();
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabledIndices = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index !== -1);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (enabledIndices.length === 0) return;

    const currentPos = enabledIndices.indexOf(currentIndex);
    let nextIndex: number | undefined;

    if (event.key === 'ArrowRight') {
      nextIndex = enabledIndices[(currentPos + 1) % enabledIndices.length];
    } else if (event.key === 'ArrowLeft') {
      nextIndex = enabledIndices[(currentPos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (event.key === 'Home') {
      nextIndex = enabledIndices[0];
    } else if (event.key === 'End') {
      nextIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      const targetItem = items[nextIndex];
      if (targetItem) {
        onChange(targetItem.id);
        buttonRefs.current[nextIndex]?.focus();
      }
    }
  };

  const activeItem = items.find((item) => item.id === activeTabId) ?? items[0];

  return (
    <div className={cn('space-y-4', className)}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex gap-1 overflow-x-auto border-b border-border pb-px"
      >
        {items.map((item, index) => {
          const isSelected = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              ref={(node) => {
                buttonRefs.current[index] = node;
              }}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => onChange(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                isSelected
                  ? 'border-primary text-primary'
                  : 'border-transparent text-fg-muted hover:border-border hover:text-fg',
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {activeItem ? (
        <div
          id={`${baseId}-panel-${activeItem.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className="focus:outline-none"
        >
          {activeItem.content}
        </div>
      ) : null}
    </div>
  );
}
