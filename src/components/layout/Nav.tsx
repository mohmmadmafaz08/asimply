import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { MegaMenu } from './MegaMenu';
import { NAV_COPY } from '../../content/copy';
import { ASIMPLY_EASE } from '../../lib/motion';

const navLinks = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Methodology', href: '/methodology' },
  { label: 'FAQ', href: '/#faq' },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 80);
          ticking = false;
        });
        ticking = true;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (!href.includes('#')) {
      navigate(href);
      return;
    }
    const [, hash] = href.split('#');
    const scrollToTarget = () => {
      if (!hash) return;
      document.getElementById(hash)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      if (hash === 'hero-domain') {
        window.setTimeout(() => {
          document.getElementById('hero-website-input')?.focus();
        }, 350);
      }
    };
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(scrollToTarget, 120);
      return;
    }
    scrollToTarget();
  };

  return (
    <>
      <motion.header
        initial={reduce ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: ASIMPLY_EASE }}
        className={`fixed left-0 right-0 top-0 z-40 transition-all duration-300 ease-asimply ${
          scrolled ? 'px-0 pt-0' : 'px-4 pt-4 sm:px-6 sm:pt-5'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between transition-all duration-300 ease-asimply ${
            scrolled
              ? 'h-[64px] w-full border-b border-[var(--line)] bg-paper/95 px-6 lg:px-10'
              : 'h-[56px] max-w-[960px] rounded-full border border-[var(--line)] bg-surface px-4 sm:px-5'
          }`}
        >
          <div className="flex w-full max-w-page mx-auto items-center justify-between gap-4 sm:gap-8">
            <Link
              to="/"
              className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4 rounded-sm"
            >
              <img
                src="/assets/aistudio/Group_9_7872350c.png"
                alt="Asimply"
                referrerPolicy="no-referrer"
                className="h-6 sm:h-7 w-auto object-contain"
              />
            </Link>

            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
              <div ref={megaRef} className="relative">
                <button
                  type="button"
                  aria-expanded={megaOpen}
                  onClick={() => setMegaOpen((o) => !o)}
                  className="inline-flex items-center gap-1 font-sans text-[14px] font-medium text-ink transition-colors hover:text-accent whitespace-nowrap shrink-0"
                >
                  <span>Product</span>
                  <ChevronDown
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence>
                  {megaOpen && <MegaMenu onClose={() => setMegaOpen(false)} />}
                </AnimatePresence>
              </div>

              {navLinks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className="link-underline font-sans text-[14px] font-medium text-ink whitespace-nowrap shrink-0"
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-5 shrink-0">
              <Link
                to="/product"
                className="link-underline font-sans text-[14px] font-medium text-ink whitespace-nowrap shrink-0"
              >
                {NAV_COPY.login}
              </Link>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleNavClick('/#hero-domain')}
              >
                {NAV_COPY.startFree}
              </Button>
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((o) => !o)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink md:hidden"
            >
              {mobileOpen ? (
                <X size={20} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.25, ease: ASIMPLY_EASE }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-paper px-6 pb-8 pt-6 md:hidden overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center whitespace-nowrap"
                >
                  <img
                    src="/assets/aistudio/Group_9_7872350c.png"
                    alt="Asimply"
                    referrerPolicy="no-referrer"
                    className="h-6 w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] text-ink"
                >
                  <X size={20} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-8 space-y-6">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                    Product
                  </p>
                  <div className="mt-3 space-y-2">
                    {NAV_COPY.productMenu.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded-inner border border-[var(--line)] bg-surface px-4 py-3"
                      >
                        <span className="block font-sans text-[16px] font-medium text-ink">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block font-sans text-[13px] text-muted">
                          {item.description}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 border-t border-[var(--line)] pt-5">
                  {navLinks.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleNavClick(item.href)}
                      className="block w-full py-2 text-left font-serif text-[28px] text-ink"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-[var(--line)] pt-6">
              <Button
                variant="primary"
                className="w-full"
                onClick={() => handleNavClick('/#hero-domain')}
              >
                {NAV_COPY.startFree}
              </Button>
              <Button variant="secondary" to="/product" className="w-full">
                {NAV_COPY.login}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
