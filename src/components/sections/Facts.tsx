import { useEffect, useRef } from 'react';
import { FACTS_COPY } from '../../content/copy';
import { SectionHeader } from '../ui/SectionHeader';
import { gsap, prefersReducedMotion } from '../../lib/motion';

export function Facts() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const counters = sectionRef.current?.querySelectorAll<HTMLElement>('[data-fact-counter]');
      if (!counters) return;

      counters.forEach((el) => {
        const target = Number(el.dataset.target || '0');
        el.innerText = '0';
        gsap.to(el, {
          innerText: target,
          duration: 1.2,
          snap: { innerText: 1 },
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="border-b border-[var(--line)] bg-paper-2 py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <SectionHeader
          eyebrow={FACTS_COPY.eyebrow}
          headingLines={[
            {
              text: FACTS_COPY.h2Prefix,
              italicWord: FACTS_COPY.h2Italic,
            },
          ]}
        />

        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-[var(--line)] pt-12 sm:grid-cols-3 sm:gap-8">
          {FACTS_COPY.facts.map((fact, idx) => (
            <div key={fact.label} className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span
                  data-fact-counter
                  data-target={fact.value}
                  className={`font-serif text-[72px] sm:text-[96px] lg:text-[120px] font-normal leading-none tracking-[-0.03em] tabular-nums ${
                    idx === 0 ? 'text-accent' : 'text-ink'
                  }`}
                >
                  {fact.value}
                </span>
              </div>
              <p className="max-w-[24ch] font-sans text-[16px] leading-[1.5] text-muted">
                {fact.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
