import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { LogoMark } from '../ui/LogoMark';
import { FOOTER_COPY } from '../../content/copy';
import { ASIMPLY_EASE } from '../../lib/motion';

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const socialLinks = [
  {
    label: 'Asimply on LinkedIn',
    href: 'https://www.linkedin.com/company/asimplysearch/',
    icon: LinkedInIcon,
  },
  {
    label: 'Asimply on Instagram',
    href: 'https://www.instagram.com/asimply.in/',
    icon: InstagramIcon,
  },
  {
    label: 'Asimply on X',
    href: 'https://x.com/asimply276635',
    icon: XIcon,
  },
];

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

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {socialLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-surface text-muted transition-colors duration-200 hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-[3px]"
                  >
                    <Icon />
                  </a>
                );
              })}

              <a
                href="mailto:hello@asimply.in"
                aria-label="Email Asimply at hello@asimply.in"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--line)] bg-surface px-3.5 font-sans text-[13px] font-medium text-muted transition-colors duration-200 hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-[3px]"
              >
                <Mail size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>hello@asimply.in</span>
              </a>
            </div>

            <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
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
