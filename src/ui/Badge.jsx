import React from 'react';

/**
 * KiKOI Badge primitive.
 * tone: 'primary' (default) | 'teal' (alias) | 'neutral'
 */
const Badge = ({ children, tone = 'primary', className = '' }) => {
  const tones = {
    primary: 'bg-kikoi-primary text-white',
    teal: 'bg-kikoi-primary text-white',
    neutral: 'bg-kikoi-surface text-kikoi-carbon',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-pill text-[11px] font-semibold tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
