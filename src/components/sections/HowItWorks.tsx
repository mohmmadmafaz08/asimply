import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { BadgeCheck, Check, Copy, Globe, ListChecks, RefreshCw, ScanSearch } from 'lucide-react';
import { HOW_IT_WORKS_COPY } from '../../content/copy';
import { SectionHeader } from '../ui/SectionHeader';
import { CornerBrackets } from '../ui/CornerBrackets';
import { Tabs } from '../ui/Tabs';
import { EstimateBadge, MeasuredBadge } from '../ui/Badge';
import { ApprovalGate } from './ApprovalGate';
import { ASIMPLY_EASE } from '../../lib/motion';

type VerifyTab = (typeof HOW_IT_WORKS_COPY.stage01Panel.tabs)[number];

function StagePanelContent({
  stageIndex,
  verifyTab,
  setVerifyTab,
  copied,
  onCopy,
}: {
  stageIndex: number;
  verifyTab: VerifyTab;
  setVerifyTab: (id: VerifyTab) => void;
  copied: boolean;
  onCopy: () => void;
}) {
  const verificationTabs = HOW_IT_WORKS_COPY.stage01Panel.tabs.map((label) => ({
    id: label,
    label,
  }));

  const currentDetail = HOW_IT_WORKS_COPY.stage01Panel.details[verifyTab];

  if (stageIndex === 0) {
    return (
      <div className="plus-demo-cursor">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              {HOW_IT_WORKS_COPY.stage01Panel.title}
            </p>
            <h4 className="mt-1 font-heading text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink">
              {HOW_IT_WORKS_COPY.stage01Panel.heading}
            </h4>
          </div>
        </div>

        <div className="mt-5">
          <Tabs
            tabs={verificationTabs}
            activeId={verifyTab}
            onChange={(id) => setVerifyTab(id as VerifyTab)}
            layoutId="verify-method-tabs"
          />
        </div>

        <div className="mt-5 rounded-inner border border-[var(--line)] bg-paper p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              {currentDetail.label}
            </span>
            {verifyTab !== 'Direct connect' && (
              <button
                type="button"
                onClick={onCopy}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-ink hover:text-accent transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={13} strokeWidth={1.5} className="text-accent" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} strokeWidth={1.5} aria-hidden="true" />
                    <span>Copy code</span>
                  </>
                )}
              </button>
            )}
          </div>
          <p className="mt-2 font-sans text-[14px] leading-[1.55] text-muted">
            {currentDetail.summary}
          </p>
          <p className="mt-2.5 inline-block max-w-full break-all rounded-[8px] border border-[var(--line)] bg-surface px-3 py-1.5 font-mono text-[12px] text-ink">
            {currentDetail.value}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-inner border border-[var(--line)] px-4 py-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {HOW_IT_WORKS_COPY.stage01Panel.statusLabel}
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink">
            <span className="h-1.5 w-1.5 rounded-full border border-ink" aria-hidden="true" />
            <span>{HOW_IT_WORKS_COPY.stage01Panel.statusValue}</span>
          </span>
        </div>
      </div>
    );
  }

  if (stageIndex === 1) {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-2">
            <ScanSearch size={18} strokeWidth={1.5} className="text-accent" aria-hidden="true" />
            <h4 className="font-heading text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink">
              Website health & AI checks
            </h4>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-inner p-4 is-measured">
            <MeasuredBadge />
            <p className="mt-3 font-sans text-[14px] font-medium text-ink">
              Search Health & Site Check
            </p>
            <p className="mt-1 font-sans text-[13px] text-muted">
              Checks live pages, broken links, and missing titles
            </p>
            <p className="mt-3 font-mono text-[12px] text-ink">Not measured yet</p>
          </div>
          <div className="rounded-inner p-4 is-estimate">
            <EstimateBadge />
            <p className="mt-3 font-sans text-[14px] font-medium text-ink">
              AI Answer Checks
            </p>
            <p className="mt-1 font-sans text-[13px] text-muted">
              ChatGPT · Gemini · Perplexity (3 test runs)
            </p>
            <p className="mt-3 font-mono text-[12px] text-ink">Not measured yet</p>
          </div>
        </div>
      </div>
    );
  }

  if (stageIndex === 2) {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-2">
            <ListChecks size={18} strokeWidth={1.5} className="text-accent" aria-hidden="true" />
            <h4 className="font-heading text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink">
              Prioritized action plan
            </h4>
          </div>
        </div>
        <ul className="mt-5 divide-y divide-[var(--line)]">
          {[
            { rank: 'P1', title: 'Fix duplicate page link on Plans page', surface: 'Search' },
            { rank: 'P2', title: 'Add confirmed customer FAQ on Product page', surface: 'Answers' },
            { rank: 'P3', title: 'Improve brand mentions across 3-run AI check', surface: 'Discovery' },
          ].map((task) => (
            <li key={task.rank} className="flex items-center justify-between gap-3 py-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                  {task.rank}
                </span>
                <span className="font-sans text-[14px] text-ink truncate">{task.title}</span>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted shrink-0">
                {task.surface}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (stageIndex === 3) {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            Interactive approval preview
          </span>
        </div>
        <ApprovalGate />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4">
        <div className="flex items-center gap-2">
          <RefreshCw size={18} strokeWidth={1.5} className="text-accent" aria-hidden="true" />
          <h4 className="font-heading text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-ink">
            Live confirmation & tracking
          </h4>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between rounded-inner p-4 is-measured">
          <div className="flex items-center gap-3">
            <BadgeCheck size={18} strokeWidth={1.5} className="text-ink" aria-hidden="true" />
            <div>
              <p className="font-sans text-[14px] font-medium text-ink">
                Live page check confirmed
              </p>
              <p className="font-sans text-[12.5px] text-muted">
                Plans page headline updated cleanly and visible online
              </p>
            </div>
          </div>
          <MeasuredBadge />
        </div>
        <div className="flex items-center justify-between rounded-inner border border-[var(--line)] bg-paper p-4">
          <div className="flex items-center gap-3">
            <Globe size={18} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            <div>
              <p className="font-sans text-[14px] font-medium text-ink">
                Google Search & Analytics tracking
              </p>
              <p className="font-sans text-[12.5px] text-muted">
                Tracks clicks, views, and organic visits after your update
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            Ready
          </span>
        </div>
      </div>
    </div>
  );
}

function DesktopStageStep({
  stage,
  idx,
  isActive,
  onSelect,
  onEnterView,
}: {
  stage: (typeof HOW_IT_WORKS_COPY.stages)[number];
  idx: number;
  isActive: boolean;
  onSelect: () => void;
  onEnterView: (index: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const inCenterBand = useInView(ref, { margin: '-38% 0px -38% 0px' });

  useEffect(() => {
    if (inCenterBand) {
      onEnterView(idx);
    }
  }, [inCenterBand, idx, onEnterView]);

  return (
    <li ref={ref} className="py-5 first:pt-2 last:pb-2">
      <button
        type="button"
        onClick={onSelect}
        className={`w-full rounded-inner border p-5 text-left transition-all duration-300 ${
          isActive
            ? 'border-ink/20 bg-surface'
            : 'border-transparent bg-transparent hover:border-[var(--line)] hover:bg-surface/60'
        }`}
      >
        <div className="flex items-baseline gap-3">
          <span
            className={`font-mono text-[12px] tracking-[0.08em] transition-colors duration-300 ${
              isActive ? 'text-accent' : 'text-muted'
            }`}
          >
            {stage.num}
          </span>
          <h3
            className={`font-heading text-[20px] font-semibold tracking-[-0.02em] transition-colors duration-300 ${
              isActive ? 'text-ink' : 'text-muted'
            }`}
          >
            {stage.title}
          </h3>
        </div>
        <p
          className={`mt-2 pl-7 font-sans text-[14.5px] leading-[1.6] transition-colors duration-300 ${
            isActive ? 'text-muted' : 'text-muted/70'
          }`}
        >
          {stage.body}
        </p>
      </button>
    </li>
  );
}

export function HowItWorks() {
  const [activeStage, setActiveStage] = useState(0);
  const [verifyTab, setVerifyTab] = useState<VerifyTab>('Domain check');
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();

  const handleCopy = () => {
    const value = HOW_IT_WORKS_COPY.stage01Panel.details[verifyTab].value;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="how-it-works"
      className="border-b border-[var(--line)] bg-paper py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <SectionHeader
          eyebrow={HOW_IT_WORKS_COPY.eyebrow}
          headingLines={[
            {
              text: HOW_IT_WORKS_COPY.h2Prefix,
              italicWord: HOW_IT_WORKS_COPY.h2Italic,
              suffix: HOW_IT_WORKS_COPY.h2Suffix,
            },
          ]}
          className="max-w-[760px]"
        />

        {/* Desktop sticky + scroll-synced layout */}
        <div className="mt-14 hidden lg:block">
          <div className="grid grid-cols-12 items-start gap-12 pt-4">
            <div className="relative col-span-5 pl-6">
              <div
                aria-hidden="true"
                className="absolute left-0 top-4 bottom-4 w-[2px] bg-[var(--line)]"
              >
                <motion.div
                  animate={{ scaleY: (activeStage + 1) / HOW_IT_WORKS_COPY.stages.length }}
                  transition={{ duration: reduce ? 0.1 : 0.45, ease: ASIMPLY_EASE }}
                  className="h-full w-full bg-accent origin-top will-change-transform"
                />
              </div>

              <ol className="space-y-2">
                {HOW_IT_WORKS_COPY.stages.map((stage, idx) => (
                  <DesktopStageStep
                    key={stage.num}
                    stage={stage}
                    idx={idx}
                    isActive={activeStage === idx}
                    onSelect={() => setActiveStage(idx)}
                    onEnterView={setActiveStage}
                  />
                ))}
              </ol>
            </div>

            <div className="col-span-7 sticky top-28">
              <div className="relative min-h-[390px] rounded-card border border-[var(--line)] bg-surface p-8">
                <CornerBrackets animateOnScroll={false} />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeStage}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: reduce ? 0.12 : 0.25, ease: ASIMPLY_EASE }}
                  >
                    <StagePanelContent
                      stageIndex={activeStage}
                      verifyTab={verifyTab}
                      setVerifyTab={setVerifyTab}
                      copied={copied}
                      onCopy={handleCopy}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile / tablet stacked cards */}
        <div className="mt-12 space-y-6 lg:hidden">
          {HOW_IT_WORKS_COPY.stages.map((stage, idx) => (
            <div
              key={stage.num}
              className="relative rounded-card border border-[var(--line)] bg-surface p-6"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[12px] tracking-[0.08em] text-accent">
                  {stage.num}
                </span>
                <h3 className="font-heading text-[19px] font-semibold tracking-[-0.02em] text-ink">
                  {stage.title}
                </h3>
              </div>
              <p className="mt-2 font-sans text-[15px] leading-[1.6] text-muted">
                {stage.body}
              </p>
              {idx === 0 && (
                <div className="mt-6 border-t border-[var(--line)] pt-5">
                  <StagePanelContent
                    stageIndex={0}
                    verifyTab={verifyTab}
                    setVerifyTab={setVerifyTab}
                    copied={copied}
                    onCopy={handleCopy}
                  />
                </div>
              )}
              {idx === 3 && (
                <div className="mt-6 border-t border-[var(--line)] pt-5">
                  <ApprovalGate />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
