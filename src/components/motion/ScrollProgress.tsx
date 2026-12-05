import { motion, useReducedMotion, useScroll } from 'motion/react';

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const reduced = useReducedMotion();

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="fixed left-0 right-0 top-0 z-[80] h-[2px] origin-left bg-[var(--zh-accent-bright)]"
      style={{ scaleX: scrollYProgress }}
    />
  );
}
