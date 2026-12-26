import React from 'react';

/**
 * React Bits–inspired ShinyBadge with a subtle animated sheen sweep.
 */
export const ShinyBadge = ({ children, variant = 'emerald', className = '' }) => {
  const styles =
    variant === 'light'
      ? 'bg-white/18 text-white border-white/25'
      : 'bg-emerald-50 text-emerald-800 border-emerald-200';

  return (
    <span
      className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border overflow-hidden ${styles} ${className}`}
    >
      <span
        className="pointer-events-none absolute inset-0 -translate-x-full animate-[dm-shimmer_3.2s_infinite]"
        style={{
          background:
            variant === 'light'
              ? 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.35) 50%, transparent 80%)'
              : 'linear-gradient(105deg, transparent 20%, rgba(5,150,105,0.18) 50%, transparent 80%)',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </span>
  );
};

export default ShinyBadge;
