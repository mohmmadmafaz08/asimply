import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ASIMPLY_EASE } from '../../lib/motion';

interface SectionHeaderProps {
  eyebrow: string;
  headingLines: Array<{
    text: string;
    italicWord?: string;
    suffix?: string;
  }>;
  intro?: string;
  dark?: boolean;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeader({
  eyebrow,
  headingLines,
  intro,
  dark = false,
  align = 'left',
  className = '',
}: SectionHeaderProps) {
  const reduce = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 'some' });
  const visible = Boolean(reduce || isInView);

  return (
    <div
      ref={containerRef}
      className={`${align === 'center' ? 'mx-auto text-center' : ''} ${className}`}
    >
      <motion.p
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: 0.5, ease: ASIMPLY_EASE }}
        className={`font-mono text-[11px] sm:text-[12px] uppercase tracking-[0.08em] ${
          dark ? 'text-[var(--accent-on-dark)]' : 'text-muted'
        }`}
      >
        {eyebrow}
      </motion.p>

      <h2
        className={`mt-4 font-serif text-[36px] sm:text-[48px] lg:text-[64px] font-normal leading-[1.05] tracking-[-1px] text-balance ${
          dark ? 'text-paper' : 'text-ink'
        }`}
      >
        {headingLines.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              initial={reduce ? false : { y: '100%', opacity: 0 }}
              animate={visible ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
              transition={{
                duration: 0.72,
                delay: 0.05 + i * 0.08,
                ease: ASIMPLY_EASE,
              }}
              className="block will-change-transform"
            >
              {line.text}
              {line.italicWord ? (
                <>
                  {' '}
                  <em className="italic">{line.italicWord}</em>
                </>
              ) : null}
              {line.suffix ? <> {line.suffix}</> : null}
            </motion.span>
          </span>
        ))}
      </h2>

      {intro && (
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.65, delay: 0.14, ease: ASIMPLY_EASE }}
          className={`mt-5 max-w-[60ch] font-sans text-[17px] sm:text-[18px] leading-[1.6] ${
            align === 'center' ? 'mx-auto' : ''
          } ${dark ? 'text-[var(--muted-on-dark)]' : 'text-muted'}`}
        >
          {intro}
        </motion.p>
      )}
    </div>
  );
}
