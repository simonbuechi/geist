import React, { useRef, useEffect, useState } from 'react';
import rough from 'roughjs';
import { useTheme } from '../context/ThemeContext';

export interface RoughDividerProps {
  className?: string;
  color?: string;
  darkColor?: string;
  strokeWidth?: number;
  roughness?: number;
  bowing?: number;
  opacity?: number;
  dashed?: boolean;
  seed?: number;
}

function seededOffset(seed: number, index: number): number {
  const x = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1; // [-1, 1]
}

export const RoughDivider: React.FC<RoughDividerProps> = ({
  className = '',
  color = '#8F775C',
  darkColor = '#A89B8F',
  strokeWidth = 1.65,
  roughness = 1.6,
  bowing = 1.4,
  opacity = 0.65,
  dashed = false,
  seed = 17,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [width, setWidth] = useState<number>(0);
  const { theme } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateWidth = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.round(rect.width);
      if (w > 0) {
        setWidth((prev) => (prev === w ? prev : w));
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => updateWidth());
      ro.observe(container);
      return () => ro.disconnect();
    }
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || width === 0) return;

    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    try {
      const rc = rough.svg(svg);
      const strokeColor = theme === 'dark' ? darkColor : color;

      const options: Parameters<typeof rc.curve>[1] = {
        stroke: strokeColor,
        strokeWidth,
        roughness,
        bowing,
        maxRandomnessOffset: 2.8,
        seed,
        disableMultiStroke: true,
        strokeLineDash: dashed ? [6, 5] : undefined,
      };

      const cy = 5;
      const startX = 2;
      const endX = Math.max(4, width - 2);
      const span = endX - startX;
      const segments = Math.max(3, Math.min(14, Math.round(span / 85)));
      const wobbleAmp = Math.min(2.2, 1.0 + roughness * 0.55);

      const points: [number, number][] = [];
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const x = startX + span * t;
        const edgeDamp = i === 0 || i === segments ? 0.45 : 1;
        const y = cy + seededOffset(seed, i + 1) * wobbleAmp * edgeDamp;
        points.push([x, y]);
      }

      const lineNode = rc.curve(points, options);
      svg.appendChild(lineNode);
    } catch (err) {
      console.warn('RoughDivider draw error:', err);
    }
  }, [width, color, darkColor, strokeWidth, roughness, bowing, dashed, seed, theme]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-[10px] pointer-events-none select-none overflow-visible ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <svg
        ref={svgRef}
        width={width}
        height={10}
        className="w-full h-[10px] block overflow-visible"
      />
    </div>
  );
};
