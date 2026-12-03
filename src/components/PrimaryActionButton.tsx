import React from 'react';
import { RoughButton } from './RoughButton';

export interface PrimaryActionButtonProps {
  onClick: () => void;
  label: string;
  isReviewed?: boolean;
  className?: string;
  title?: string;
  'aria-label'?: string;
}

export const PrimaryActionButton: React.FC<PrimaryActionButtonProps> = ({
  onClick,
  label,
  isReviewed = false,
  className = '',
  title,
  'aria-label': ariaLabel,
}) => {
  const computedAriaLabel = ariaLabel || title || label;

  return (
    <RoughButton
      onClick={onClick}
      variant="primary"
      size="lg"
      seed={isReviewed ? 88 : 42}
      title={title || label}
      aria-label={computedAriaLabel}
      className={className}
    >
      <span className="truncate">{label}</span>
    </RoughButton>
  );
};
