import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ScanSearch, MessageSquareQuote, Radar, Bot } from 'lucide-react';
import { NAV_COPY } from '../../content/copy';
import { ASIMPLY_EASE } from '../../lib/motion';

const iconMap = {
  ScanSearch,
  MessageSquareQuote,
  Radar,
  Bot,
};

interface MegaMenuProps {
  onClose: () => void;
}

export function MegaMenu({ onClose }: MegaMenuProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      transition={{ duration: reduce ? 0.12 : 0.25, ease: ASIMPLY_EASE }}
      className="absolute left-1/2 top-full z-40 mt-3 w-[min(640px,calc(100vw-32px))] -translate-x-1/2 rounded-card border border-[var(--line)] bg-surface p-3"
      style={{ boxShadow: '0 24px 48px -24px rgba(46,31,39,0.18)' }}
    >
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {NAV_COPY.productMenu.map((item) => {
          const Icon = iconMap[item.icon];
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              className="group flex items-start gap-3.5 rounded-inner p-3.5 transition-colors duration-200 hover:bg-paper"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--line)] bg-paper text-ink transition-colors duration-200 group-hover:border-[var(--line-strong)] group-hover:text-accent">
                <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-sans text-[15px] font-medium text-ink">
                  {item.title}
                </span>
                <span className="mt-0.5 block font-sans text-[13px] leading-[1.45] text-muted">
                  {item.description}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-[var(--line)] px-3.5 pt-2.5">
        <Link
          to="/product"
          onClick={onClose}
          className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink link-underline"
        >
          View product overview
        </Link>
        <Link
          to="/methodology"
          onClick={onClose}
          className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted hover:text-ink transition-colors"
        >
          Measured vs estimated
        </Link>
      </div>
    </motion.div>
  );
}
