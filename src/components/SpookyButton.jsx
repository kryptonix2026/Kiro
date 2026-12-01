import React from 'react';

const VARIANT_CLASSES = {
  pumpkin: 'spooky-liquid-btn spooky-liquid-btn--pumpkin',
  crimson: 'spooky-liquid-btn',
  violet: 'spooky-liquid-btn spooky-liquid-btn--violet',
};

const EMBER_POSITIONS = [
  { left: '14%', delay: '0s', size: '4px', color: '#ff9e2c' },
  { left: '34%', delay: '0.18s', size: '3px', color: '#ff6b00' },
  { left: '62%', delay: '0.32s', size: '4px', color: '#fbbf24' },
  { left: '84%', delay: '0.12s', size: '3px', color: '#ff6b00' },
];

export default function SpookyButton({
  children,
  variant = 'pumpkin',
  type = 'button',
  className = '',
  onClick,
  disabled = false,
  ...rest
}) {
  const baseVariant = VARIANT_CLASSES[variant] || VARIANT_CLASSES.pumpkin;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseVariant} group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 py-3.5 min-h-[48px] font-sans text-sm sm:text-base font-semibold tracking-wider uppercase text-bone cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {/* Chromatic shimmer sweep on hover */}
      <span
        aria-hidden="true"
        className="spooky-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />

      {/* Tactile corner stitch/notch accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-2 w-[2px] rounded-full bg-white/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-2 w-[2px] rounded-full bg-white/30"
      />

      {/* Hover ember sparks */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
        {EMBER_POSITIONS.map((ember, idx) => (
          <span
            key={idx}
            className="ember-dot absolute bottom-1 rounded-full opacity-0 group-hover:opacity-100"
            style={{
              left: ember.left,
              width: ember.size,
              height: ember.size,
              backgroundColor: ember.color,
              boxShadow: `0 0 8px ${ember.color}`,
              animationDelay: ember.delay,
            }}
          />
        ))}
      </span>

      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
