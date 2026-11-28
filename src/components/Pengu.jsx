import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
} from 'framer-motion';

const PENGU_SRC = `${import.meta.env.BASE_URL}pengu.png`;

const random = (min, max) => min + Math.random() * (max - min);

/**
 * Ambient detail: every so often a little penguin waddles along the bottom
 * of the screen. Poke it and it hops and hurries off. Purely decorative.
 */
const Pengu = ({ enabled }) => {
  const [run, setRun] = useState(null);
  const [startled, setStartled] = useState(false);
  const x = useMotionValue(-100);
  const controls = useRef(null);
  const visits = useRef(0);

  // schedule appearances (rare, and never with reduced motion)
  useEffect(() => {
    if (!enabled || run) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const delay =
      visits.current === 0 ? random(20000, 30000) : random(60000, 120000);
    const timer = window.setTimeout(() => {
      visits.current += 1;
      setStartled(false);
      setRun({ id: visits.current, dir: Math.random() > 0.5 ? 1 : -1 });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [enabled, run]);

  // waddle across
  useEffect(() => {
    if (!run) return;
    const width = window.innerWidth;
    const from = run.dir === 1 ? -70 : width + 20;
    const to = run.dir === 1 ? width + 20 : -70;
    x.set(from);
    controls.current = animate(x, to, {
      duration: Math.max(9, width / 110),
      ease: 'linear',
      onComplete: () => setRun(null),
    });
    return () => controls.current?.stop();
  }, [run, x]);

  const onPoke = () => {
    if (!run || startled) return;
    setStartled(true);
    controls.current?.stop();
    const width = window.innerWidth;
    const to = run.dir === 1 ? width + 20 : -70;
    const remaining = Math.abs(to - x.get());
    controls.current = animate(x, to, {
      duration: Math.max(0.6, remaining / 900),
      ease: 'easeIn',
      delay: 0.25,
      onComplete: () => setRun(null),
    });
  };

  return (
    <AnimatePresence>
      {run && (
        <motion.div
          key={run.id}
          aria-hidden='true'
          className='pointer-events-none fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-0 z-40'
          style={{ x }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.9 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
        >
          <motion.div
            onPointerDown={onPoke}
            className='pointer-events-auto h-10 w-10 cursor-pointer'
            animate={
              startled
                ? { y: [0, -22, 0], rotate: 0 }
                : { y: [0, -3, 0], rotate: [-6, 6, -6] }
            }
            transition={
              startled
                ? { duration: 0.35, ease: 'easeOut' }
                : { duration: 0.7, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <img
              src={PENGU_SRC}
              alt=''
              draggable='false'
              className='h-full w-full rounded-full opacity-90 shadow-[0_0_18px_rgba(196,181,253,0.35)]'
              style={{ transform: run.dir === -1 ? 'scaleX(-1)' : undefined }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Pengu;
