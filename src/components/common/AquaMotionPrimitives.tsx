import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ============================================================================
   1. Motion Primitives — SlidingNumber
   ============================================================================ */
function SlidingDigit({ digit, reduced }: { digit: string; reduced: boolean }) {
  const num = Number(digit);
  if (Number.isNaN(num) || reduced) {
    return <span className="inline-block">{digit}</span>;
  }
  return (
    <span className="relative inline-flex h-[1.15em] w-[0.64em] overflow-hidden align-baseline">
      <motion.span
        animate={{ y: `${-num * 10}%` }}
        transition={{ type: 'spring', stiffness: 290, damping: 27, mass: 0.7 }}
        className="flex flex-col leading-[1.15em]"
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="flex h-[1.15em] items-center justify-center">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function SlidingNumber({
  value,
  className = '',
}: {
  value: string | number;
  className?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const str = String(value);
  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`}>
      {str.split('').map((ch, idx) => (
        <SlidingDigit key={`${idx}-${ch === '.' ? 'dot' : 'd'}`} digit={ch} reduced={prefersReducedMotion} />
      ))}
    </span>
  );
}

/* ============================================================================
   2. Cult UI — FluidHeightContainer (Family Drawer height morph + blur fade)
   ============================================================================ */
export function FluidHeightContainer({
  contentKey,
  children,
  className = '',
}: {
  contentKey: string;
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const innerRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number | 'auto'>('auto');

  useEffect(() => {
    if (prefersReducedMotion) return;
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const next = Math.ceil(entry.contentRect.height);
        if (next > 0) setMeasuredHeight(next);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [contentKey, prefersReducedMotion]);

  return (
    <motion.div
      animate={prefersReducedMotion ? undefined : { height: measuredHeight }}
      transition={{ type: 'spring', stiffness: 330, damping: 32 }}
      className={`overflow-hidden ${className}`}
    >
      <div ref={innerRef}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={contentKey}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(3px)', y: 5 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, filter: 'blur(0px)', y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, filter: 'blur(3px)', y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0.08 : 0.2, ease: EASE_OUT_EXPO }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ============================================================================
   3. React Bits — ElasticSlider (rubber-band edge stretch)
   ============================================================================ */
export function ElasticSlider({
  value,
  min,
  max,
  step = 0.5,
  onChange,
  ariaLabel,
  className = '',
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const overflow = useMotionValue(0);
  const springOverflow = useSpring(overflow, { stiffness: 360, damping: 24 });
  const scaleX = useTransform(springOverflow, [-40, 0, 40], [1.05, 1, 1.05]);
  const translateX = useTransform(springOverflow, [-40, 0, 40], [-6, 0, 6]);
  const dragging = useRef(false);

  const snap = (raw: number) => {
    const clamped = Math.min(max, Math.max(min, raw));
    const stepped = Math.round((clamped - min) / step) * step + min;
    return Number(stepped.toFixed(2));
  };

  const updateFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = (clientX - rect.left) / rect.width;
    if (ratio < 0) {
      if (!prefersReducedMotion) overflow.set(Math.max(-40, (clientX - rect.left) * 0.35));
      onChange(min);
    } else if (ratio > 1) {
      if (!prefersReducedMotion) overflow.set(Math.min(40, (clientX - rect.right) * 0.35));
      onChange(max);
    } else {
      overflow.set(0);
      onChange(snap(min + ratio * (max - min)));
    }
  };

  const pct = Math.min(100, Math.max(6, ((value - min) / (max - min || 1)) * 100));

  return (
    <motion.div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      style={prefersReducedMotion ? undefined : { scaleX, x: translateX }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          onChange(snap(value + step));
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          onChange(snap(value - step));
        }
      }}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={() => {
        dragging.current = false;
        overflow.set(0);
      }}
      onPointerCancel={() => {
        dragging.current = false;
        overflow.set(0);
      }}
      className={`relative flex h-7 cursor-ew-resize select-none touch-none items-center rounded-full bg-[#162A33]/[0.06] px-1 outline-none focus-visible:ring-2 focus-visible:ring-[#0EA5E9]/40 ${className}`}
    >
      <div
        className="h-5 rounded-full bg-gradient-to-r from-[#7DD3FC] to-[#162A33] transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
    </motion.div>
  );
}

/* ============================================================================
   4. React Bits / Motion Primitives — MagneticWrapper
   ============================================================================ */
export function MagneticWrapper({
  children,
  strength = 0.22,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 280, damping: 20 });
  const sy = useSpring(y, { stiffness: 280, damping: 20 });

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
