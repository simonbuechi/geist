import React, { useState } from 'react';
import { RoughBackground } from './RoughBackground';
import { RoughBorder } from './RoughBorder';

export type RoughButtonVariant = 'primary' | 'secondary';

export type RoughButtonSize = 'sm' | 'md' | 'lg';

export interface RoughButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: RoughButtonVariant;
  size?: RoughButtonSize;
  seed?: number;
}

const sizeClasses: Record<RoughButtonSize, string> = {
  sm: 'px-3.5 py-1.5 sm:py-1 text-xs min-h-[38px] sm:min-h-[32px]',
  md: 'px-4 py-2 sm:py-1.5 text-xs sm:text-sm min-h-[42px] sm:min-h-[36px]',
  lg: 'px-5 py-2.5 sm:px-6 sm:py-2.5 text-sm sm:text-base min-h-[44px]',
};

const variantConfigs: Record<
  RoughButtonVariant,
  {
    surfaceClass: string;
    hachureFill: string;
    hachureOpacity: number;
    hachureGap: number;
    fillWeight: number;
    borderColor: string;
    borderWidth: number;
    restBorderOpacity: number;
    seed: number;
  }
> = {
  primary: {
    surfaceClass: 'bg-[#EFE6D8]/55 hover:bg-[#E5D7C2]/75 text-[#2E251F]',
    hachureFill: '#C4A177',
    hachureOpacity: 0.38,
    hachureGap: 2.6,
    fillWeight: 1.55,
    borderColor: '#82694D',
    borderWidth: 1.9,
    restBorderOpacity: 0.86,
    seed: 33,
  },
  secondary: {
    surfaceClass: 'bg-[#EFE6D8]/45 hover:bg-[#E5D7C2]/65 text-[#3B322C]',
    hachureFill: '#C4A177',
    hachureOpacity: 0.3,
    hachureGap: 2.8,
    fillWeight: 1.4,
    borderColor: '#82694D',
    borderWidth: 1.65,
    restBorderOpacity: 0.74,
    seed: 31,
  },
};

export const RoughButton: React.FC<RoughButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  seed,
  className = '',
  disabled,
  children,
  type = 'button',
  onMouseEnter,
  onMouseLeave,
  ...props
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const cfg = variantConfigs[variant];
  const isHoverActive = isHovered && !disabled;

  return (
    <button
      type={type}
      disabled={disabled}
      onMouseEnter={(e) => {
        setIsHovered(true);
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        setIsHovered(false);
        onMouseLeave?.(e);
      }}
      className={`group relative rounded-none border-0 ${cfg.surfaceClass} shadow-none font-sans font-semibold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 active:opacity-85 disabled:opacity-45 disabled:pointer-events-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B322C]/35 overflow-visible ${sizeClasses[size]} ${className}`}
      {...props}
    >
      <RoughBackground
        fill={cfg.hachureFill}
        stroke="transparent"
        strokeWidth={0}
        shape="rectangle"
        fillStyle="hachure"
        hachureAngle={-38}
        hachureGap={cfg.hachureGap}
        fillWeight={cfg.fillWeight}
        roughness={0.95}
        opacity={isHoverActive ? Math.min(0.72, cfg.hachureOpacity + 0.14) : cfg.hachureOpacity}
        seed={seed ?? cfg.seed}
      />

      <RoughBorder
        color={cfg.borderColor}
        width={cfg.borderWidth}
        roughness={1.5}
        bowing={1.3}
        opacity={isHoverActive ? 0.98 : cfg.restBorderOpacity}
        seed={seed ?? cfg.seed}
        traceActive={isHoverActive}
        traceDuration={340}
      />

      <span className="relative z-10 inline-flex items-center justify-center gap-1.5 leading-none">
        {children}
      </span>
    </button>
  );
};
