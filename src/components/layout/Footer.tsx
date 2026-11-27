import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { LogoMark } from '../ui/LogoMark';
import { FOOTER_COPY } from '../../content/copy';
import { ASIMPLY_EASE } from '../../lib/motion';

const footerColumns = [
  {
    title: 'Product',
    links: [
      { label: 'Capabilities', to: '/#capabilities' },
      { label: 'How it works', to: '/#how-it-works' },
      { label: 'FAQ', to: '/#faq' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Product overview', to: '/product' },
      { label: 'Methodology', to: '/methodology' },
      { label: 'Integrations', to: '/integrations' },
      { label: 'Join the waitlist', to: '/#hero-domain' },
      { label: 'Waitlist leads', to: '/leads' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', to: '/security' },
      { label: 'Terms of service', to: '/security' },
      { label: 'Data handling', to: '/security' },
    ],
  },
];

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const handleLink = (to: string) => {
    if (to.startsWith('/#')) {
      const hash = to.slice(2);
      if (location.pathname !== '/') {
        navigate('/');
        window.setTimeout(() => {
          document.getElementById(hash)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        }, 120);
      } else {
        document.getElementById(hash)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }
    }
  };

  return (
    <footer className="relative overflow-hidden border-t border-[var(--line)] bg-paper pt-20 sm:pt-28">
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center">
              <img
                src="/assets/aistudio/Group_9_7872350c.png"
                alt="Asimply"
                referrerPolicy="no-referrer"
                className="h-7 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-[32ch] font-sans text-[15px] leading-[1.6] text-muted">
              {FOOTER_COPY.brandLine}
            </p>
            <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              {FOOTER_COPY.copyright}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {footerColumns.map((col) => (
              <div key={col.title}>
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  {col.title}
                </p>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {link.to.startsWith('/#') ? (
                        <button
                          type="button"
                          onClick={() => handleLink(link.to)}
                          className="link-underline font-sans text-[15px] text-ink"
                        >
                          {link.label}
                        </button>
                      ) : (
                        <Link
                          to={link.to}
                          className="link-underline font-sans text-[15px] text-ink"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Oversized balanced wordmark + LogoMark matched in optical height */}
      <motion.div
        aria-hidden="true"
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.7, ease: ASIMPLY_EASE }}
        className="mt-16 sm:mt-24 flex select-none items-center justify-center gap-[2.5vw] overflow-hidden px-4 leading-[0.82]"
      >
        <LogoMark
          variant="ghost"
          ariaHidden
          className="h-[15.5vw] w-[15.5vw] shrink-0 translate-y-[6%]"
        />
        <span className="font-serif text-[21.5vw] font-normal tracking-[-0.04em] text-ink/[0.07] translate-y-[10%]">
          Asimply
        </span>
      </motion.div>
    </footer>
  );
}
