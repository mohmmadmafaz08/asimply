import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { GLOBAL_COPY, PRICING_COPY } from '../../content/copy';
import { SectionHeader } from '../ui/SectionHeader';
import { Button } from '../ui/Button';
import { gsap, prefersReducedMotion } from '../../lib/motion';

export function Pricing() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const cards = sectionRef.current?.querySelectorAll('[data-pricing-card]');
      if (!cards || cards.length === 0) return;

      gsap.from(cards, {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: cards[0],
          start: 'top 85%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handlePlanClick = (planName: string) => {
    setSelectedPlan(planName);
    const heroInput = document.getElementById('hero-website-input');
    if (heroInput) {
      document.getElementById('hero-domain')?.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => heroInput.focus(), 450);
    }
  };

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="border-b border-[var(--line)] bg-paper py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeader
            eyebrow={PRICING_COPY.eyebrow}
            headingLines={[
              {
                text: PRICING_COPY.h2Prefix,
                italicWord: PRICING_COPY.h2Italic,
              },
            ]}
            className="max-w-[740px]"
          />
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            Monthly · INR · {PRICING_COPY.note}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PRICING_COPY.plans.map((plan) => (
            <article
              key={plan.name}
              data-pricing-card
              className={`flex flex-col justify-between rounded-card bg-surface p-6 transition-[transform,border-color] duration-[250ms] ease-asimply hover:-translate-y-[2px] ${
                plan.highlighted
                  ? 'border border-accent'
                  : 'border border-[var(--line)] hover:border-[var(--line-strong)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-sans text-[18px] font-semibold text-ink">
                    {plan.name}
                  </h3>
                  {plan.highlighted && (
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                      Recommended
                    </span>
                  )}
                </div>

                <p className="mt-4 font-serif text-[40px] leading-none tracking-[-0.02em] text-ink tabular-nums">
                  {plan.price}
                </p>
                <p className="mt-3 font-sans text-[14px] leading-[1.5] text-muted">
                  {plan.audience}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 border-y border-[var(--line)] py-4 font-mono text-[11px] uppercase tracking-[0.06em]">
                  <dt className="text-muted">Websites</dt>
                  <dd className="text-right text-ink tabular-nums">{plan.specs.websites}</dd>
                  <dt className="text-muted">Pages / crawl</dt>
                  <dd className="text-right text-ink tabular-nums">{plan.specs.pages}</dd>
                  <dt className="text-muted">AI checks / mo</dt>
                  <dd className="text-right text-ink tabular-nums">{plan.specs.aiChecks}</dd>
                  <dt className="text-muted">Tasks / mo</dt>
                  <dd className="text-right text-ink tabular-nums">{plan.specs.tasks}</dd>
                  <dt className="text-muted">Members</dt>
                  <dd className="text-right text-ink tabular-nums">{plan.specs.members}</dd>
                </dl>

                <ul className="mt-6 space-y-2.5">
                  {plan.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 font-sans text-[14px] leading-[1.45] text-ink"
                    >
                      <Check
                        size={16}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-ink"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-2">
                <Button
                  variant={plan.highlighted ? 'primary' : 'secondary'}
                  className="w-full"
                  showArrow={plan.highlighted}
                  onClick={() => handlePlanClick(plan.name)}
                >
                  {plan.cta}
                </Button>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {GLOBAL_COPY.pricingNote}
          </p>
          {selectedPlan && (
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
              {selectedPlan} plan selected — enter your domain above to begin
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
