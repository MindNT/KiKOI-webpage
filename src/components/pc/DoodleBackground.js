import React from 'react';

const DOODLE_SIZE = 20;

const doodleProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const CroissantDoodle = () => (
  <svg viewBox="0 0 64 64" {...doodleProps}>
    <path d="M10 41c8-17 36-17 44 0-7 9-15 12-22 12S17 50 10 41Z" />
    <path d="M22 34c3 6 4 11 4 17M32 30v21M42 34c-3 6-4 11-4 17" />
    <path d="M14 40c5 4 9 6 14 7M50 40c-5 4-9 6-14 7" />
  </svg>
);

const BreadDoodle = () => (
  <svg viewBox="0 0 64 64" {...doodleProps}>
    <path d="M12 40c0-13 9-23 20-23s20 10 20 23v9a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5v-9Z" />
    <path d="M22 22c-3 7-4 15-4 24M32 19v27M42 22c3 7 4 15 4 24" />
  </svg>
);

const SandwichDoodle = () => (
  <svg viewBox="0 0 64 64" {...doodleProps}>
    <path d="M10 37 32 12l22 25H10Z" />
    <path d="M12 40h40" />
    <path d="M17 45c4-4 9-6 15-6s11 2 15 6" />
    <path d="M19 50h26l-4 7H23l-4-7Z" />
    <path d="M24 27h16" />
  </svg>
);

const FrappeDoodle = () => (
  <svg viewBox="0 0 64 64" {...doodleProps}>
    <path d="M17 25h30l-3.5 29a5 5 0 0 1-5 4.5H25.5a5 5 0 0 1-5-4.5L17 25Z" />
    <path d="M15 25h34" />
    <path d="M37 22 44 8" />
    <path d="M23 21c0-5.5 4-9 9-9s9 3.5 9 9" />
    <path d="M28 14c3-3.5 7-3.5 10 0" />
    <path d="m27 39 8-7 7 8" />
  </svg>
);

const CoffeeDoodle = () => (
  <svg viewBox="0 0 64 64" {...doodleProps}>
    <path d="M13 27h31v16a11 11 0 0 1-11 11H24a11 11 0 0 1-11-11V27Z" />
    <path d="M44 31h5a7 7 0 0 1 0 14h-5" />
    <path d="M21 20c0-3 3-4 3-7M30 20c0-3 3-4 3-7M39 20c0-3 3-4 3-7" />
    <path d="M13 31h31" />
  </svg>
);

const CookieDoodle = () => (
  <svg viewBox="0 0 64 64" {...doodleProps}>
    <circle cx="32" cy="32" r="20" />
    <circle cx="25" cy="24" r="3" fill="currentColor" stroke="none" />
    <circle cx="40" cy="27" r="3" fill="currentColor" stroke="none" />
    <circle cx="29" cy="39" r="3" fill="currentColor" stroke="none" />
    <circle cx="43" cy="42" r="2.5" fill="currentColor" stroke="none" />
    <circle cx="20" cy="36" r="2.5" fill="currentColor" stroke="none" />
  </svg>
);

const IceDoodle = () => (
  <svg viewBox="0 0 64 64" {...doodleProps}>
    <path d="M12 24 32 13l20 11v20L32 55 12 44V24Z" />
    <path d="M12 24l20 11 20-11M32 35v20" />
  </svg>
);

const BeanDoodle = () => (
  <svg viewBox="0 0 64 64" {...doodleProps}>
    <g transform="rotate(-35 32 32)">
      <ellipse cx="32" cy="32" rx="12" ry="19" />
      <path d="M32 14c-5 8-5 13 0 18s5 10 0 18" />
    </g>
  </svg>
);

const doodleTypes = [
  CroissantDoodle,
  BreadDoodle,
  SandwichDoodle,
  FrappeDoodle,
  CoffeeDoodle,
  CookieDoodle,
  IceDoodle,
  BeanDoodle,
];

const doodles = Array.from({ length: 160 }, (_, index) => ({
  Icon: doodleTypes[index % doodleTypes.length],
  jitterX: Math.sin(index * 12.9898) * 4,
  jitterY: Math.cos(index * 78.233) * 4,
  rotate: Math.sin(index * 3.17) * 18,
  delay: `${((index % 10) * 0.2).toFixed(1)}s`,
}));

/**
 * Fondo de doodles tipo WhatsApp.
 * Por defecto: teal claro sólido (#E6F0F1), sin transparencias, para el fondo de la app.
 * El splash puede overrides con blanco al 10% sobre el teal.
 */
const DoodleBackground = ({ color = 'var(--kikoi-doodle)' }) => (
  <div aria-hidden="true" className="kikoi-doodle-bg" style={{ color }}>
    <div className="kikoi-doodle-bg-grid">
      {doodles.map(({ Icon, jitterX, jitterY, rotate, delay }, index) => (
        <div
          key={index}
          className="kikoi-doodle-bg-item"
          style={{
            width: DOODLE_SIZE,
            height: DOODLE_SIZE,
            transform: `translate(${jitterX}px, ${jitterY}px) rotate(${rotate}deg)`,
          }}
        >
          <div className="kikoi-doodle-bg-float" style={{ animationDelay: delay }}>
            <Icon />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default DoodleBackground;
