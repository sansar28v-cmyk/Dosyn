import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * React Bits–inspired CountUp (zero extra deps, reduced-motion safe)
 * Smoothly interpolates KPI metrics from 0 to target value.
 */
export const CountUp = ({ to = 0, duration = 650, suffix = '', className = '' }) => {
  const prefersReduced = useReducedMotion();
  const target = Number(to) || 0;
  const [value, setValue] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (prefersReduced) {
      setValue(target);
      return;
    }
    let frameId;
    const start = performance.now();
    const from = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (t < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration, prefersReduced]);

  return (
    <span className={className}>
      {value}
      {suffix}
    </span>
  );
};

export default CountUp;
