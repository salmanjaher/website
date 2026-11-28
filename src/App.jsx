import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import Homepage from './components/Homepage';
import ResumePage from './components/ResumePage';
import PortfolioPage from './components/PortfolioPage';
import Background from './components/Background';
import NavDock from './components/NavDock';
import { SECTIONS } from './data/sections';
import Socials from './components/Socials';
import Pengu from './components/Pengu';

// Where each section lives in the "world" — transitions slide accordingly.
const POSITION = { home: [0, 0], resume: [0, 1], portfolio: [1, 0] };
const TITLES = {
  home: 'salman jaher',
  resume: 'resume · salman jaher',
  portfolio: 'portfolio · salman jaher',
};
const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];
const INTRO_KEY = 'sj-intro-seen';

const sectionFromHash = () => {
  const id = window.location.hash.replace(/^#\/?/, '');
  return POSITION[id] ? id : 'home';
};

const readSession = (key) => {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeSession = (key, value) => {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
};

const pageVariants = {
  initial: ([dx, dy]) => ({
    x: `${dx * 100}%`,
    y: `${dy * 100}%`,
    opacity: 0.3,
    scale: 0.96,
  }),
  animate: { x: 0, y: 0, opacity: 1, scale: 1 },
  exit: ([dx, dy]) => ({
    x: `${-dx * 100}%`,
    y: `${-dy * 100}%`,
    opacity: 0.3,
    scale: 0.96,
  }),
};

const pageTransition = { duration: 0.7, ease: [0.65, 0, 0.35, 1] };

const Site = () => {
  const [section, setSection] = useState(sectionFromHash);
  const [delta, setDelta] = useState([0, 0]);
  const [introPlaying, setIntroPlaying] = useState(
    () => sectionFromHash() === 'home' && !readSession(INTRO_KEY),
  );
  const [party, setParty] = useState(false);
  const sectionRef = useRef(section);
  const lastNav = useRef(0);
  const konamiIndex = useRef(0);

  const navigate = useCallback((to, { push = true, force = false } = {}) => {
    const from = sectionRef.current;
    if (to === from || !POSITION[to]) return false;
    const now = Date.now();
    if (!force && now - lastNav.current < 750) return false;
    lastNav.current = now;

    setDelta([
      POSITION[to][0] - POSITION[from][0],
      POSITION[to][1] - POSITION[from][1],
    ]);
    sectionRef.current = to;
    setSection(to);

    if (push) {
      const url =
        to === 'home'
          ? window.location.pathname + window.location.search
          : `#/${to}`;
      window.history.pushState({ section: to }, '', url);
    }
    return true;
  }, []);

  // browser back / forward
  useEffect(() => {
    const onPop = () =>
      navigate(sectionFromHash(), { push: false, force: true });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [navigate]);

  // per-section side effects
  useEffect(() => {
    document.title = TITLES[section];
  }, [section]);

  useEffect(() => {
    if (!introPlaying) writeSession(INTRO_KEY, '1');
  }, [introPlaying]);

  // hidden easter egg: the konami code sets off a meteor shower
  const startParty = useCallback(() => {
    setParty(true);
    window.setTimeout(() => setParty(false), 6000);
  }, []);

  // global keyboard controls (pages handle their own keys first and
  // call preventDefault when they've used one)
  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

      // konami tracking runs regardless of what else the key does
      if (key === KONAMI[konamiIndex.current]) {
        konamiIndex.current += 1;
        if (konamiIndex.current === KONAMI.length) {
          konamiIndex.current = 0;
          startParty();
        }
      } else {
        konamiIndex.current = key === KONAMI[0] ? 1 : 0;
      }

      if (e.defaultPrevented || introPlaying) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const current = sectionRef.current;
      // once someone is clearly typing the konami code (↑ ↑ …), let the
      // arrows be part of the code instead of switching sections
      const typingCode = konamiIndex.current > 2 && key.startsWith('Arrow');
      if (typingCode) return;
      let to = null;
      const shortcut = SECTIONS.find((s) => s.key === key);
      if (shortcut) to = shortcut.id;
      else if (key === 'Escape' && current !== 'home') to = 'home';
      else if (current === 'home' && key === 'ArrowDown') to = 'resume';
      else if (current === 'home' && key === 'ArrowRight') to = 'portfolio';

      if (to && navigate(to)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, introPlaying, startParty]);

  const goHome = useCallback(() => navigate('home'), [navigate]);

  return (
    <>
      <Background section={section} party={party} />

      <main className='relative h-[100dvh] w-full overflow-hidden'>
        <AnimatePresence initial={false} custom={delta}>
          <motion.div
            key={section}
            className='absolute inset-0'
            custom={delta}
            variants={pageVariants}
            initial='initial'
            animate='animate'
            exit='exit'
            transition={pageTransition}
          >
            {section === 'home' && (
              <Homepage
                playIntro={introPlaying}
                onIntroDone={() => setIntroPlaying(false)}
                onNavigate={navigate}
              />
            )}
            {section === 'resume' && <ResumePage onNavigateHome={goHome} />}
            {section === 'portfolio' && (
              <PortfolioPage onNavigateHome={goHome} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {!introPlaying && (
          <>
            <motion.header
              key='top'
              className='pointer-events-none fixed inset-x-0 top-0 z-50 flex items-start justify-between gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] md:px-6 md:pt-6'
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <div className='pointer-events-auto'>
                <motion.button
                  type='button'
                  onClick={() => navigate('home')}
                  aria-label='salman jaher — home'
                  className='glass flex items-center gap-2 rounded-2xl p-1.5 transition-colors hover:bg-white/10'
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <img
                    src={`${import.meta.env.BASE_URL}pengu.png`}
                    alt=''
                    className='h-8 w-8 rounded-xl'
                  />
                  <AnimatePresence initial={false}>
                    {section !== 'home' && (
                      <motion.span
                        key='wordmark'
                        className='hidden overflow-hidden whitespace-nowrap pr-2 font-display text-sm font-semibold lowercase text-white sm:block'
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 'auto', opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                      >
                        salman jaher
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </div>
              <div className='pointer-events-auto'>
                <Socials />
              </div>
            </motion.header>
            <motion.div
              key='dock'
              className='pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-2 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-4 md:pb-6'
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.55 }}
            >
              <div className='pointer-events-auto'>
                <NavDock section={section} onNavigate={navigate} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <Pengu enabled={!introPlaying} />
    </>
  );
};

const App = () => (
  <MotionConfig reducedMotion='user'>
    <Site />
  </MotionConfig>
);

export default App;
