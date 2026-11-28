import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { FaArrowDown, FaArrowRight } from 'react-icons/fa';
import AnimatedName from './AnimatedName';
import Typewriter from './Typewriter';
import profilePicture from '../assets/images/web/P1144275.jpeg';

const ROLES = [
  'build android apps @ capital one 📱',
  'take photos around the world 📸',
  'co-directed hackutd (1100+ hackers) 🚀',
  'have a soft spot for penguins 🐧',
];

const ease = [0.22, 1, 0.36, 1];

/** Glass card that tilts toward the cursor with a moving glare. */
const TiltCard = ({ children, className = '', ...props }) => {
  const reduceMotion = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [8, -8]), {
    stiffness: 200,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-10, 10]), {
    stiffness: 200,
    damping: 20,
  });
  const glareX = useTransform(mx, (v) => `${v * 100}%`);
  const glareY = useTransform(my, (v) => `${v * 100}%`);
  const glare = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(420px circle at ${x} ${y}, rgba(255,255,255,0.14), transparent 45%)`,
  );

  return (
    <motion.div
      className={`glass relative rounded-3xl ${className}`}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      onPointerMove={(e) => {
        if (reduceMotion || e.pointerType !== 'mouse') return;
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - rect.left) / rect.width);
        my.set((e.clientY - rect.top) / rect.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5);
        my.set(0.5);
      }}
      {...props}
    >
      <motion.div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 rounded-3xl'
        style={{ background: glare }}
      />
      {children}
    </motion.div>
  );
};

/** Profile photo framed by a slowly turning aurora ring. */
const ProfilePhoto = ({ delay }) => (
  <motion.div
    className='relative order-1 flat:hidden md:order-none md:row-span-1'
    initial={{ x: -80, opacity: 0, scale: 0.9 }}
    animate={{ x: 0, opacity: 1, scale: 1 }}
    transition={{ duration: 0.9, ease, delay }}
  >
    <motion.div
      className='relative h-36 w-36 short:h-24 short:w-24 md:h-64 md:w-64'
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <div className='absolute -inset-1.5 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,#7dd3fc,#c4b5fd,#f9a8d4,#fde68a,#7dd3fc)] opacity-80 blur-[2px]' />
      <div className='absolute -inset-6 animate-spin-slow rounded-full bg-[conic-gradient(from_180deg,#7dd3fc55,#c4b5fd55,#f9a8d455,#7dd3fc55)] blur-2xl' />
      <img
        src={profilePicture}
        alt='salman jaher smiling in a suit'
        className='relative h-full w-full rounded-full border-4 border-ink-900 object-cover'
        draggable='false'
      />
    </motion.div>
  </motion.div>
);

const Homepage = ({ onNavigate, playIntro, onIntroDone }) => {
  // Remember whether *this* visit to home started with the intro. The live
  // prop flips to false in the same render the content first mounts, which
  // would otherwise disable the shared name animation and intro timings.
  const [fromIntro] = useState(playIntro);
  const [introDone, setIntroDone] = useState(!playIntro);
  const mainRef = useRef(null);

  useEffect(() => {
    const element = mainRef.current;
    if (!element) return;
    const preventScroll = (e) => e.preventDefault();
    element.addEventListener('touchmove', preventScroll, { passive: false });
    return () => element.removeEventListener('touchmove', preventScroll);
  }, []);

  const finishIntro = () => {
    if (introDone) return;
    setIntroDone(true);
    onIntroDone?.();
  };

  const d = (initial) => (fromIntro ? initial : initial * 0.4);

  const handleWheel = (event) => {
    if (!introDone) return;
    if (event.deltaY > 25) onNavigate('resume');
    else if (event.deltaX > 25) onNavigate('portfolio');
  };

  const handlePanEnd = (event, info) => {
    if (!introDone) return;
    const { offset, velocity } = info;
    if (Math.abs(offset.y) > Math.abs(offset.x)) {
      if (offset.y < -50 && Math.abs(velocity.y) > 250) onNavigate('resume');
    } else if (offset.x < -50 && Math.abs(velocity.x) > 250) {
      onNavigate('portfolio');
    }
  };

  return (
    <motion.div
      ref={mainRef}
      className='relative flex h-full w-full items-center justify-center overflow-hidden'
      onWheel={handleWheel}
      onPanEnd={handlePanEnd}
      onClick={!introDone ? finishIntro : undefined}
    >
      <AnimatePresence>
        {!introDone ? (
          <motion.div
            key='loader'
            className='absolute inset-0 flex items-center justify-center'
            exit={{ opacity: 0 }}
          >
            <AnimatedName duration={2} onAnimationComplete={finishIntro} />
          </motion.div>
        ) : (
          <motion.div
            key='content'
            className='flex h-full w-full items-center justify-center px-6 pb-24 pt-20 short:pt-16 md:pb-28 flat:pb-20 flat:pt-16'
            style={{ perspective: '1200px' }}
          >
            <div className='flex w-full max-w-4xl flex-col items-center gap-5 short:gap-3 md:grid md:grid-cols-[auto_1fr] md:items-center md:gap-x-16 md:gap-y-12 flat:flex flat:max-w-md flat:gap-3'>
              <ProfilePhoto delay={d(0.2)} />

              <TiltCard
                className='order-3 w-full max-w-md p-6 short:p-5 md:order-none md:max-w-none md:p-8 flat:p-5'
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease, delay: d(0.45) }}
              >
                <div style={{ transform: 'translateZ(40px)' }}>
                  <p className='text-[11px] font-semibold uppercase tracking-[0.25em] text-violet-300'>
                    👋 hi there!
                  </p>
                  <h2 className='mt-2 font-display text-xl font-semibold lowercase text-white md:text-2xl'>
                    i'm salman, and i
                  </h2>
                  <p className='mt-1 h-10 text-sm font-medium leading-5 text-sky-200 md:h-6 md:text-base md:leading-6'>
                    <Typewriter phrases={ROLES} />
                  </p>
                  <p className='mt-4 text-sm leading-relaxed text-gray-300 short:hidden flat:hidden'>
                    welcome to my corner of the internet! i'm an engineer at
                    capital one with a master's from ut dallas. explore around
                    to learn more about me :)
                  </p>
                </div>

                <div
                  className='mt-6 flex flex-wrap items-center gap-3 short:mt-4 short:gap-2 flat:mt-4'
                  style={{ transform: 'translateZ(30px)' }}
                >
                  <motion.button
                    type='button'
                    onClick={() => onNavigate('resume')}
                    className='group flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-200 via-violet-200 to-pink-200 px-5 py-2.5 text-sm font-semibold lowercase short:px-4 short:py-2 text-ink-950 shadow-[0_0_24px_rgba(196,181,253,0.35)]'
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    resume
                    <FaArrowDown className='transition-transform group-hover:translate-y-0.5' />
                  </motion.button>
                  <motion.button
                    type='button'
                    onClick={() => onNavigate('portfolio')}
                    className='group flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold lowercase short:px-4 short:py-2 text-white transition-colors hover:bg-white/10'
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    portfolio
                    <FaArrowRight className='transition-transform group-hover:translate-x-0.5' />
                  </motion.button>
                </div>
              </TiltCard>

              <div className='order-2 flex flex-col items-center md:order-none md:col-span-2 flat:-order-1'>
                <motion.h1
                  layoutId={fromIntro ? 'name' : undefined}
                  className='text-gradient-animated whitespace-nowrap font-display text-4xl font-bold lowercase md:text-6xl flat:text-4xl'
                  initial={fromIntro ? false : { opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, ease }}
                >
                  salman jaher
                </motion.h1>
                <motion.p
                  className='mt-2 flex items-center gap-2 text-xs lowercase text-gray-400 flat:hidden'
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: d(1) }}
                >
                  <span className='hidden md:inline'>scroll or press</span>
                  <span className='md:hidden'>
                    swipe up for resume · left for photos
                  </span>
                  <kbd className='hidden animate-float rounded border border-white/15 px-1.5 font-mono md:inline'>
                    ↓
                  </kbd>
                  <span className='hidden md:inline'>for resume ·</span>
                  <kbd className='hidden animate-float rounded border border-white/15 px-1.5 font-mono md:inline'>
                    →
                  </kbd>
                  <span className='hidden md:inline'>for photos</span>
                </motion.p>
              </div>
            </div>

            <motion.button
              type='button'
              onClick={() => onNavigate('portfolio')}
              aria-label='go to portfolio'
              className='absolute right-6 top-1/2 hidden items-center gap-2 text-xs text-white/60 transition-colors hover:text-white xl:flex'
              initial={{ opacity: 0, x: 20, y: '-50%' }}
              animate={{ opacity: 1, x: 0, y: '-50%' }}
              transition={{ duration: 0.5, delay: d(1.1) }}
            >
              <span className='rotate-180 tracking-[0.3em] [writing-mode:vertical-rl]'>
                portfolio
              </span>
              <FaArrowRight className='animate-nudge [--nx:4px] [--ny:0px]' />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Homepage;
