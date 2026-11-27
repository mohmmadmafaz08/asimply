import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ASIMPLY_EASE } from '../../lib/motion';

interface PreloaderProps {
  onComplete: () => void;
}

const SESSION_KEY = 'asimply_intro_seen';

export function Preloader({ onComplete }: PreloaderProps) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<'enter' | 'exit' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done';
    if (sessionStorage.getItem(SESSION_KEY) === '1') return 'done';
    return 'enter';
  });

  useEffect(() => {
    if (reduce || phase === 'done') {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(SESSION_KEY, '1');
      }
      onComplete();
      return;
    }

    const t1 = window.setTimeout(() => {
      setPhase('exit');
      onComplete();
    }, 650);
    const t2 = window.setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, '1');
      setPhase('done');
    }, 1000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === 'done') return null;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'exit' ? 0 : 1 }}
      transition={{ duration: 0.35, ease: ASIMPLY_EASE }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-paper pointer-events-none"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: ASIMPLY_EASE }}
        className="flex items-center justify-center"
      >
        <img
          src="/assets/aistudio/Group_5__1__760dc40f.png"
          alt=""
          referrerPolicy="no-referrer"
          className="h-20 w-20 object-contain"
        />
      </motion.div>
    </motion.div>
  );
}
