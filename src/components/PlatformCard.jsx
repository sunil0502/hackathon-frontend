import React from 'react';

export default function PlatformCard({ platform, count, percentage, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-xl border p-4 transition-all ${
        active
          ? 'border-indigo-400 bg-indigo-50 shadow-sm'
          : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-800">{platform.label}</span>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full text-white"
          style={{ background: platform.color }}
        >
          {percentage}%
        </span>
      </div>

      {/* Count */}
      <p className="text-3xl font-semibold mb-3" style={{ color: platform.color }}>
        {count}
      </p>
      <p className="text-xs text-gray-400 mb-3">hackathons listed</p>

      {/* Progress bar */}
      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percentage}%`, background: platform.color }}
        />
      </div>
    </div>
  );
}