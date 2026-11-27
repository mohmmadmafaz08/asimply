import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { HERO_COPY } from '../../content/copy';
import { ASIMPLY_EASE } from '../../lib/motion';

type GateStatus = 'pending' | 'approved' | 'verified';

interface ApprovalGateProps {
  floating?: boolean;
  className?: string;
}

export function ApprovalGate({ floating = false, className = '' }: ApprovalGateProps) {
  const [status, setStatus] = useState<GateStatus>('pending');
  const [rejectedNotice, setRejectedNotice] = useState(false);
  const timerRef = useRef<number | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleApprove = () => {
    if (status !== 'pending') return;
    setRejectedNotice(false);
    setStatus('approved');
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(
      () => {
        setStatus('verified');
      },
      reduce ? 150 : 900
    );
  };

  const handleRejectOrReset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (status === 'pending') {
      setRejectedNotice(true);
      timerRef.current = window.setTimeout(() => setRejectedNotice(false), 1800);
    } else {
      setRejectedNotice(false);
      setStatus('pending');
    }
  };

  return (
    <motion.div
      layout={!reduce}
      transition={{ duration: 0.35, ease: ASIMPLY_EASE }}
      className={`plus-demo-cursor rounded-card border border-[var(--line-strong)] bg-surface p-5 sm:p-6 ${className}`}
      style={
        floating
          ? { boxShadow: '0 24px 48px -24px rgba(46, 31, 39, 0.18)' }
          : undefined
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {HERO_COPY.approvalCard.path}
          </p>
          <h4 className="mt-1 font-sans text-[15px] font-semibold leading-[1.3] text-ink">
            {HERO_COPY.approvalCard.title}
          </h4>
        </div>

        <motion.div
          layout={!reduce}
          transition={{ duration: reduce ? 0.12 : 0.4, ease: ASIMPLY_EASE }}
          className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.08em] whitespace-nowrap shrink-0 transition-colors duration-300 ${
            status === 'pending'
              ? 'border border-[var(--line-strong)] bg-transparent text-ink'
              : 'border border-ink bg-ink text-paper'
          }`}
        >
          {status === 'pending' && (
            <ShieldCheck size={14} strokeWidth={1.5} className="text-accent" aria-hidden="true" />
          )}
          {status === 'approved' && (
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-on-dark)]" aria-hidden="true" />
          )}
          {status === 'verified' && (
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <motion.path
                d="M3.2 8.4L6.4 11.6L12.8 4.8"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: reduce ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduce ? 0 : 0.5, ease: ASIMPLY_EASE }}
              />
            </svg>
          )}
          <span>
            {status === 'pending'
              ? HERO_COPY.approvalCard.badgePending
              : status === 'approved'
              ? HERO_COPY.approvalCard.badgeApproved
              : HERO_COPY.approvalCard.badgeVerified}
          </span>
        </motion.div>
      </div>

      {/* Plain-English Before / After Preview (zero code tags) */}
      <div className="mt-4 space-y-2 rounded-inner border border-[var(--line)] bg-paper p-3.5 font-sans text-[13px] leading-[1.5]">
        <div className="flex items-start gap-2.5 text-muted">
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted/80 w-12 shrink-0">
            Before
          </span>
          <span className="line-through">{HERO_COPY.approvalCard.oldTitle}</span>
        </div>
        <div className="flex items-start gap-2.5 text-ink font-medium">
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-accent w-12 shrink-0">
            After
          </span>
          <span className="underline decoration-accent decoration-[1.5px] underline-offset-4">
            {HERO_COPY.approvalCard.newTitle}
          </span>
        </div>
      </div>

      <p className="mt-3 font-sans text-[13px] leading-[1.45] text-muted">
        {rejectedNotice
          ? 'Change rejected and kept off your live site.'
          : HERO_COPY.approvalCard.helper}
      </p>

      <AnimatePresence mode="wait" initial={false}>
        {status === 'pending' ? (
          <motion.div
            key="actions"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: reduce ? 0.1 : 0.25, ease: ASIMPLY_EASE }}
            className="mt-4 flex items-center justify-end gap-2.5"
          >
            <button
              type="button"
              onClick={handleRejectOrReset}
              className="h-9 rounded-full border border-[var(--line-strong)] bg-transparent px-4 font-sans text-[13px] font-medium text-ink transition-colors hover:bg-ink/[0.04] whitespace-nowrap"
            >
              {HERO_COPY.approvalCard.rejectBtn}
            </button>
            <button
              type="button"
              onClick={handleApprove}
              className="h-9 rounded-full bg-accent px-4 font-sans text-[13px] font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap"
            >
              {HERO_COPY.approvalCard.approveBtn}
            </button>
          </motion.div>
        ) : status === 'verified' ? (
          <motion.div
            key="reset"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.25, ease: ASIMPLY_EASE }}
            className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              Activity log recorded
            </span>
            <button
              type="button"
              onClick={handleRejectOrReset}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink hover:text-accent transition-colors"
            >
              <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Reject / Reset</span>
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
