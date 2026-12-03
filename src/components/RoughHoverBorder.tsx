import React, { useRef, useEffect } from 'react';
import { annotate } from '../lib/rough-notation';
import type { RoughAnnotation } from '../lib/rough-notation';

export interface RoughHoverBorderProps {
  active: boolean;
  type?: 'underline' | 'box' | 'circle';
  color?: string;
  darkColor?: string;
  strokeWidth?: number;
  padding?: number | [number, number] | [number, number, number, number];
  animationDuration?: number;
  iterations?: number;
}

/**
 * Draws a fast, tight animated hand-drawn rough-notation underline, box, or circle
 * around its parent element when `active` (hovered) is true.
 */
export const RoughHoverBorder: React.FC<RoughHoverBorderProps> = ({
  active,
  type = 'circle',
  color = '#3B322C',
  strokeWidth = 1.3,
  padding = 1,
  animationDuration = 320,
  iterations = 1,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const annotationRef = useRef<RoughAnnotation | null>(null);

  const canHover =
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function' ||
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const effectiveActive = active && canHover;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    if (annotationRef.current) {
      annotationRef.current.remove();
    }

    const ann = annotate(svg as unknown as HTMLElement, {
      type,
      color,
      strokeWidth,
      padding,
      animationDuration,
      iterations,
      svg,
    });

    annotationRef.current = ann;

    if (effectiveActive) {
      ann.show();
    }

    return () => {
      ann.remove();
      annotationRef.current = null;
    };
  }, [type, color, strokeWidth, animationDuration, iterations, JSON.stringify(padding)]);

  useEffect(() => {
    const ann = annotationRef.current;
    if (!ann) return;

    if (effectiveActive) {
      ann.show();
    } else {
      ann.hide();
    }
  }, [effectiveActive]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      data-testid="rough-hover-border"
      className="absolute inset-0 pointer-events-none overflow-visible w-full h-full z-20"
    />
  );
};
