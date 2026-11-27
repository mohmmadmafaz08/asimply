import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'link';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'default' | 'sm';
  to?: string;
  href?: string;
  iconRight?: React.ReactNode;
  showArrow?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'default',
  to,
  href,
  iconRight,
  showArrow,
  children,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  const shouldShowArrow = showArrow ?? variant === 'primary';

  const baseStyles =
    'group inline-flex items-center justify-center gap-2 font-sans font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ease-asimply focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-[3px]';

  const sizeStyles =
    variant === 'link'
      ? 'text-[15px] py-1'
      : size === 'sm'
      ? 'h-9 px-4 text-[14px] rounded-full'
      : 'h-[44px] px-5 text-[15px] rounded-full';

  const variantStyles = {
    primary: 'bg-accent text-white hover:bg-accent-hover',
    secondary: 'bg-transparent text-ink border border-ink hover:bg-ink/[0.04]',
    link: 'bg-transparent text-ink link-underline',
  }[variant];

  const classes = `${baseStyles} ${sizeStyles} ${variantStyles} ${className}`;

  const content = (
    <>
      <span>{children}</span>
      {iconRight ? (
        <span className="inline-flex transition-transform duration-200 ease-asimply group-hover:translate-x-[2px]">
          {iconRight}
        </span>
      ) : shouldShowArrow ? (
        <ArrowRight
          size={18}
          strokeWidth={1.5}
          aria-hidden="true"
          className="transition-transform duration-200 ease-asimply group-hover:translate-x-[2px]"
        />
      ) : null}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes}>
        {content}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {content}
    </button>
  );
}
