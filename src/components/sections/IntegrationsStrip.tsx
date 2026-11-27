import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  Bot,
  FileCode2,
  Globe,
  Plug,
  Search,
  Sparkles,
} from 'lucide-react';
import { INTEGRATIONS_COPY } from '../../content/copy';
import { ASIMPLY_EASE } from '../../lib/motion';

const iconLookup: Record<string, typeof Search> = {
  'Google Search Console': Search,
  'Google Analytics 4': BarChart3,
  'Bing Webmaster Tools': Globe,
  WordPress: FileCode2,
  OpenAI: Bot,
  Gemini: Sparkles,
  Perplexity: Plug,
};

export function IntegrationsStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 'some' });
  const reduce = useReducedMotion();
  const visible = Boolean(reduce || isInView);

  return (
    <section
      aria-label="Integrations"
      className="border-y border-[var(--line)] bg-paper py-12 sm:py-16"
    >
      <div ref={ref} className="mx-auto max-w-page px-6 lg:px-10">
        <div className="flex flex-col items-center text-center">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.5, ease: ASIMPLY_EASE }}
            className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted"
          >
            {INTEGRATIONS_COPY.label}
          </motion.p>

          <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-5 sm:gap-x-11">
            {INTEGRATIONS_COPY.items.map((item, idx) => {
              const Icon = iconLookup[item.name] || Plug;
              return (
                <motion.li
                  key={item.name}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                  transition={{ duration: 0.45, delay: 0.04 * idx, ease: ASIMPLY_EASE }}
                  className="inline-flex items-center gap-2 text-ink/80 transition-colors hover:text-ink"
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" className="text-muted" />
                  <span className="font-sans text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap">
                    {item.name}
                  </span>
                </motion.li>
              );
            })}
          </ul>

          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={visible ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: ASIMPLY_EASE }}
            className="mt-6 font-sans text-[13px] text-muted"
          >
            {INTEGRATIONS_COPY.caption}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
