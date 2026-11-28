import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { History, ScrollText, ShieldCheck } from 'lucide-react';
import { GOVERNANCE_COPY } from '../../content/copy';
import { SectionHeader } from '../ui/SectionHeader';
import { ASIMPLY_EASE } from '../../lib/motion';

const iconLookup = {
  ShieldCheck,
  History,
  ScrollText,
};

export function Governance() {
  const reduce = useReducedMotion();
  const pillarsRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const pillarsInView = useInView(pillarsRef, { once: true, amount: 'some' });
  const timelineInView = useInView(timelineRef, { once: true, amount: 'some' });
  const pillarsVisible = Boolean(reduce || pillarsInView);
  const timelineVisible = Boolean(reduce || timelineInView);

  return (
    <section className="bg-ink py-20 text-paper sm:py-28 lg:py-36">
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <SectionHeader
          eyebrow={GOVERNANCE_COPY.eyebrow}
          headingLines={[
            {
              text: GOVERNANCE_COPY.h2Prefix,
              italicWord: GOVERNANCE_COPY.h2Italic,
            },
          ]}
          dark
          className="max-w-[720px]"
        />

        <div
          ref={pillarsRef}
          className="mt-14 grid grid-cols-1 gap-8 border-t border-[var(--line-on-dark)] pt-12 md:grid-cols-3 lg:gap-12"
        >
          {GOVERNANCE_COPY.pillars.map((pillar, idx) => {
            const Icon = iconLookup[pillar.icon];
            return (
              <motion.div
                key={pillar.num}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={pillarsVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: ASIMPLY_EASE }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[12px] tracking-[0.08em] text-[var(--accent-on-dark)]">
                    {pillar.num}
                  </span>
                  <Icon
                    size={20}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-[var(--accent-on-dark)]"
                  />
                </div>
                <h3 className="font-heading text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-paper">
                  {pillar.title}
                </h3>
                <p className="font-sans text-[16px] leading-[1.6] text-[var(--muted-on-dark)]">
                  {pillar.body}
                </p>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          ref={timelineRef}
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={timelineVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, ease: ASIMPLY_EASE }}
          className="mt-16 rounded-card border border-[var(--line-on-dark)] bg-paper/[0.03] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[var(--line-on-dark)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-on-dark)]">
              Activity log sequence
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--muted-on-dark)]">
              {GOVERNANCE_COPY.timelineLabel}
            </span>
          </div>

          <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {GOVERNANCE_COPY.timeline.map((item, idx) => (
              <motion.li
                key={item.step}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={timelineVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{ duration: 0.45, delay: 0.08 + idx * 0.06, ease: ASIMPLY_EASE }}
                className="relative flex flex-col justify-between rounded-inner border border-[var(--line-on-dark)] bg-ink p-4"
              >
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-on-dark)]">
                    0{idx + 1}
                  </span>
                  <p className="mt-2 font-sans text-[14px] font-medium text-paper">
                    {item.step}
                  </p>
                </div>
                <p className="mt-2 font-sans text-[12.5px] leading-[1.5] text-[var(--muted-on-dark)]">
                  {item.detail}
                </p>
              </motion.li>
            ))}
          </ol>

          <p className="mt-6 border-t border-[var(--line-on-dark)] pt-5 font-sans text-[13px] text-[var(--muted-on-dark)]">
            {GOVERNANCE_COPY.footnote}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
