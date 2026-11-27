import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { FAQ_ITEMS } from '../../content/copy';
import { SectionHeader } from '../ui/SectionHeader';
import { Accordion } from '../ui/Accordion';
import { ASIMPLY_EASE } from '../../lib/motion';

export function Faq() {
  const accordionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(accordionRef, { once: true, amount: 'some' });
  const reduce = useReducedMotion();
  const visible = Boolean(reduce || isInView);

  return (
    <section
      id="faq"
      className="border-b border-[var(--line)] bg-paper-2 py-20 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionHeader
              eyebrow="FAQ"
              headingLines={[{ text: 'Common', italicWord: 'questions' }]}
            />
          </div>

          <motion.div
            ref={accordionRef}
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.6, ease: ASIMPLY_EASE }}
            className="lg:col-span-8"
          >
            <Accordion items={FAQ_ITEMS} defaultOpenIndex={0} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
