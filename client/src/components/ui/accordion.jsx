import { useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Accordion({ items, defaultOpenIndex = 0, className }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  const baseId = useId();
  const buttonRefs = useRef([]);

  const handleKeyDown = (e, idx) => {
    const count = items.length;
    if (count === 0) return;
    let targetIdx = -1;
    if (e.key === 'ArrowDown') targetIdx = (idx + 1) % count;
    else if (e.key === 'ArrowUp') targetIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') targetIdx = 0;
    else if (e.key === 'End') targetIdx = count - 1;

    if (targetIdx !== -1) {
      e.preventDefault();
      buttonRefs.current[targetIdx]?.focus();
    }
  };

  return (
    <div className={cn('divide-y rounded-xl border bg-card shadow-sm', className)}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${baseId}-panel-${idx}`;
        const triggerId = `${baseId}-trigger-${idx}`;

        return (
          <div key={item.id || item.q}>
            <h3>
              <button
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className="flex w-full items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left text-sm sm:text-base font-medium text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                    isOpen && 'rotate-180'
                  )}
                  aria-hidden="true"
                />
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="px-5 sm:px-6 pb-4 text-sm leading-relaxed text-muted-foreground"
              >
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
