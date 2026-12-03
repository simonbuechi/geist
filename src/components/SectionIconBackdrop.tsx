import React, { useRef, useEffect, useState } from 'react';
import rough from 'roughjs';

export interface SectionIconBackdropProps {
  baseFill: string;
  fill: string;
  opacity?: number;
  hachureAngle?: number;
  hachureGap?: number;
  fillWeight?: number;
  roughness?: number;
  bowing?: number;
  seed?: number;
  className?: string;
}

/**
 * Dedicated rough.js organic zigzag-shaded backdrop for section header icons.
 * Kept visually and structurally separate from the circular hachure shading
 * used on IconButton.
 */
export const SectionIconBackdrop: React.FC<SectionIconBackdropProps> = ({
  baseFill,
  fill,
  opacity = 0.34,
  hachureAngle = -36,
  hachureGap = 4.0,
  fillWeight = 1.8,
  roughness = 1.9,
  bowing = 1.4,
  seed = 101,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w > 0 && h > 0) {
        setDimensions((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(container);
      return () => observer.disconnect();
    }
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || dimensions.width === 0 || dimensions.height === 0) return;

    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    try {
      const rc = rough.svg(svg);
      const w = dimensions.width;
      const h = dimensions.height;
      const cx = w / 2;
      const cy = h / 2;
      const diameter = Math.min(w, h) * 0.94;

      // 1. Bright, gently hand-sketched round under-area
      const baseNode = rc.circle(cx, cy, diameter, {
        fill: baseFill,
        fillStyle: 'solid',
        roughness: Math.min(roughness, 1.5),
        bowing: Math.min(bowing, 1.0),
        stroke: 'none',
        strokeWidth: 0,
        seed,
      });
      baseNode.setAttribute('opacity', '0.94');
      svg.appendChild(baseNode);

      // 2. Zigzag colored-pencil shading inside the round area
      const svgNs = 'http://www.w3.org/2000/svg';
      const zigzagGroup = document.createElementNS(svgNs, 'g');
      zigzagGroup.setAttribute('opacity', String(opacity));

      const zigzagNode = rc.circle(cx, cy, diameter, {
        fill,
        fillStyle: 'zigzag',
        hachureAngle,
        hachureGap,
        fillWeight,
        roughness,
        bowing,
        stroke: 'none',
        strokeWidth: 0,
        disableMultiStrokeFill: false,
        seed: seed + 11,
      });
      zigzagGroup.appendChild(zigzagNode);
      svg.appendChild(zigzagGroup);
    } catch (err) {
      console.warn('SectionIconBackdrop draw error:', err);
    }
  }, [dimensions, baseFill, fill, opacity, hachureAngle, hachureGap, fillWeight, roughness, bowing, seed]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none overflow-visible ${className}`}
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="w-full h-full block overflow-visible"
      />
    </div>
  );
};
