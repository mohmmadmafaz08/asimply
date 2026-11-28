import { motion, useReducedMotion } from 'framer-motion';
import { ASIMPLY_EASE } from '../../lib/motion';

interface TabItem {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: ReadonlyArray<TabItem>;
  activeId: string;
  onChange: (id: string) => void;
  layoutId: string;
  className?: string;
}

export function Tabs({ tabs, activeId, onChange, layoutId, className = '' }: TabsProps) {
  const reduce = useReducedMotion();

  return (
    <div
      role="tablist"
      className={`inline-flex max-w-full flex-wrap sm:flex-nowrap items-center gap-1 rounded-[20px] sm:rounded-full border border-[var(--line)] bg-paper p-1 ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`relative rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-colors duration-200 ${
              active ? 'text-paper' : 'text-muted hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={reduce ? { duration: 0 } : { duration: 0.25, ease: ASIMPLY_EASE }}
                className="absolute inset-0 rounded-full bg-ink"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
