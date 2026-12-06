import React from 'react';

/**
 * KiKOI Card primitive.
 * elevation: 'rest' | 'flat'
 */
const Card = ({ children, className = '', elevation = 'rest', onClick, ...rest }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-kikoi-surface rounded-card ${elevation === 'rest' ? 'shadow-card' : ''} ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform duration-150' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};

export default Card;
