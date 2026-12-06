import React from 'react';

/**
 * KiKOI Button primitive.
 * variant: 'primary' (CTA azul) | 'secondary' (azul) | 'ghost' | 'pill'
 * size: 'sm' | 'md' | 'lg' | 'full'
 */
const Button = ({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center font-sans font-semibold transition-all duration-150 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const variants = {
    primary: 'bg-kikoi-primary text-white shadow-cta hover:opacity-95',
    secondary: 'bg-kikoi-primary text-white hover:opacity-95',
    ghost: 'bg-transparent text-kikoi-carbon hover:bg-kikoi-surface',
    pill: 'bg-kikoi-surface text-kikoi-carbon hover:bg-kikoi-gray/10',
  };

  const sizes = {
    sm: 'h-9 px-4 text-[13px] rounded-btn',
    md: 'h-11 px-5 text-[15px] rounded-btn',
    lg: 'h-12 px-6 text-[16px] rounded-btn',
    full: 'w-full h-12 px-6 text-[16px] rounded-btn',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
