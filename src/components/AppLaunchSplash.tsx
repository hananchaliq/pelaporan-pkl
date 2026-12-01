import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import { EASE_OUT_EXPO } from './MotionPrimitives';

interface AppLaunchSplashProps {
  visible: boolean;
  sekolah: string;
  onComplete: () => void;
}

export function AppLaunchSplash({ visible, sekolah, onComplete }: AppLaunchSplashProps) {
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    if (!visible) return;
    const duration = shouldReduce ? 420 : 1250;
    const timer = window.setTimeout(onComplete, duration);
    return () => window.clearTimeout(timer);
  }, [visible, shouldReduce, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label="Membuka Buku Saku PKL"
          onClick={onComplete}
          initial={{ opacity: 1 }}
          exit={
            shouldReduce
              ? { opacity: 0, transition: { duration: 0.18 } }
              : {
                  opacity: 0,
                  scale: 1.03,
                  transition: { duration: 0.36, ease: EASE_OUT_EXPO },
                }
          }
          className="no-print fixed inset-0 z-50 flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#1E3A8A] px-6 text-white select-none"
        >
          {/* Architectural ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl"
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Animated Fieldbook Emblem */}
            <motion.div
              initial={shouldReduce ? { opacity: 0 } : { opacity: 0, scale: 0.82, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
              className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 p-3 ring-1 ring-white/25 backdrop-blur-sm shadow-2xl"
            >
              <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
                <rect x="8" y="8" width="48" height="48" rx="6" fill="#F8FAFC" />
                <motion.path
                  d="M8 14C8 10.6863 10.6863 8 14 8H19V56H14C10.6863 56 8 53.3137 8 50V14Z"
                  fill="#2563EB"
                  initial={shouldReduce ? { opacity: 1 } : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT_EXPO }}
                  style={{ transformOrigin: 'bottom center' }}
                />
                <motion.rect
                  x="25"
                  y="21"
                  width="23"
                  height="4.5"
                  rx="2.25"
                  fill="#1E3A8A"
                  initial={shouldReduce ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.35, delay: 0.22, ease: EASE_OUT_EXPO }}
                  style={{ transformOrigin: 'left center' }}
                />
                <motion.rect
                  x="25"
                  y="31"
                  width="23"
                  height="3.5"
                  rx="1.75"
                  fill="#94A3B8"
                  initial={shouldReduce ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.35, delay: 0.28, ease: EASE_OUT_EXPO }}
                  style={{ transformOrigin: 'left center' }}
                />
                <motion.rect
                  x="25"
                  y="40"
                  width="15"
                  height="3.5"
                  rx="1.75"
                  fill="#94A3B8"
                  initial={shouldReduce ? { scaleX: 1 } : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.35, delay: 0.34, ease: EASE_OUT_EXPO }}
                  style={{ transformOrigin: 'left center' }}
                />
                <motion.path
                  d="M42 8H50V22L46 18L42 22V8Z"
                  fill="#10B981"
                  initial={shouldReduce ? { y: 0, opacity: 1 } : { y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.36, delay: 0.36, ease: EASE_OUT_EXPO }}
                />
              </svg>
            </motion.div>

            {/* Title & Subtitle */}
            <motion.h1
              initial={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.2, ease: EASE_OUT_EXPO }}
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
            >
              Buku Saku PKL
            </motion.h1>

            <motion.p
              initial={shouldReduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3, ease: EASE_OUT_EXPO }}
              className="mt-1.5 font-mono text-xs tracking-wider text-blue-200 uppercase"
            >
              {sekolah || 'Jurnal & Pelaporan Digital'}
            </motion.p>

            {/* Sweep progress indicator */}
            <div className="mt-7 h-1 w-36 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={shouldReduce ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: shouldReduce ? 0.2 : 0.95, delay: 0.15, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: 'left center' }}
                className="h-full w-full rounded-full bg-emerald-400"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
