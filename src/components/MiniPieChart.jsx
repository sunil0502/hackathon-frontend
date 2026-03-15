import React, { useState } from 'react';

/**
 * Pure SVG donut / pie chart — no Chart.js dependency.
 * Props:
 *   data   : [{ name: string, value: number }]
 *   colors : string[]   hex color array
 *   total  : number     denominator for percentages
 */
export default function MiniPieChart({ data, colors, total }) {
  const [hovered, setHovered] = useState(null);

  if (!data || data.length === 0 || total === 0) {
    return <p className="text-sm text-gray-400 text-center py-8">No data</p>;
  }

  // Build SVG arc paths
  const cx = 90, cy = 90, r = 70, ir = 42; // donut inner radius
  let cursor = -Math.PI / 2; // start at top

  const slices = data.map((d, i) => {
    const frac  = d.value / total;
    const angle = frac * 2 * Math.PI;
    const x1 = cx + r * Math.cos(cursor);
    const y1 = cy + r * Math.sin(cursor);
    cursor += angle;
    const x2 = cx + r * Math.cos(cursor);
    const y2 = cy + r * Math.sin(cursor);
    const ix1 = cx + ir * Math.cos(cursor - angle);
    const iy1 = cy + ir * Math.sin(cursor - angle);
    const ix2 = cx + ir * Math.cos(cursor);
    const iy2 = cy + ir * Math.sin(cursor);
    const large = angle > Math.PI ? 1 : 0;
    const path = [
      `M ${x1} ${y1}`,
      `A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`,
      `L ${ix2} ${iy2}`,
      `A ${ir} ${ir} 0 ${large} 0 ${ix1} ${iy1}`,
      'Z',
    ].join(' ');
    return { ...d, path, color: colors[i % colors.length], frac, index: i };
  });

  const hov = hovered !== null ? slices[hovered] : null;

  return (
    <div className="flex items-center gap-6">
      {/* SVG Donut */}
      <div className="flex-shrink-0">
        <svg width="180" height="180" viewBox="0 0 180 180">
          {slices.map((s, i) => (
            <path
              key={i}
              d={s.path}
              fill={s.color}
              opacity={hovered === null || hovered === i ? 1 : 0.35}
              stroke="white"
              strokeWidth="2"
              style={{ cursor: 'pointer', transition: 'opacity 0.15s' }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
            />
          ))}
          {/* Centre label */}
          <text x="90" y="85" textAnchor="middle"
                style={{ fontSize: 22, fontWeight: 600, fill: '#1f2937' }}>
            {hov ? hov.value : total}
          </text>
          <text x="90" y="103" textAnchor="middle"
                style={{ fontSize: 11, fill: '#9ca3af' }}>
            {hov ? `${Math.round(hov.frac * 100)}%` : 'total'}
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div className="flex-1 space-y-1.5 overflow-y-auto max-h-44">
        {slices.map((s, i) => (
          <div
            key={i}
            className="flex items-center gap-2 cursor-pointer"
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
              style={{ background: s.color, opacity: hovered === null || hovered === i ? 1 : 0.35 }}
            />
            <span className="text-xs text-gray-600 truncate flex-1" title={s.name}>
              {s.name}
            </span>
            <span className="text-xs font-medium text-gray-800 flex-shrink-0">
              {s.value}
            </span>
            <span className="text-xs text-gray-400 flex-shrink-0 w-9 text-right">
              {Math.round(s.frac * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}