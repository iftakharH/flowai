import React, { useEffect, useRef, useState } from 'react';
import { formatCurrency } from '../../utils/format';

const prefersReducedMotion = () => (
  typeof window !== 'undefined'
  && typeof window.matchMedia === 'function'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches
);

// Smoothly eases a number to its new value. Respects reduced-motion and
// keeps the tabular width stable while animating.
export const AnimatedNumber = ({ value, format = (n) => Math.round(n).toLocaleString('en-US'), duration = 650 }) => {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? target : 0));
  const displayRef = useRef(display);
  const frameRef = useRef(null);

  useEffect(() => {
    const reduce = prefersReducedMotion();
    const from = displayRef.current;
    if (from === target) return undefined;

    let start = null;
    const step = (timestamp) => {
      if (start === null) start = timestamp;
      const durationMs = reduce ? 0 : duration;
      const progress = durationMs === 0 ? 1 : Math.min(1, (timestamp - start) / durationMs);
      const eased = 1 - ((1 - progress) ** 3);
      const next = progress === 1 ? target : from + (target - from) * eased;
      displayRef.current = next;
      setDisplay(next);
      if (progress < 1) frameRef.current = requestAnimationFrame(step);
    };

    frameRef.current = requestAnimationFrame(step);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration]);

  return <span className="tabular-nums">{format(display)}</span>;
};

export const AnimatedCurrency = ({ value, maximumFractionDigits = 0 }) => (
  <AnimatedNumber
    value={value}
    format={(amount) => formatCurrency(amount, { maximumFractionDigits })}
  />
);
