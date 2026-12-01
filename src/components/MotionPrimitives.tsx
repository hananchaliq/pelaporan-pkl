import { animate, motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;
export const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 } as const;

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
      duration: 0.55,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, shouldReduce]);

  return <span className={`tabular-nums ${className}`}>{formatter(display)}</span>;
}

interface AnimatedProgressBarProps {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
  delay?: number;
}

export function AnimatedProgressBar({
  percent,
  barClassName = 'bg-[#064E3B]',
  trackClassName = 'bg-[#E2E8F0]',
  delay = 0.06,
}: AnimatedProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent)) / 100;
  const shouldReduce = useReducedMotion();

  return (
    <div className={`h-1.5 w-full rounded-full overflow-hidden ${trackClassName}`}>
      <motion.div
        initial={shouldReduce ? { scaleX: clamped } : { scaleX: 0 }}
        animate={{ scaleX: clamped }}
        transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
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
      transition={{ duration: 0.16, ease: 'easeOut' }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/45 sm:p-4 backdrop-blur-[2px]"
    >
      <motion.div
        initial={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} rounded-t-2xl sm:rounded-2xl border border-[#E2E8F0] bg-white shadow-xl max-h-[90dvh] flex flex-col pb-safe`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
