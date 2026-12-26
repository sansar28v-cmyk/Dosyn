import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * React Bits–inspired BlurText (lightweight, reduced-motion safe)
 * Gently reveals heading words without jarring motion.
 */
export const BlurText = ({ text = '', className = '', delay = 0.04 }) => {
  const prefersReduced = useReducedMotion();
  const words = String(text).split(' ');

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.28em] ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(6px)', y: 6 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{
            duration: 0.42,
            delay: idx * delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

export default BlurText;
