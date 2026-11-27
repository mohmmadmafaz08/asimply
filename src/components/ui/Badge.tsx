import React from 'react';

export type BadgeTone = 'measured' | 'estimate' | 'neutral' | 'ink' | 'dark-accent';

interface BadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export function Badge({ tone = 'neutral', children, className = '', icon }: BadgeProps) {
  const toneClasses: Record<BadgeTone, string> = {
    measured: 'bg-ink text-paper border border-ink',
    estimate: 'bg-transparent text-ink border border-dashed border-ink',
    neutral: 'bg-transparent text-ink border border-[var(--line-strong)]',
    ink: 'bg-ink text-paper border border-ink',
    'dark-accent': 'bg-transparent text-[var(--accent-on-dark)] border border-[var(--accent-on-dark)]',
  };

  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 font-mono text-[11px] uppercase leading-none tracking-[0.08em] whitespace-nowrap shrink-0 ${toneClasses[tone]} ${className}`}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}

export function MeasuredBadge({
  children = 'MEASURED',
  className = '',
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <Badge
      tone="measured"
      className={className}
      icon={<span className="h-1.5 w-1.5 rounded-full bg-paper" aria-hidden="true" />}
    >
      {children}
    </Badge>
  );
}

export function EstimateBadge({
  children = 'ESTIMATE',
  className = '',
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <Badge
      tone="estimate"
      className={className}
      icon={<span className="h-1.5 w-1.5 rounded-full border border-ink" aria-hidden="true" />}
    >
      {children}
    </Badge>
  );
}
