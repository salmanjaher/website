import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import {
  FaArrowLeft,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaTimes,
  FaExpand,
} from 'react-icons/fa';
import photos from '../data/photos';

const ease = [0.32, 0.72, 0, 1];
const N = photos.length;
const wrap = (i) => ((i % N) + N) % N;

const useIsMobile = () => {
  const query = '(max-width: 767px)';
  const [mobile, setMobile] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setMobile(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return mobile;
};

const swipeVariants = {
  enter: (dir) => ({
    x: dir > 0 ? '60%' : '-60%',
    opacity: 0,
    scale: 0.9,
    rotate: dir * 4,
  }),
  center: { x: 0, opacity: 1, scale: 1, rotate: 0 },
  exit: (dir) => ({
    x: dir < 0 ? '60%' : '-60%',
    opacity: 0,
    scale: 0.9,
    rotate: -dir * 4,
  }),
};

const carouselPose = (offset) => {
  if (offset === 0)
    return {
      x: '-50%',
      y: '-50%',
      scale: 1,
      zIndex: 3,
      opacity: 1,
      rotateY: 0,
      filter: 'grayscale(0%) brightness(1)',
    };
  if (offset === 1)
    return {
      x: '35%',
      y: '-50%',
      scale: 0.78,
      zIndex: 2,
      opacity: 0.75,
      rotateY: -45,
      filter: 'grayscale(80%) brightness(0.5)',
    };
  if (offset === -1)
    return {
      x: '-135%',
      y: '-50%',
      scale: 0.78,
      zIndex: 2,
      opacity: 0.75,
      rotateY: 45,
      filter: 'grayscale(80%) brightness(0.5)',
    };
  return {
    x: offset > 0 ? '110%' : '-210%',
    y: '-50%',
    zIndex: 1,
    opacity: 0,
    scale: 0.5,
    rotateY: offset > 0 ? -60 : 60,
  };
};

const ArrowButton = ({ onClick, label, children, className = '' }) => (
  <motion.button
    type='button'
    onClick={onClick}
    aria-label={label}
    className={`glass grid h-11 w-11 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white ${className}`}
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.9 }}
  >
    {children}
  </motion.button>
);

const PortfolioPage = ({ onNavigateHome }) => {
  const [[index, direction], setPage] = useState([0, 0]);
  const [lightbox, setLightbox] = useState(null); // photo index or null
  const isMobile = useIsMobile();
  const isPresent = useIsPresent(); // false while this page animates out
  const mainRef = useRef(null);
  const cardRefs = useRef([]);
  const wasOpen = useRef(false);

  useEffect(() => {
    const element = mainRef.current;
    if (!element) return;
    const preventScroll = (e) => e.preventDefault();
    element.addEventListener('touchmove', preventScroll, { passive: false });
    return () => element.removeEventListener('touchmove', preventScroll);
  }, []);

  const goTo = useCallback((next, dir) => {
    const target = wrap(next);
    setPage([target, dir]);
  }, []);

  const paginate = useCallback((dir) => goTo(index + dir, dir), [goTo, index]);

  const openLightbox = (i) => setLightbox(i);

  // leaving the page (back button, 1/2, dock) closes the lightbox so it
  // fades out instead of hanging over the next page
  useEffect(() => {
    if (!isPresent) setLightbox(null);
  }, [isPresent]);

  // while the lightbox is open, everything behind it is inert, so Tab
  // stays inside the dialog (the lightbox is portaled outside #root)
  const lightboxOpen = lightbox !== null;
  useEffect(() => {
    if (!lightboxOpen) return;
    const root = document.getElementById('root');
    if (!root) return;
    root.inert = true;
    return () => {
      root.inert = false;
    };
  }, [lightboxOpen]);

  // on close, hand focus back to the photo that's now in the middle
  useEffect(() => {
    if (lightboxOpen) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    if (!isPresent) return;
    mainRef.current
      ?.querySelector(`[data-current-photo="${index}"]`)
      ?.focus({ preventScroll: true });
  }, [lightboxOpen, isPresent, index]);

  // if a carousel card has focus when the carousel moves, keep focus on
  // the card in the middle (so Enter always opens what you're looking at)
  useEffect(() => {
    const cards = cardRefs.current;
    if (cards.includes(document.activeElement)) {
      cards[index]?.focus({ preventScroll: true });
    }
  }, [index]);

  const stepLightbox = (dir) => {
    if (lightbox === null) return;
    const next = wrap(lightbox + dir);
    setLightbox(next);
    goTo(next, dir);
  };

  // keyboard: arrows browse, enter opens, esc closes the lightbox
  // (capture phase so this runs before the app-wide shortcuts)
  useEffect(() => {
    const onKey = (e) => {
      if (!isPresent || e.metaKey || e.ctrlKey || e.altKey) return;
      let handled = true;
      if (lightbox !== null) {
        if (e.key === 'ArrowRight') stepLightbox(1);
        else if (e.key === 'ArrowLeft') stepLightbox(-1);
        else if (e.key === 'Escape') setLightbox(null);
        else handled = false;
      } else if (e.key === 'ArrowRight') paginate(1);
      else if (e.key === 'ArrowLeft') paginate(-1);
      else if (e.key === 'Enter' && e.target === document.body)
        openLightbox(index);
      else handled = false;

      if (handled) e.preventDefault();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const handleDownload = (photo) => {
    const link = document.createElement('a');
    link.href = photo.full;
    link.download = `salman-jaher-${photo.title.replace(/\s+/g, '-')}.jpeg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDragEnd = (event, info) => {
    if (info.offset.x > 50 || info.velocity.x > 400) paginate(-1);
    else if (info.offset.x < -50 || info.velocity.x < -400) paginate(1);
  };

  const handleWheel = (event) => {
    // a strong leftward trackpad swipe goes home — but never from inside the
    // lightbox (React bubbles portal events through the component tree)
    if (lightbox !== null || !event.currentTarget.contains(event.target))
      return;
    if (event.deltaX < -60 && Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
      onNavigateHome();
    }
  };

  const photo = photos[index];
  const boxPhoto = lightbox !== null ? photos[lightbox] : null;

  return (
    <div
      ref={mainRef}
      onWheel={handleWheel}
      className='relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-4 pb-24 pt-20 text-white'
    >
      <motion.button
        type='button'
        onClick={onNavigateHome}
        className='absolute left-6 top-1/2 z-30 hidden items-center gap-2 text-xs text-white/60 transition-colors hover:text-white xl:flex'
        initial={{ opacity: 0, x: -20, y: '-50%' }}
        animate={{ opacity: 1, x: 0, y: '-50%' }}
        transition={{ delay: 0.5 }}
        aria-label='back home'
      >
        <FaArrowLeft className='animate-nudge [--nx:-4px] [--ny:0px]' />
        <span className='rotate-180 tracking-[0.3em] [writing-mode:vertical-rl]'>
          home
        </span>
      </motion.button>

      {isMobile ? (
        <div className='relative flex w-full flex-1 items-center justify-center'>
          <AnimatePresence initial={false} custom={direction} mode='popLayout'>
            <motion.div
              key={index}
              className='absolute inset-0 flex items-center justify-center px-6'
              custom={direction}
              variants={swipeVariants}
              initial='enter'
              animate='center'
              exit='exit'
              transition={{ duration: 0.45, ease }}
              drag='x'
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={handleDragEnd}
            >
              <button
                type='button'
                data-current-photo={index}
                onClick={() => openLightbox(index)}
                aria-label={`view ${photo.title} full screen`}
                className='h-full max-h-[62dvh] overflow-hidden rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.6)]'
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  draggable='false'
                  className='h-full w-auto object-contain'
                />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <div
          className='relative h-[58vh] w-full'
          style={{ perspective: '1200px' }}
        >
          {photos.map((p, i) => {
            let offset = i - index;
            if (offset > N / 2) offset -= N;
            else if (offset < -N / 2) offset += N;
            const clickable = Math.abs(offset) <= 1;

            return (
              <motion.button
                key={p.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type='button'
                data-current-photo={offset === 0 ? i : undefined}
                tabIndex={clickable ? 0 : -1}
                aria-hidden={!clickable}
                aria-label={
                  offset === 0
                    ? `view ${p.title} full screen`
                    : `show ${p.title}`
                }
                className={`group absolute left-1/2 top-1/2 aspect-[3/4] h-full ${
                  clickable ? 'cursor-pointer' : 'pointer-events-none'
                }`}
                style={{ transformStyle: 'preserve-3d' }}
                initial={false}
                animate={carouselPose(offset)}
                transition={{ duration: 0.7, ease }}
                onClick={() => {
                  if (offset === 0) openLightbox(i);
                  else if (offset === 1) paginate(1);
                  else if (offset === -1) paginate(-1);
                }}
              >
                <div className='relative h-full w-full overflow-hidden rounded-2xl bg-ink-800 shadow-[0_30px_80px_rgba(0,0,0,0.6)]'>
                  <img
                    src={p.src}
                    alt={p.title}
                    draggable='false'
                    className='h-full w-full object-cover transition-transform duration-700 group-hover:scale-105'
                  />
                  {offset === 0 && (
                    <span className='absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100'>
                      <FaExpand size='0.8em' />
                    </span>
                  )}
                </div>
                {offset === 0 && (
                  <div
                    aria-hidden='true'
                    className='absolute -bottom-10 left-1/2 h-10 w-3/4 -translate-x-1/2 rounded-full bg-violet-400/30 blur-2xl'
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* caption + controls */}
      <div className='relative z-10 mt-6 flex w-full max-w-md flex-col items-center gap-3 md:mt-8'>
        <div className='flex w-full items-center justify-between gap-4'>
          <ArrowButton onClick={() => paginate(-1)} label='previous photo'>
            <FaChevronLeft />
          </ArrowButton>
          <div className='min-w-0 text-center'>
            <AnimatePresence mode='wait'>
              <motion.p
                key={photo.id}
                className='font-display text-xl font-semibold lowercase md:text-2xl'
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {photo.title} <span aria-hidden='true'>{photo.emoji}</span>
              </motion.p>
            </AnimatePresence>
            <p className='text-xs tabular-nums text-gray-400'>
              {String(index + 1).padStart(2, '0')} /{' '}
              {String(N).padStart(2, '0')}
            </p>
          </div>
          <ArrowButton onClick={() => paginate(1)} label='next photo'>
            <FaChevronRight />
          </ArrowButton>
        </div>

        <div
          className='flex items-center gap-1.5'
          role='tablist'
          aria-label='photos'
        >
          {photos.map((p, i) => (
            <button
              key={p.id}
              type='button'
              role='tab'
              aria-selected={i === index}
              aria-label={p.title}
              onClick={() => goTo(i, i > index ? 1 : -1)}
              className='group grid h-6 place-items-center px-0.5'
            >
              <motion.span
                className={`block h-1.5 rounded-full ${
                  i === index
                    ? 'bg-white'
                    : 'bg-white/25 group-hover:bg-white/50'
                }`}
                animate={{ width: i === index ? 22 : 6 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            </button>
          ))}
        </div>
        <p className='text-[11px] lowercase text-gray-500'>
          {isMobile
            ? 'swipe to explore · tap to view'
            : 'use ← → to browse · click to view'}
        </p>
      </div>

      {/* lightbox (portaled so it always sits above the header and dock) */}
      {createPortal(
        <AnimatePresence>
          {boxPhoto && (
            <motion.div
              role='dialog'
              aria-modal='true'
              aria-label={`${boxPhoto.title} photo`}
              className='fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-md'
              onClick={() => setLightbox(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className='absolute inset-x-0 top-0 flex items-center justify-between p-4 pt-[max(1rem,env(safe-area-inset-top))] md:p-6'>
                <p className='text-sm lowercase text-gray-300'>
                  {boxPhoto.title} {boxPhoto.emoji}
                  <span className='ml-2 text-xs text-gray-500'>
                    {lightbox + 1} / {N}
                  </span>
                </p>
                <button
                  type='button'
                  onClick={() => setLightbox(null)}
                  aria-label='close photo'
                  autoFocus
                  className='grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20'
                >
                  <FaTimes />
                </button>
              </div>

              <AnimatePresence mode='wait' initial={false}>
                <motion.img
                  key={boxPhoto.id}
                  src={boxPhoto.src}
                  alt={boxPhoto.title}
                  onClick={(e) => e.stopPropagation()}
                  className='max-h-[78dvh] max-w-[92vw] rounded-xl object-contain shadow-2xl'
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease }}
                  drag={isMobile ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.5}
                  onDragEnd={(e, info) => {
                    if (info.offset.x < -60) stepLightbox(1);
                    else if (info.offset.x > 60) stepLightbox(-1);
                  }}
                />
              </AnimatePresence>

              <div
                className='mt-4 flex items-center gap-3'
                onClick={(e) => e.stopPropagation()}
              >
                <ArrowButton
                  onClick={() => stepLightbox(-1)}
                  label='previous photo'
                >
                  <FaChevronLeft />
                </ArrowButton>
                <motion.button
                  type='button'
                  onClick={() => handleDownload(boxPhoto)}
                  className='flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold lowercase text-ink-950'
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <FaDownload /> want a copy?
                </motion.button>
                <ArrowButton onClick={() => stepLightbox(1)} label='next photo'>
                  <FaChevronRight />
                </ArrowButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
};

export default PortfolioPage;
