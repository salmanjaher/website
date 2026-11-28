import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FaGithub,
  FaLinkedin,
  FaInstagram,
  FaCamera,
  FaEnvelope,
} from 'react-icons/fa';

export const EMAIL = 'salmanjaher1@gmail.com';

const LINKS = [
  { href: 'https://github.com/salmanjaher', label: 'github', Icon: FaGithub },
  {
    href: 'https://linkedin.com/in/salmanjaher',
    label: 'linkedin',
    Icon: FaLinkedin,
  },
  {
    href: 'https://instagram.com/salmanjaher',
    label: 'instagram',
    Icon: FaInstagram,
  },
  {
    href: 'https://instagram.com/salman.shoots',
    label: 'photo instagram',
    Icon: FaCamera,
  },
];

const Tooltip = ({ show, children }) => (
  <AnimatePresence>
    {show && (
      <motion.span
        role='tooltip'
        initial={{ opacity: 0, x: '50%', y: -4 }}
        animate={{ opacity: 1, x: '50%', y: 0 }}
        exit={{ opacity: 0, x: '50%', y: -4 }}
        className='pointer-events-none absolute right-1/2 top-full mt-2 whitespace-nowrap rounded-md bg-white px-2 py-1 text-[11px] font-medium text-ink-950 shadow-lg'
      >
        {children}
      </motion.span>
    )}
  </AnimatePresence>
);

const IconLink = ({ children, label, ...props }) => {
  const [hover, setHover] = useState(false);
  return (
    <span
      className='relative'
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <motion.a
        aria-label={label}
        className='grid h-9 w-9 place-items-center rounded-xl text-gray-300 transition-colors hover:bg-white/10 hover:text-white'
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.9 }}
        {...props}
      >
        {children}
      </motion.a>
      <Tooltip show={hover}>{label}</Tooltip>
    </span>
  );
};

const Socials = () => {
  const [copied, setCopied] = useState(false);
  const [emailHover, setEmailHover] = useState(false);
  const copiedTimer = useRef(null);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const copyEmail = (e) => {
    e.preventDefault();
    const done = () => {
      setCopied(true);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
    };
    const fallback = () => {
      window.location.href = `mailto:${EMAIL}`;
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done, fallback);
    } else {
      fallback();
    }
  };

  return (
    <nav
      aria-label='social links'
      className='glass flex items-center gap-0.5 rounded-2xl p-1'
    >
      {LINKS.map(({ href, label, Icon }) => (
        <IconLink
          key={href}
          href={href}
          label={label}
          target='_blank'
          rel='noopener noreferrer'
        >
          <Icon size='1.15em' />
        </IconLink>
      ))}
      <span
        className='relative'
        onPointerEnter={(e) => e.pointerType === 'mouse' && setEmailHover(true)}
        onPointerLeave={() => setEmailHover(false)}
      >
        <motion.a
          href={`mailto:${EMAIL}`}
          onClick={copyEmail}
          aria-label={`copy email address ${EMAIL}`}
          className='grid h-9 w-9 place-items-center rounded-xl text-gray-300 transition-colors hover:bg-white/10 hover:text-white'
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.9 }}
        >
          <FaEnvelope size='1.1em' />
        </motion.a>
        <Tooltip show={copied || emailHover}>
          {copied ? 'copied!' : 'copy email'}
        </Tooltip>
        <span className='sr-only' role='status' aria-live='polite'>
          {copied ? 'email address copied to clipboard' : ''}
        </span>
      </span>
    </nav>
  );
};

export default Socials;
