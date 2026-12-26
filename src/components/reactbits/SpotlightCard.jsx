import React, { useRef, useState } from 'react';

/**
 * React Bits–inspired SpotlightCard tuned for light healthcare SaaS.
 * Renders a soft mint/emerald radial glow on pointer hover over crisp white cards.
 */
export const SpotlightCard = ({
  children,
  className = '',
  spotlightColor = 'rgba(5, 150, 105, 0.08)',
  ...props
}) => {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden bg-white border border-slate-200/90 rounded-2xl shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-emerald-200 hover:shadow-[0_6px_20px_rgba(5,150,105,0.06)] transition-all duration-300 min-w-0 ${className}`}
      {...props}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

export default SpotlightCard;
