
import React from 'react';
import { BrowAnalysis, BrowPoint } from '../types';

interface OverlayProps {
  analysis?: BrowAnalysis;
  active: boolean;
}

export const Overlay: React.FC<OverlayProps> = ({ analysis, active }) => {
  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Default Static Guide */}
      {!analysis && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4/5 h-32 border-2 border-dashed border-yellow-500/50 rounded-[50%_50%_50%_50%_/_100%_100%_0%_0%] flex items-center justify-center">
          <span className="text-yellow-500/50 text-xs font-bold tracking-widest uppercase">Align Eye Here</span>
        </div>
      )}

      {/* Dynamic AI Mapping Points */}
      {analysis && (
        <svg className="absolute inset-0 w-full h-full">
          {/* Cast entries to correct tuple type to fix 'unknown' property access errors */}
          {(Object.entries(analysis.points) as [string, BrowPoint][]).map(([key, point]) => (
            <g key={key}>
              <circle
                cx={`${point.x * 100}%`}
                cy={`${point.y * 100}%`}
                r="6"
                className="fill-yellow-500 animate-pulse"
              />
              <text
                x={`${point.x * 100}%`}
                y={`${(point.y * 100) - 10}%`}
                className="fill-yellow-500 text-[10px] font-bold uppercase text-center"
                textAnchor="middle"
              >
                {point.label}
              </text>
            </g>
          ))}
          
          {/* Connecting lines for mapping */}
          <path
            d={`M ${analysis.points.start.x * 100}% ${analysis.points.start.y * 100}% 
               L ${analysis.points.arch.x * 100}% ${analysis.points.arch.y * 100}% 
               L ${analysis.points.tail.x * 100}% ${analysis.points.tail.y * 100}%`}
            fill="none"
            stroke="rgba(234, 179, 8, 0.4)"
            strokeWidth="2"
            strokeDasharray="4 2"
          />
        </svg>
      )}
    </div>
  );
};
