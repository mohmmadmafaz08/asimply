import { motion, useReducedMotion, useScroll } from 'framer-motion';

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();

  if (reduce) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-transparent"
    >
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="h-full w-full origin-left bg-accent will-change-transform"
      />
    </div>
  );
}
