import { useEffect, useState } from 'react';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Types, pauses, deletes, and cycles through phrases. */
const Typewriter = ({
  phrases,
  typeSpeed = 45,
  deleteSpeed = 25,
  pause = 1800,
}) => {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [reduced] = useState(prefersReducedMotion);

  useEffect(() => {
    if (reduced) return;
    const phrase = phrases[index];
    let delay = deleting ? deleteSpeed : typeSpeed;
    if (!deleting && text === phrase) delay = pause;

    const timer = window.setTimeout(() => {
      if (!deleting && text === phrase) {
        setDeleting(true);
      } else if (deleting && text === '') {
        setDeleting(false);
        setIndex((i) => (i + 1) % phrases.length);
      } else {
        // Array.from keeps emoji (surrogate pairs) intact
        const chars = Array.from(phrase);
        const current = Array.from(text).length;
        setText(chars.slice(0, deleting ? current - 1 : current + 1).join(''));
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [text, deleting, index, phrases, typeSpeed, deleteSpeed, pause, reduced]);

  if (reduced) return <span>{phrases[0]}</span>;

  return (
    <span>
      <span className='sr-only'>{phrases.join(', ')}</span>
      <span aria-hidden='true'>{text}</span>
      <span
        aria-hidden='true'
        className='ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-sky-200'
      />
    </span>
  );
};

export default Typewriter;
