import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ASIMPLY_EASE } from '../../lib/motion';

interface CornerBracketsProps {
  size?: number;
  className?: string;
  strokeColor?: string;
  animateOnScroll?: boolean;
  offsetClass?: string;
}

export function CornerBrackets({
  size = 12,
  className = '',
  strokeColor = 'rgba(46, 31, 39, 0.4)',
  animateOnScroll = true,
  offsetClass = '-inset-[1px]',
}: CornerBracketsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 'some' });
  const reduce = useReducedMotion();
  const visible = Boolean(!animateOnScroll || reduce || isInView);

  const corners = [
    { pos: 'top-0 left-0', d: `M 0 ${size} L 0 0 L ${size} 0` },
    { pos: 'top-0 right-0', d: `M 0 0 L ${size} 0 L ${size} ${size}` },
    { pos: 'bottom-0 left-0', d: `M 0 0 L 0 ${size} L ${size} ${size}` },
    { pos: 'bottom-0 right-0', d: `M ${size} 0 L ${size} ${size} L 0 ${size}` },
  ];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute ${offsetClass} ${className}`}
    >
      {corners.map((c, idx) => (
        <svg
          key={idx}
          width={size + 2}
          height={size + 2}
          viewBox={`-1 -1 ${size + 2} ${size + 2}`}
          fill="none"
          className={`absolute ${c.pos}`}
        >
          <motion.path
            d={c.d}
            stroke={strokeColor}
            strokeWidth={1.5}
            strokeLinecap="square"
            strokeLinejoin="miter"
            initial={animateOnScroll && !reduce ? { pathLength: 0, opacity: 0 } : false}
            animate={visible ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.05, ease: ASIMPLY_EASE }}
          />
        </svg>
      ))}
    </div>
  );
}
