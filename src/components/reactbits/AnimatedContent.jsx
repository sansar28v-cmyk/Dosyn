import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * React Bits–inspired AnimatedContent (calm healthcare entrance motion).
 */
export const AnimatedContent = ({
  children,
  delay = 0,
  distance = 12,
  duration = 0.4,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: distance }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedContent;
