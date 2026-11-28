import { motion } from 'framer-motion';
import { SECTIONS } from '../data/sections';

/** Floating bottom navigation, always reachable by thumb or keyboard. */
const NavDock = ({ section, onNavigate }) => (
  <nav
    aria-label='sections'
    className='glass flex items-center gap-0.5 rounded-full p-1.5 sm:gap-1'
  >
    {SECTIONS.map(({ id, label, Icon, key }) => {
      const active = section === id;
      return (
        <motion.button
          key={id}
          type='button'
          onClick={() => onNavigate(id)}
          aria-current={active ? 'page' : undefined}
          aria-keyshortcuts={key}
          title={`${label} (${key})`}
          className={`relative flex items-center gap-1.5 rounded-full px-3 py-2 text-sm sm:gap-2 sm:px-4 lowercase transition-colors ${
            active ? 'text-ink-950' : 'text-gray-300 hover:text-white'
          }`}
          whileTap={{ scale: 0.92 }}
        >
          {active && (
            <motion.span
              layoutId='dock-pill'
              className='absolute inset-0 rounded-full bg-gradient-to-r from-sky-200 via-violet-200 to-pink-200'
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            />
          )}
          <Icon className='relative' aria-hidden='true' />
          <span className='relative font-medium'>{label}</span>
        </motion.button>
      );
    })}
  </nav>
);

export default NavDock;
