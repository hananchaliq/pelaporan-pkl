import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import type { MouseEvent, ReactNode } from 'react';
import { useEffect, useState } from 'react';

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;
export const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 } as const;
export const SPRING_GENTLE = { type: 'spring', duration: 0.45, bounce: 0.14 } as const;

interface AnimatedNumberProps {
  value: number;
  formatter?: (val: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  formatter = (v) => Math.round(v).toString(),
  className = '',
}: AnimatedNumberProps) {
  const shouldReduce = useReducedMotion();
  const [display, setDisplay] = useState(() => (shouldReduce ? value : 0));

  useEffect(() => {
    if (shouldReduce) {
      setDisplay(value);
      return;
    }
    const controls = animate(display, value, {
      duration: 0.65,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, shouldReduce]);

  return <span className={`tabular-nums ${className}`}>{formatter(display)}</span>;
}

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  delay?: number;
}

export function SpotlightCard({
  children,
  className = '',
  onClick,
  delay = 0,
}: SpotlightCardProps) {
  const mouseX = useMotionValue(-999);
  const mouseY = useMotionValue(-999);
  const shouldReduce = useReducedMotion();

  const background = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(30, 58, 138, 0.07), transparent 80%)`;

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (shouldReduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-999);
    mouseY.set(-999);
  };

  const Component = onClick ? motion.button : motion.div;

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      initial={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay, ease: EASE_OUT_EXPO }}
      whileHover={shouldReduce ? undefined : { y: -3 }}
      whileTap={onClick && !shouldReduce ? { scale: 0.985 } : undefined}
      className={`relative overflow-hidden ${className}`}
    >
      {!shouldReduce && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </Component>
  );
}

interface AnimatedProgressBarProps {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
  delay?: number;
}

export function AnimatedProgressBar({
  percent,
  barClassName = 'bg-[#1D4ED8]',
  trackClassName = 'bg-slate-100',
  delay = 0.08,
}: AnimatedProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent)) / 100;
  const shouldReduce = useReducedMotion();

  return (
    <div className={`h-2 w-full rounded-full overflow-hidden ${trackClassName}`}>
      <motion.div
        initial={shouldReduce ? { scaleX: clamped } : { scaleX: 0 }}
        animate={{ scaleX: clamped }}
        transition={{ duration: 0.65, delay, ease: EASE_OUT_EXPO }}
        style={{ transformOrigin: 'left center' }}
        className={`h-full w-full rounded-full ${barClassName}`}
      />
    </div>
  );
}

interface MotionModalProps {
  children: ReactNode;
  onClose: () => void;
  maxWidthClass?: string;
}

export function MotionModal({
  children,
  onClose,
  maxWidthClass = 'max-w-lg',
}: MotionModalProps) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
      onClick={onClose}
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
    >
      <motion.div
        initial={shouldReduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={shouldReduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
        transition={SPRING_SNAPPY}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} rounded-2xl border border-slate-200 bg-white shadow-2xl max-h-[90vh] flex flex-col overflow-hidden`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
