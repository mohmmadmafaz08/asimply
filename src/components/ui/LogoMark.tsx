import { forwardRef } from 'react';

export type LogoMarkVariant = 'full' | 'ink' | 'ghost' | 'on-dark';

interface LogoMarkProps {
  variant?: LogoMarkVariant;
  size?: number;
  className?: string;
  ariaHidden?: boolean;
}

export const LogoMark = forwardRef<HTMLImageElement, LogoMarkProps>(
  ({ variant = 'full', size, className = '', ariaHidden = false }, ref) => {
    const filterClass =
      variant === 'ghost'
        ? 'opacity-[0.07] grayscale mix-blend-multiply'
        : variant === 'ink'
        ? 'grayscale contrast-125'
        : variant === 'on-dark'
        ? 'brightness-110'
        : '';

    const sizeStyle = size ? { width: size, height: size } : undefined;

    return (
      <img
        ref={ref}
        src="/assets/aistudio/Group_5__1__760dc40f.png"
        alt={ariaHidden ? '' : 'Asimply'}
        aria-hidden={ariaHidden || undefined}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        style={sizeStyle}
        className={`object-contain shrink-0 ${filterClass} ${className}`}
      />
    );
  }
);

LogoMark.displayName = 'LogoMark';
