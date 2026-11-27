import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { FINAL_CTA_COPY, GLOBAL_COPY } from '../../content/copy';
import { Button } from '../ui/Button';
import { ASIMPLY_EASE } from '../../lib/motion';

export function FinalCta() {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 'some' });
  const visible = Boolean(reduce || isInView);

  const scrollToDomain = () => {
    const heroInput = document.getElementById('hero-website-input');
    document.getElementById('hero-domain')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    if (heroInput) {
      window.setTimeout(() => heroInput.focus(), 450);
    }
  };

  return (
    <section className="bg-paper py-24 sm:py-32 lg:py-40">
      <div ref={containerRef} className="mx-auto max-w-page px-6 text-center lg:px-10">
        <h2 className="mx-auto max-w-[16ch] font-serif text-[42px] sm:text-[64px] lg:text-[76px] font-normal leading-[1.03] tracking-[-1px] text-ink text-balance overflow-hidden pb-[0.06em]">
          <motion.span
            initial={reduce ? false : { y: '100%', opacity: 0 }}
            animate={visible ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
            transition={{ duration: 0.72, ease: ASIMPLY_EASE }}
            className="block will-change-transform"
          >
            {FINAL_CTA_COPY.h2Prefix}{' '}
            <em className="italic">{FINAL_CTA_COPY.h2Italic}</em>
          </motion.span>
        </h2>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.6, delay: 0.12, ease: ASIMPLY_EASE }}
          className="mt-10 flex justify-center"
        >
          <Button variant="primary" onClick={scrollToDomain}>
            Join the waitlist
          </Button>
        </motion.div>

        <p className="mt-16 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
          {GLOBAL_COPY.lastUpdated}
        </p>
      </div>
    </section>
  );
}
