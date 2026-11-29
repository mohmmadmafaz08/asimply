import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Check, Globe, Loader2, Sparkles } from 'lucide-react';
import { HERO_COPY } from '../../content/copy';
import { ASIMPLY_EASE } from '../../lib/motion';
import { Button } from '../ui/Button';
import { ApprovalGate } from './ApprovalGate';
import { normalizeEmail, WAITLIST_MESSAGES, type WaitlistResponse } from '../../lib/waitlist-contract';
import { getAttribution } from '../../lib/attribution';

const SUBMIT_TIMEOUT_MS = 20000;

function isWaitlistResponse(value: unknown): value is WaitlistResponse {
  return typeof value === 'object' && value !== null && typeof (value as { ok?: unknown }).ok === 'boolean';
}

export function Hero() {
  const [inputValue, setInputValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inFlight = useRef(false);
  const [flowImgFailed, setFlowImgFailed] = useState(false);
  const [dashImgFailed, setDashImgFailed] = useState(false);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: showcaseRef,
    offset: ['start end', 'end start'],
  });

  const frameY = useTransform(scrollYProgress, [0, 0.5, 1], [20, 0, -18]);
  const frameScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.985, 1, 1.01]);
  const gateY = useTransform(scrollYProgress, [0, 0.5, 1], [32, 0, -28]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;

    const email = normalizeEmail(inputValue);
    if (!email) {
      setSuccessMsg(null);
      setErrorMsg(WAITLIST_MESSAGES.invalidEmail);
      return;
    }

    inFlight.current = true;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, utm: getAttribution() ?? undefined }),
        signal: AbortSignal.timeout(SUBMIT_TIMEOUT_MS),
      });
      const data: unknown = await response.json().catch(() => null);

      if (!isWaitlistResponse(data) || !data.ok) {
        const known = isWaitlistResponse(data) && !data.ok && (data.code === 'INVALID_EMAIL' || data.code === 'RATE_LIMITED');
        setErrorMsg(known ? data.error : WAITLIST_MESSAGES.generic);
        return;
      }

      setSuccessMsg(data.status === 'already_joined' ? WAITLIST_MESSAGES.alreadyJoined : WAITLIST_MESSAGES.joined);
      setInputValue('');
    } catch {
      setErrorMsg(WAITLIST_MESSAGES.generic);
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  };

  const scrollToHowItWorks = () => {
    document
      .getElementById('how-it-works')
      ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section
      id="hero-domain"
      className="relative overflow-x-clip pt-24 pb-16 sm:pt-36 sm:pb-28 lg:pt-40 lg:pb-36"
    >
      {/* Subtle 8px dot-grid texture (hero only) */}
      <div
        aria-hidden="true"
        className="hero-dot-grid pointer-events-none absolute inset-0 opacity-100"
      />

      <div className="relative mx-auto max-w-page px-6 lg:px-10">
        <div className="mx-auto max-w-[840px] text-center">
          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: ASIMPLY_EASE }}
            className="font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.08em] text-muted"
          >
            {HERO_COPY.eyebrow}
          </motion.p>

          <h1 className="mt-4 font-serif text-[40px] xs:text-[48px] sm:text-[72px] lg:text-[96px] font-normal leading-[1.02] tracking-[-1px] text-ink text-balance">
            <span className="block overflow-hidden pb-[0.04em]">
              <motion.span
                initial={reduce ? false : { y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.08, ease: ASIMPLY_EASE }}
                className="block"
              >
                {HERO_COPY.h1Prefix}
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span
                initial={reduce ? false : { y: '100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.16, ease: ASIMPLY_EASE }}
                className="block"
              >
                <em className="italic text-accent">{HERO_COPY.h1Italic}</em>{' '}
                {HERO_COPY.h1Suffix}
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.28, ease: ASIMPLY_EASE }}
            className="mx-auto mt-5 max-w-[54ch] font-sans text-[16px] sm:text-[18px] leading-[1.6] text-muted px-2 sm:px-0"
          >
            {HERO_COPY.subcopy}
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: ASIMPLY_EASE }}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row px-4 sm:px-0"
          >
            <form
              onSubmit={handleSubmit}
              className="flex w-full max-w-[490px] flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-full sm:border sm:border-[var(--line-strong)] sm:bg-surface sm:p-1.5 sm:focus-within:outline-2 sm:focus-within:outline-accent sm:focus-within:outline-offset-[3px]"
            >
              <label htmlFor="hero-website-input" className="sr-only">
                {HERO_COPY.inputLabel}
              </label>
              <input
                id="hero-website-input"
                type="text"
                inputMode="email"
                autoComplete="email"
                value={inputValue}
                disabled={submitting}
                aria-invalid={errorMsg === WAITLIST_MESSAGES.invalidEmail}
                aria-describedby="hero-waitlist-feedback"
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder={HERO_COPY.inputPlaceholder}
                className="h-12 w-full rounded-[12px] border border-[var(--line-strong)] bg-surface px-4 font-sans text-[15px] text-ink placeholder:text-muted/75 focus:outline-none disabled:opacity-60 sm:h-[44px] sm:flex-1 sm:rounded-full sm:border-0 sm:bg-transparent"
              />
              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
                aria-busy={submitting}
                className="w-full sm:w-auto"
              >
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                    <span>Joining…</span>
                  </span>
                ) : (
                  HERO_COPY.primaryCta
                )}
              </Button>
            </form>

            <Button
              variant="secondary"
              onClick={scrollToHowItWorks}
              className="w-full sm:w-auto"
            >
              {HERO_COPY.secondaryCta}
            </Button>
          </motion.div>

          <div id="hero-waitlist-feedback" aria-live="polite">
            {errorMsg && (
              <p role="alert" className="mt-3 font-mono text-[12px] text-accent">
                {errorMsg}
              </p>
            )}

            {successMsg && !errorMsg && (
              <div
                role="status"
                className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-ink bg-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-ink"
              >
                <Check size={14} strokeWidth={1.75} className="text-accent shrink-0" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* Hero Visual Stage: Search-Answers-Discovery Flow + Live Workspace Overview + Floating ApprovalGate */}
        <div ref={showcaseRef} className="relative mt-10 sm:mt-16">
          <div
            aria-hidden="true"
            className="hero-product-glow pointer-events-none absolute -inset-x-10 -inset-y-12"
          />

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: ASIMPLY_EASE }}
            style={reduce ? undefined : { y: frameY, scale: frameScale }}
            className="relative grid grid-cols-1 items-stretch gap-4 sm:gap-6 lg:grid-cols-12 will-change-transform"
          >
            {/* Left Card: Uploaded Search / Answers / Discovery Flow Visual */}
            <div className="flex flex-col overflow-hidden rounded-card border border-[var(--line)] bg-surface lg:col-span-5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] bg-paper/60 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  <Sparkles size={14} strokeWidth={1.5} className="text-accent" aria-hidden="true" />
                  <span>{HERO_COPY.flowCard.label}</span>
                </div>
              </div>

              <div className="bg-paper/30 overflow-hidden border-b border-[var(--line)]">
                {flowImgFailed ? (
                  <div className="flex aspect-[16/9] items-center justify-center p-6 text-center">
                    <span className="font-sans text-[14px] text-muted">
                      Search, Answers &amp; Discovery unified in Asimply
                    </span>
                  </div>
                ) : (
                  <img
                    src="/assets/aistudio/WhatsApp_Image_2026-11-27_at_11.58.43_PM_935aca4b.jpeg"
                    alt="Diagram showing Google Search, OpenAI Answers, and Gemini Discovery flowing through Asimply into unified search visibility"
                    referrerPolicy="no-referrer"
                    onError={() => setFlowImgFailed(true)}
                    className="block w-full h-auto object-cover"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 md:p-6">
                <div>
                  <h2 className="font-heading text-[18px] sm:text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
                    {HERO_COPY.flowCard.heading}
                  </h2>
                  <p className="mt-2 font-sans text-[14px] sm:text-[14.5px] leading-[1.6] text-muted">
                    {HERO_COPY.flowCard.body}
                  </p>
                </div>

                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[var(--line)] pt-4">
                  {HERO_COPY.flowCard.points.map((point) => (
                    <li
                      key={point}
                      className="inline-flex items-center gap-1.5 font-sans text-[13px] font-medium text-ink"
                    >
                      <Check size={14} strokeWidth={1.75} className="text-accent shrink-0" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Card: Asimply Workspace Overview */}
            <div className="flex flex-col overflow-hidden rounded-card border border-[var(--line)] bg-surface lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-paper/60 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  <Globe size={14} strokeWidth={1.5} aria-hidden="true" />
                  <span>Asimply Workspace · Overview</span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  {HERO_COPY.mock.label}
                </span>
              </div>

              <div className="flex-1 bg-surface">
                {dashImgFailed ? (
                  <div className="flex aspect-[16/10] flex-col items-center justify-center bg-paper p-8 text-center">
                    <Globe size={28} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
                    <p className="mt-3 font-sans text-[15px] font-medium text-ink">
                      Asimply Overview Workspace
                    </p>
                  </div>
                ) : (
                  <img
                    src="/assets/aistudio/image_951f05fc.png"
                    alt="Asimply workspace overview showing Search Health, Answer Readiness, AI Discovery estimates, and connected search performance"
                    referrerPolicy="no-referrer"
                    onError={() => setDashImgFailed(true)}
                    className="block h-full w-full object-cover object-top"
                  />
                )}
              </div>
            </div>
          </motion.div>

          {/* Floating Approval Gate Card bottom-right with subtle scroll parallax */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7, ease: ASIMPLY_EASE }}
            style={reduce ? undefined : { y: gateY }}
            className="relative mt-4 sm:mt-6 lg:absolute lg:-bottom-12 lg:right-6 lg:mt-0 lg:w-[400px] z-10 will-change-transform"
          >
            <ApprovalGate floating />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
