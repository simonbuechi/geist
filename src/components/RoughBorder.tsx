import React, { useRef, useEffect, useState } from 'react';
import rough from 'roughjs';
import { useTheme } from '../context/ThemeContext';

export interface RoughBorderProps {
  className?: string;
  borderRadius?: number;
  shape?: 'rectangle' | 'circle';
  color?: string;
  darkColor?: string;
  fill?: string;
  darkFill?: string;
  fillStyle?: 'solid' | 'hachure' | 'zigzag' | 'cross-hatch' | 'dots' | 'dashed';
  width?: number;
  roughness?: number;
  bowing?: number;
  opacity?: number;
  disableMultiStroke?: boolean;
  seed?: number;
  /** When true, animates a crisp pencil trace sequentially along the 4 edges of the border */
  traceActive?: boolean;
  traceDuration?: number;
}

function seededOffset(seed: number, index: number): number {
  const x = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1; // [-1, 1]
}

function buildSketchEdge(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  wobbleAmp: number
): [number, number][] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return [[x1, y1], [x2, y2]];

  const nx = -dy / len;
  const ny = dx / len;
  const segments = Math.max(2, Math.min(8, Math.round(len / 95)));
  const points: [number, number][] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const edgeDamp = i === 0 || i === segments ? 0.35 : 1;
    const offset = seededOffset(seed, i + 1) * wobbleAmp * edgeDamp;
    points.push([
      x1 + dx * t + nx * offset,
      y1 + dy * t + ny * offset,
    ]);
  }
  return points;
}

export const RoughBorder: React.FC<RoughBorderProps> = ({
  className = '',
  borderRadius,
  shape,
  color,
  darkColor,
  fill,
  darkFill,
  fillStyle = 'solid',
  width = 1.9,
  roughness = 1.65,
  bowing = 1.45,
  opacity = 0.7,
  disableMultiStroke = true,
  seed = 42,
  traceActive = false,
  traceDuration = 360,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const { theme } = useTheme();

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
      const resizeObserver = new ResizeObserver(() => {
        updateSize();
      });
      resizeObserver.observe(container);

      return () => resizeObserver.disconnect();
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
      const pad = 2;

      const strokeColor = theme === 'dark'
        ? (darkColor || color || '#EDE5DD')
        : (color || '#8F775C');

      const fillColor = theme === 'dark'
        ? (darkFill || fill)
        : fill;

      const drawOptions: any = {
        stroke: strokeColor,
        strokeWidth: width,
        roughness,
        bowing,
        maxRandomnessOffset: 3.0,
        disableMultiStroke,
        disableMultiStrokeFill: true,
        seed,
      };

      if (fillColor) {
        drawOptions.fill = fillColor;
        drawOptions.fillStyle = fillStyle;
      }

      if (shape === 'circle') {
        const node = rc.ellipse(
          w / 2,
          h / 2,
          Math.max(1, w - pad * 2),
          Math.max(1, h - pad * 2),
          drawOptions
        );
        svg.appendChild(node);
      } else if (fillColor) {
        const node = rc.rectangle(
          pad,
          pad,
          Math.max(1, w - pad * 2),
          Math.max(1, h - pad * 2),
          drawOptions
        );
        svg.appendChild(node);
      } else {
        // Draw 4 organic hand-sketched pencil edges with subtle corner overshoot
        const x1 = pad;
        const y1 = pad;
        const x2 = Math.max(pad + 1, w - pad);
        const y2 = Math.max(pad + 1, h - pad);
        const isSmall = Math.min(w, h) < 70;
        const wobbleAmp = isSmall ? 1.15 : Math.min(2.1, 1.05 + roughness * 0.45);
        const overshoot = isSmall ? 1.5 : 2.5;

        const edges: [number, number, number, number, number][] = [
          [x1 - overshoot, y1, x2 + overshoot, y1, seed + 1], // top
          [x2, y1 - overshoot, x2, y2 + overshoot, seed + 2], // right
          [x2 + overshoot, y2, x1 - overshoot, y2, seed + 3], // bottom
          [x1, y2 + overshoot, x1, y1 - overshoot, seed + 4], // left
        ];

        const edgePaths: SVGPathElement[] = [];

        edges.forEach(([ex1, ey1, ex2, ey2, edgeSeed]) => {
          const pts = buildSketchEdge(ex1, ey1, ex2, ey2, edgeSeed, wobbleAmp);

          // When tracing on hover, render a faint resting ghost so the border never blinks out
          if (traceActive) {
            const ghostNode = rc.curve(pts, {
              ...drawOptions,
              seed: edgeSeed,
            });
            ghostNode.style.opacity = '0.25';
            svg.appendChild(ghostNode);
          }

          const edgeNode = rc.curve(pts, {
            ...drawOptions,
            strokeWidth: traceActive ? width + 0.25 : width,
            seed: edgeSeed,
          });
          svg.appendChild(edgeNode);

          if (traceActive) {
            edgeNode.querySelectorAll('path').forEach((p) => edgePaths.push(p));
          }
        });

        if (traceActive && edgePaths.length > 0) {
          const lengths = edgePaths.map((p) => {
            try {
              return typeof p.getTotalLength === 'function' ? p.getTotalLength() : 100;
            } catch {
              return 100;
            }
          });
          const totalLen = lengths.reduce((a, b) => a + b, 0) || 1;
          let delayAcc = 0;

          edgePaths.forEach((p, idx) => {
            const len = lengths[idx];
            const dur = Math.max(40, Math.round(traceDuration * (len / totalLen)));
            p.style.strokeDasharray = `${len}`;
            p.style.strokeDashoffset = `${len}`;
            p.style.animation = `rough-notation-dash ${dur}ms ease-out ${delayAcc}ms forwards`;
            delayAcc += dur;
          });
        }
      }
    } catch (err) {
      console.warn('RoughBorder draw error:', err);
    }
  }, [dimensions, color, darkColor, fill, darkFill, fillStyle, width, roughness, bowing, opacity, theme, shape, borderRadius, disableMultiStroke, seed, traceActive, traceDuration]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 pointer-events-none ${fill || darkFill ? 'z-0' : 'z-10'} ${className}`}
      style={{ opacity }}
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
