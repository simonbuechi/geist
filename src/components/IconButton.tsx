import React, { forwardRef, useState } from 'react';
import { RoughBackground } from './RoughBackground';
import { RoughHoverBorder } from './RoughHoverBorder';

export type IconButtonVariant = 'default' | 'ghost' | 'subtle' | 'primary' | 'danger';
export type IconButtonSize = 'sm' | 'md' | 'lg';
export type IconButtonTone = 'body' | 'mind' | 'soul';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  tone?: IconButtonTone;
  icon?: React.ReactNode;
  fillWeight?: number;
  'aria-label'?: string;
}

const variantStyles: Record<IconButtonVariant, string> = {
  default:
    'bg-[#F5EFE4] hover:bg-[#ECE2D1] text-[#241D18] border-0 shadow-none',
  ghost:
    'bg-transparent hover:bg-[#F5EFE4]/85 text-[#4A3D31] hover:text-[#241D18] border-0 shadow-none',
  subtle:
    'bg-[#F5EFE4]/75 hover:bg-[#ECE2D1] text-[#3B322C] border-0 shadow-none',
  primary:
    'bg-[#EFE6D8] hover:bg-[#E4D7C3] text-[#3B322C] border-0 shadow-none',
  danger:
    'bg-[#FDECEC] hover:bg-[#FADADA] text-[#7A1616] border-0 shadow-none',
};

const sizeStyles: Record<IconButtonSize, string> = {
  sm: 'w-9 h-9 sm:w-7 sm:h-7 min-w-[36px] min-h-[36px] sm:min-w-[28px] sm:min-h-[28px] p-1 text-xs',
  md: 'w-10 h-10 sm:w-9 sm:h-9 min-w-[40px] min-h-[40px] sm:min-w-[36px] sm:min-h-[36px] p-1.5 text-sm',
  lg: 'w-11 h-11 sm:w-10 sm:h-10 min-w-[44px] min-h-[44px] sm:min-w-[40px] sm:min-h-[40px] p-2 text-base',
};

const sketchConfigs: Record<
  IconButtonVariant,
  { fill: string; hoverStroke: string; opacity: number; gap: number }
> = {
  default: {
    fill: '#C4A57E',
    hoverStroke: '#6B553E',
    opacity: 0.24,
    gap: 2.6,
  },
  ghost: {
    fill: '#C8A986',
    hoverStroke: '#6E6258',
    opacity: 0.14,
    gap: 2.8,
  },
  subtle: {
    fill: '#C4A57E',
    hoverStroke: '#6E6258',
    opacity: 0.2,
    gap: 2.6,
  },
  primary: {
    fill: '#B8966E',
    hoverStroke: '#3B322C',
    opacity: 0.28,
    gap: 2.5,
  },
  danger: {
    fill: '#C62828',
    hoverStroke: '#C62828',
    opacity: 0.22,
    gap: 2.6,
  },
};

const toneStyles: Record<
  IconButtonTone,
  { surface: string; fill: string; hoverStroke: string; opacity: number }
> = {
  body: {
    surface: 'bg-[#FAEBE9] hover:bg-[#F3DBD8] text-[#7A1D16] border-0 shadow-none',
    fill: '#C43E35',
    hoverStroke: '#A82E26',
    opacity: 0.22,
  },
  mind: {
    surface: 'bg-[#E6F1FA] hover:bg-[#D5E7F6] text-[#143757] border-0 shadow-none',
    fill: '#2D6391',
    hoverStroke: '#204D73',
    opacity: 0.22,
  },
  soul: {
    surface: 'bg-[#E5F4E9] hover:bg-[#D3EBDA] text-[#134224] border-0 shadow-none',
    fill: '#2E7847',
    hoverStroke: '#1F5E34',
    opacity: 0.22,
  },
};

const variantSeeds: Record<IconButtonVariant, number> = {
  default: 12,
  ghost: 14,
  subtle: 16,
  primary: 18,
  danger: 20,
};

function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = 'default',
      size = 'md',
      tone,
      fillWeight = 1.5,
      icon,
      children,
      className,
      disabled,
      title,
      'aria-label': ariaLabel,
      type = 'button',
      onMouseEnter,
      onMouseLeave,
      ...props
    },
    ref
  ) => {
    const [isHovered, setIsHovered] = useState(false);
    const computedAriaLabel = ariaLabel || title;
    const cfg = sketchConfigs[variant];
    const toneCfg = tone ? toneStyles[tone] : null;

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        title={title}
        aria-label={computedAriaLabel}
        onMouseEnter={(e) => {
          setIsHovered(true);
          onMouseEnter?.(e);
        }}
        onMouseLeave={(e) => {
          setIsHovered(false);
          onMouseLeave?.(e);
        }}
        className={cn(
          'group relative inline-flex items-center justify-center shrink-0 rounded-full overflow-visible',
          'transition-colors duration-150 active:opacity-80',
          'after:content-[""] after:absolute after:-inset-1 sm:after:hidden',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B322C]/35 focus-visible:ring-offset-1 focus-visible:ring-offset-[#F3EDE2]',
          'select-none',
          'disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
          toneCfg ? toneCfg.surface : variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {/* Subtle circular pencil shading */}
        <RoughBackground
          shape="circle"
          fillStyle="hachure"
          fill={toneCfg ? toneCfg.fill : cfg.fill}
          stroke="transparent"
          strokeWidth={0}
          hachureAngle={-41}
          hachureGap={cfg.gap}
          fillWeight={fillWeight}
          roughness={0.75}
          opacity={toneCfg ? toneCfg.opacity : cfg.opacity}
          seed={variantSeeds[variant]}
          className="rounded-full"
        />

        {/* Fast, tight animated rough-notation circle on hover */}
        <RoughHoverBorder
          active={isHovered && !disabled}
          type="circle"
          color={toneCfg ? toneCfg.hoverStroke : cfg.hoverStroke}
          strokeWidth={1.3}
          padding={1}
          animationDuration={320}
        />

        <span className="relative z-10 flex items-center justify-center">
          {icon}
          {children}
        </span>
      </button>
    );
  }
);

IconButton.displayName = 'IconButton';
