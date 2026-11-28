import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  MessageSquareQuote,
  Radar,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react';
import { CAPABILITIES_COPY } from '../../content/copy';
import { SectionHeader } from '../ui/SectionHeader';
import { EstimateBadge, MeasuredBadge } from '../ui/Badge';
import { ASIMPLY_EASE } from '../../lib/motion';

function CapabilityVisual({
  src,
  alt,
  fallbackTitle,
  icon: Icon,
  footer,
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  icon: typeof ScanSearch;
  footer: React.ReactNode;
}) {
  const [errored, setErrored] = useState(false);

  return (
    <div className="overflow-hidden rounded-card border border-[var(--line)] bg-surface">
      <div className="aspect-[4/3] sm:aspect-square w-full overflow-hidden bg-surface">
        {errored ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
            <Icon size={28} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            <span className="font-sans text-[15px] font-medium text-ink">
              {fallbackTitle}
            </span>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setErrored(true)}
            className="block h-full w-full object-cover transition-transform duration-500 ease-asimply hover:scale-[1.02]"
          />
        )}
      </div>
      <div className="border-t border-[var(--line)] bg-surface p-5 sm:p-6">
        {footer}
      </div>
    </div>
  );
}

function AnimatedTitle({
  children,
  visible,
  reduce,
}: {
  children: React.ReactNode;
  visible: boolean;
  reduce: boolean | null;
}) {
  return (
    <div className="overflow-hidden pb-[0.06em]">
      <motion.h3
        initial={reduce ? false : { y: '100%', opacity: 0 }}
        animate={visible ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        transition={{ duration: 0.65, ease: ASIMPLY_EASE }}
        className="font-heading text-[26px] sm:text-[32px] font-semibold leading-[1.15] tracking-[-0.025em] text-ink will-change-transform"
      >
        {children}
      </motion.h3>
    </div>
  );
}

function FeatureRow({
  children,
}: {
  children: (visible: boolean, reduce: boolean | null) => React.ReactNode;
}) {
  const rowRef = useRef<HTMLElement>(null);
  const isInView = useInView(rowRef, { once: true, amount: 'some' });
  const reduce = useReducedMotion();
  const visible = Boolean(reduce || isInView);

  return (
    <article
      ref={rowRef}
      className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14"
    >
      {children(visible, reduce)}
    </article>
  );
}

export function Capabilities() {
  return (
    <section
      id="capabilities"
      className="border-b border-[var(--line)] bg-paper-2 py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <SectionHeader
          eyebrow={CAPABILITIES_COPY.eyebrow}
          headingLines={[
            {
              text: CAPABILITIES_COPY.h2Prefix,
              italicWord: CAPABILITIES_COPY.h2Italic,
            },
          ]}
          className="max-w-[780px]"
        />

        <div className="mt-16 space-y-20 sm:mt-20 sm:space-y-28">
          {/* 1. SEO — #1 Search Growth Illustration */}
          <FeatureRow>
            {(visible, reduce) => (
              <>
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 20 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, ease: ASIMPLY_EASE }}
                  className="lg:col-span-6 space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--line)] bg-surface text-accent">
                      <ScanSearch size={20} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                      {CAPABILITIES_COPY.seo.label}
                    </span>
                    <MeasuredBadge />
                  </div>

                  <AnimatedTitle visible={visible} reduce={reduce}>
                    {CAPABILITIES_COPY.seo.h3}
                  </AnimatedTitle>

                  <p className="font-sans text-[16px] leading-[1.6] text-muted">
                    {CAPABILITIES_COPY.seo.body}
                  </p>

                  <ul className="space-y-3 pt-2">
                    {CAPABILITIES_COPY.seo.checklist.map((row, idx) => (
                      <motion.li
                        key={row.item}
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                        transition={{ duration: 0.45, delay: 0.08 + 0.05 * idx, ease: ASIMPLY_EASE }}
                        className="flex items-center justify-between gap-4 border-b border-[var(--line)] pb-2.5 text-[14px]"
                      >
                        <span className="flex items-center gap-2.5 font-sans text-ink">
                          <Check size={16} strokeWidth={1.5} className="text-ink shrink-0" aria-hidden="true" />
                          <span>{row.item}</span>
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted shrink-0">
                          {row.status}
                        </span>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <Link
                      to="/product/seo-audit"
                      className="group inline-flex items-center gap-1.5 font-sans text-[14px] font-medium text-ink link-underline"
                    >
                      <span>Explore search audits</span>
                      <ArrowRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-[2px]"
                      />
                    </Link>
                  </div>
                </motion.div>

                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: ASIMPLY_EASE }}
                  className="lg:col-span-6"
                >
                  <CapabilityVisual
                    src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_12.13.11_AM_463736b9.jpeg"
                    alt="Illustration of search ranking growth with top placement and site health checks"
                    fallbackTitle="Website Health & Search Visibility"
                    icon={ScanSearch}
                    footer={
                      <div>
                        <p className="font-sans text-[14px] font-medium text-ink">
                          Clear website health checks & real search trends
                        </p>
                        <p className="mt-0.5 font-sans text-[13px] text-muted">
                          Spots broken pages, missing titles, and search opportunities automatically
                        </p>
                      </div>
                    }
                  />
                </motion.div>
              </>
            )}
          </FeatureRow>

          {/* 2. AEO — Shield & Verified Structure Illustration */}
          <FeatureRow>
            {(visible, reduce) => (
              <>
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: ASIMPLY_EASE }}
                  className="order-2 lg:order-1 lg:col-span-6"
                >
                  <CapabilityVisual
                    src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_12.20.36_AM_9e5c2324.jpeg"
                    alt="Illustration of verified answers, structured site facts, and search readiness"
                    fallbackTitle="Answer Readiness & Confirmed Facts"
                    icon={MessageSquareQuote}
                    footer={
                      <div className="space-y-3">
                        <span className="block font-mono text-[11px] uppercase tracking-[0.08em] text-ink">
                          {CAPABILITIES_COPY.aeo.cardTitle}
                        </span>
                        <div className="rounded-inner border border-[var(--line)] bg-paper p-4 space-y-1.5">
                          <p className="font-sans text-[13.5px] font-semibold text-ink">
                            Q: {CAPABILITIES_COPY.aeo.sampleQuestion}
                          </p>
                          <p className="font-sans text-[13.5px] leading-[1.55] text-muted">
                            A: {CAPABILITIES_COPY.aeo.sampleAnswer}
                          </p>
                        </div>
                      </div>
                    }
                  />
                </motion.div>

                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 20 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, ease: ASIMPLY_EASE }}
                  className="order-1 lg:order-2 lg:col-span-6 space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--line)] bg-surface text-accent">
                      <MessageSquareQuote size={20} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                      {CAPABILITIES_COPY.aeo.label}
                    </span>
                  </div>

                  <AnimatedTitle visible={visible} reduce={reduce}>
                    {CAPABILITIES_COPY.aeo.h3}
                  </AnimatedTitle>

                  <p className="font-sans text-[16px] leading-[1.6] text-muted">
                    {CAPABILITIES_COPY.aeo.body}
                  </p>

                  <ul className="space-y-3 pt-2">
                    {[
                      'Match real customer questions directly to your pages',
                      'Organize page details so search engines understand your business',
                      'Draft helpful answers only from facts your team confirms',
                      CAPABILITIES_COPY.aeo.checklist,
                    ].map((item, idx) => (
                      <motion.li
                        key={item}
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                        transition={{ duration: 0.45, delay: 0.08 + 0.05 * idx, ease: ASIMPLY_EASE }}
                        className="flex items-start gap-2.5 border-b border-[var(--line)] pb-2.5 font-sans text-[14px] text-ink"
                      >
                        <Check size={16} strokeWidth={1.5} className="mt-0.5 text-ink shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <Link
                      to="/product/answer-engine-optimization"
                      className="group inline-flex items-center gap-1.5 font-sans text-[14px] font-medium text-ink link-underline"
                    >
                      <span>Explore answer readiness</span>
                      <ArrowRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-[2px]"
                      />
                    </Link>
                  </div>
                </motion.div>
              </>
            )}
          </FeatureRow>

          {/* 3. GEO — AI Sparkle Content Flow Illustration */}
          <FeatureRow>
            {(visible, reduce) => (
              <>
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 20 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, ease: ASIMPLY_EASE }}
                  className="lg:col-span-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--line)] bg-surface text-accent">
                      <Radar size={20} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                      {CAPABILITIES_COPY.geo.label}
                    </span>
                    <EstimateBadge />
                  </div>

                  <AnimatedTitle visible={visible} reduce={reduce}>
                    {CAPABILITIES_COPY.geo.h3}
                  </AnimatedTitle>

                  <p className="font-sans text-[16px] leading-[1.6] text-muted">
                    {CAPABILITIES_COPY.geo.body}
                  </p>

                  <p className="font-sans text-[14px] text-ink border-t border-[var(--line)] pt-4">
                    {CAPABILITIES_COPY.geo.ruleLine}
                  </p>

                  <ul className="divide-y divide-[var(--line)] rounded-inner p-4 is-estimate">
                    {CAPABILITIES_COPY.geo.providers.map((p, idx) => (
                      <motion.li
                        key={p.name}
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                        transition={{ duration: 0.45, delay: 0.08 + 0.05 * idx, ease: ASIMPLY_EASE }}
                        className="flex items-center justify-between gap-2 py-2.5 text-[13px]"
                      >
                        <span className="font-sans font-medium text-ink">
                          {p.name}{' '}
                          <span className="font-sans text-[12px] font-normal text-muted">
                            · {p.model}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                          {p.status}
                        </span>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <Link
                      to="/product/ai-visibility"
                      className="group inline-flex items-center gap-1.5 font-sans text-[14px] font-medium text-ink link-underline"
                    >
                      <span>Explore AI discovery</span>
                      <ArrowRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-[2px]"
                      />
                    </Link>
                  </div>
                </motion.div>

                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: ASIMPLY_EASE }}
                  className="lg:col-span-6"
                >
                  <CapabilityVisual
                    src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_12.20.27_AM_96a1668e.jpeg"
                    alt="Illustration of brand signals flowing through AI assistants with human review"
                    fallbackTitle="AI Discovery & Brand Mention Checks"
                    icon={Radar}
                    footer={
                      <div>
                        <p className="font-sans text-[13.5px] font-medium text-ink">
                          {CAPABILITIES_COPY.geo.prompt}
                        </p>
                        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
                          {CAPABILITIES_COPY.geo.testMeta}
                        </p>
                      </div>
                    }
                  />
                </motion.div>
              </>
            )}
          </FeatureRow>

          {/* 4. AI Autopilot — Friendly Robot Preparing Queue + Human Approval */}
          <FeatureRow>
            {(visible, reduce) => (
              <>
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: ASIMPLY_EASE }}
                  className="order-2 lg:order-1 lg:col-span-6"
                >
                  <CapabilityVisual
                    src="/assets/aistudio/WhatsApp_Image_2026-11-28_at_12.20.11_AM_9db26dfc.jpeg"
                    alt="Illustration of an AI assistant preparing prioritized website improvements while a team member clicks approve"
                    fallbackTitle="Approval-Gated AI Autopilot"
                    icon={ShieldCheck}
                    footer={
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
                          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                            Approval queue
                          </span>
                          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                            Human review required
                          </span>
                        </div>
                        {CAPABILITIES_COPY.autopilot.queueItems.map((q) => (
                          <div key={q.action} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px]">
                            <span className="font-sans text-ink min-w-0">
                              {q.action}{' '}
                              <span className="font-mono text-[11px] text-muted">· {q.path}</span>
                            </span>
                            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink shrink-0">
                              {q.gate}
                            </span>
                          </div>
                        ))}
                      </div>
                    }
                  />
                </motion.div>

                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 20 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                  transition={{ duration: 0.6, ease: ASIMPLY_EASE }}
                  className="order-1 lg:order-2 lg:col-span-6 space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--line)] bg-surface text-accent">
                      <ShieldCheck size={20} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                      {CAPABILITIES_COPY.autopilot.label}
                    </span>
                  </div>

                  <AnimatedTitle visible={visible} reduce={reduce}>
                    {CAPABILITIES_COPY.autopilot.h3}
                  </AnimatedTitle>

                  <p className="font-sans text-[16px] leading-[1.6] text-muted">
                    {CAPABILITIES_COPY.autopilot.body}
                  </p>

                  <ul className="space-y-3 pt-2">
                    {[
                      '6 specialist assistants prepare prioritized updates',
                      'Side-by-side preview with one-click undo support',
                      'Live website check confirms every update worked',
                      'Deleting pages or content is always manual',
                    ].map((item, idx) => (
                      <motion.li
                        key={item}
                        initial={reduce ? false : { opacity: 0, y: 10 }}
                        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                        transition={{ duration: 0.45, delay: 0.08 + 0.05 * idx, ease: ASIMPLY_EASE }}
                        className="flex items-start gap-2.5 border-b border-[var(--line)] pb-2.5 font-sans text-[14px] text-ink"
                      >
                        <Check size={16} strokeWidth={1.5} className="mt-0.5 text-ink shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <Link
                      to="/product/ai-autopilot"
                      className="group inline-flex items-center gap-1.5 font-sans text-[14px] font-medium text-ink link-underline"
                    >
                      <span>Explore AI Autopilot</span>
                      <ArrowRight
                        size={15}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-[2px]"
                      />
                    </Link>
                  </div>
                </motion.div>
              </>
            )}
          </FeatureRow>
        </div>
      </div>
    </section>
  );
}
