import React from 'react';

/**
 * KiKOI Input primitive. Apple-style field.
 * height 54px by default for phone inputs.
 */
const Input = ({
  type = 'text',
  value,
  onChange,
  placeholder,
  height = 54,
  className = '',
  ...rest
}) => {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full bg-kikoi-surface text-kikoi-carbon placeholder-kikoi-gray rounded-btn px-4 text-base focus:outline-none focus:ring-2 focus:ring-kikoi-primary focus:border-kikoi-primary transition-all ${className}`}
      style={{ height: `${height}px` }}
      {...rest}
    />
  );
};

export default Input;
