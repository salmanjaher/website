import { motion } from 'framer-motion';

/** Intro: the name "fills in" letter by letter like a loading bar. */
const AnimatedName = ({ onAnimationComplete, duration = 2 }) => {
  const letters = 'salman jaher'.split('');
  return (
    <div className='flex flex-col items-center gap-6'>
      <motion.div
        layoutId='name'
        className='relative font-display text-4xl font-bold min-[360px]:text-5xl md:text-7xl'
      >
        <span className='whitespace-nowrap lowercase text-white/15'>
          salman jaher
        </span>
        <span className='absolute inset-0 flex whitespace-nowrap lowercase'>
          {letters.map((letter, i) => (
            <motion.span
              key={i}
              className='text-gradient-animated'
              initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{
                delay: (i / letters.length) * duration * 0.75,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              onAnimationComplete={
                i === letters.length - 1
                  ? () => window.setTimeout(onAnimationComplete, duration * 250)
                  : undefined
              }
            >
              {letter === ' ' ? ' ' : letter}
            </motion.span>
          ))}
        </span>
      </motion.div>
      <motion.div
        className='h-1 w-40 overflow-hidden rounded-full bg-white/10'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className='h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-pink-400'
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration, ease: 'easeInOut' }}
        />
      </motion.div>
      <motion.p
        className='text-xs lowercase tracking-widest text-gray-500'
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ delay: 0.6 }}
      >
        loading world · click to skip
      </motion.p>
    </div>
  );
};

export default AnimatedName;
