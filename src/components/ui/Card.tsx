import React from 'react';
import { CornerBrackets } from './CornerBrackets';

export type CardTone = 'measured' | 'estimate' | 'neutral';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  brackets?: boolean;
  interactive?: boolean;
  children: React.ReactNode;
}

export function Card({
  tone = 'neutral',
  brackets = false,
  interactive = false,
  children,
  className = '',
  ...props
}: CardProps) {
  const toneClass =
    tone === 'measured'
      ? 'is-measured'
      : tone === 'estimate'
      ? 'is-estimate'
      : 'bg-surface border border-[var(--line)]';

  const interactiveClass = interactive
    ? 'transition-[transform,border-color] duration-[250ms] ease-asimply hover:-translate-y-[2px] hover:border-[var(--line-strong)]'
    : '';

  return (
    <div
      className={`relative rounded-card ${toneClass} ${interactiveClass} ${className}`}
      {...props}
    >
      {brackets && <CornerBrackets />}
      {children}
    </div>
  );
}
