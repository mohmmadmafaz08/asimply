import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { DATA_INTEGRITY_COPY } from '../../content/copy';
import { SectionHeader } from '../ui/SectionHeader';
import { EstimateBadge, MeasuredBadge } from '../ui/Badge';
import { ASIMPLY_EASE } from '../../lib/motion';

export function DataIntegrity() {
  const reduce = useReducedMotion();
  const measuredRef = useRef<HTMLDivElement>(null);
  const estimateRef = useRef<HTMLDivElement>(null);
  const measuredInView = useInView(measuredRef, { once: true, amount: 'some' });
  const estimateInView = useInView(estimateRef, { once: true, amount: 'some' });
  const measuredVisible = Boolean(reduce || measuredInView);
  const estimateVisible = Boolean(reduce || estimateInView);

  return (
    <section className="border-b border-[var(--line)] bg-paper py-20 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <SectionHeader
          eyebrow={DATA_INTEGRITY_COPY.eyebrow}
          headingLines={[
            {
              text: DATA_INTEGRITY_COPY.h2Prefix,
              italicWord: DATA_INTEGRITY_COPY.h2Italic,
            },
          ]}
          intro={DATA_INTEGRITY_COPY.intro}
        />

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Left Column: MEASURED */}
          <motion.div
            ref={measuredRef}
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={measuredVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6, ease: ASIMPLY_EASE }}
            className="rounded-card p-6 sm:p-8 is-measured flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <MeasuredBadge>{DATA_INTEGRITY_COPY.measured.badge}</MeasuredBadge>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  Solid = verified numbers
                </span>
              </div>
              <div className="overflow-hidden mt-5 pb-[0.06em]">
                <motion.h3
                  initial={reduce ? false : { y: '100%', opacity: 0 }}
                  animate={measuredVisible ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
                  transition={{ duration: 0.6, delay: 0.06, ease: ASIMPLY_EASE }}
                  className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink"
                >
                  {DATA_INTEGRITY_COPY.measured.heading}
                </motion.h3>
              </div>

              <ul className="mt-6 space-y-3">
                {DATA_INTEGRITY_COPY.measured.items.map((item, idx) => (
                  <motion.li
                    key={item}
                    initial={reduce ? false : { opacity: 0, x: -8 }}
                    animate={measuredVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
                    transition={{ duration: 0.45, delay: 0.1 + idx * 0.05, ease: ASIMPLY_EASE }}
                    className="flex items-start gap-3 font-sans text-[15px] text-ink"
                  >
                    <Check
                      size={18}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-ink"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-inner border border-ink bg-paper p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--line)]">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  {DATA_INTEGRITY_COPY.measured.chartLabel}
                </span>
              </div>
              <div className="mt-4 space-y-4">
                {DATA_INTEGRITY_COPY.measured.bars.map((bar, idx) => (
                  <div key={bar.label}>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-sans text-ink">{bar.label}</span>
                      <span className="font-mono text-muted uppercase">{bar.unit}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full rounded-full bg-ink/10 overflow-hidden">
                      <motion.div
                        initial={reduce ? false : { scaleX: 0 }}
                        animate={measuredVisible ? { scaleX: 1 } : { scaleX: 0 }}
                        transition={{ duration: 0.7, delay: 0.15 + idx * 0.08, ease: ASIMPLY_EASE }}
                        className="h-full origin-left rounded-full bg-ink will-change-transform"
                        style={{ width: `${bar.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column: ESTIMATE */}
          <motion.div
            ref={estimateRef}
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={estimateVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6, delay: 0.08, ease: ASIMPLY_EASE }}
            className="relative rounded-card p-6 sm:p-8 is-estimate flex flex-col justify-between"
          >
            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <EstimateBadge>{DATA_INTEGRITY_COPY.estimate.badge}</EstimateBadge>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  Hatched = test estimate
                </span>
              </div>
              <div className="overflow-hidden mt-5 pb-[0.06em]">
                <motion.h3
                  initial={reduce ? false : { y: '100%', opacity: 0 }}
                  animate={estimateVisible ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
                  transition={{ duration: 0.6, delay: 0.12, ease: ASIMPLY_EASE }}
                  className="font-heading text-[24px] sm:text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink"
                >
                  {DATA_INTEGRITY_COPY.estimate.heading}
                </motion.h3>
              </div>

              <ul className="mt-6 space-y-3">
                {DATA_INTEGRITY_COPY.estimate.items.map((item, idx) => (
                  <motion.li
                    key={item}
                    initial={reduce ? false : { opacity: 0, x: -8 }}
                    animate={estimateVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
                    transition={{ duration: 0.45, delay: 0.14 + idx * 0.05, ease: ASIMPLY_EASE }}
                    className="flex items-start gap-3 font-sans text-[15px] text-ink"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full border border-ink"
                    />
                    <span>{item}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 mt-8 rounded-inner border border-dashed border-[var(--line-strong)] bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line)]">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  {DATA_INTEGRITY_COPY.estimate.chartLabel}
                </span>
              </div>
              <p className="mt-3 font-sans text-[12.5px] text-muted">
                {DATA_INTEGRITY_COPY.estimate.promptNote}
              </p>
              <div className="mt-4 space-y-4">
                {DATA_INTEGRITY_COPY.estimate.bars.map((bar, idx) => (
                  <div key={bar.label}>
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-sans text-ink">{bar.label}</span>
                      <span className="font-mono text-[11px] text-muted uppercase">
                        {bar.runs} · low–high range
                      </span>
                    </div>
                    <div className="relative mt-2 h-3 w-full rounded-full bg-paper">
                      <motion.div
                        initial={reduce ? false : { scaleX: 0 }}
                        animate={estimateVisible ? { scaleX: 1 } : { scaleX: 0 }}
                        transition={{ duration: 0.7, delay: 0.18 + idx * 0.08, ease: ASIMPLY_EASE }}
                        className="h-full origin-left rounded-full is-estimate-bar will-change-transform"
                        style={{ width: `${bar.avg}%` }}
                      />
                      <motion.div
                        aria-hidden="true"
                        initial={reduce ? false : { opacity: 0 }}
                        animate={estimateVisible ? { opacity: 1 } : { opacity: 0 }}
                        transition={{ duration: 0.45, delay: 0.35 + idx * 0.08, ease: ASIMPLY_EASE }}
                        className="absolute top-1/2 -translate-y-1/2 flex items-center"
                        style={{
                          left: `${bar.min}%`,
                          width: `${bar.max - bar.min}%`,
                        }}
                      >
                        <span className="h-3 w-[1.5px] bg-accent shrink-0" />
                        <span className="h-[1.5px] w-full bg-accent" />
                        <span className="h-3 w-[1.5px] bg-accent shrink-0" />
                      </motion.div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
