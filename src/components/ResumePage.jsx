import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  FaArrowUp,
  FaBriefcase,
  FaDownload,
  FaFlask,
  FaGraduationCap,
  FaTools,
  FaUsers,
} from 'react-icons/fa';
import resumeData from '../data/resumeData.js';

const RESUME_URL = `${import.meta.env.BASE_URL}Salman_Jaher_Resume.pdf`;
const ease = [0.22, 1, 0.36, 1];

const Card = ({ title, Icon, children, className = '', delay = 0 }) => (
  <motion.section
    className={`glass rounded-3xl p-6 transition-colors hover:border-white/20 ${className}`}
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.6, ease, delay }}
  >
    <h2 className='mb-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-gray-400'>
      <Icon aria-hidden='true' className='text-violet-300/80' />
      {title}
    </h2>
    {children}
  </motion.section>
);

const SkillChips = ({ items }) => (
  <div className='flex flex-wrap gap-1.5'>
    {items.map((skill, i) => (
      <motion.span
        key={skill}
        className='chip cursor-default hover:border-violet-300/40 hover:bg-violet-300/10 hover:text-white'
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{
          opacity: 1,
          scale: 1,
          transition: { delay: 0.15 + i * 0.02 },
        }}
        viewport={{ once: true }}
        transition={{ duration: 0.15 }}
        whileHover={{ y: -2 }}
      >
        {skill}
      </motion.span>
    ))}
  </div>
);

const split = (list) => list.split(',').map((s) => s.trim());

const ResumePage = ({ onNavigateHome }) => {
  const scrollRef = useRef(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const pullUp = useRef(0);

  // Wheel up past the top (a little extra pull) goes home.
  const handleWheel = (event) => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop <= 0 && event.deltaY < 0) {
      pullUp.current += -event.deltaY;
      if (pullUp.current > 120) {
        pullUp.current = 0;
        onNavigateHome();
      }
    } else {
      pullUp.current = 0;
    }
  };

  const handleKeyDown = (event) => {
    const el = scrollRef.current;
    if (event.key === 'ArrowUp' && el && el.scrollTop <= 0) {
      event.preventDefault();
      onNavigateHome();
    }
  };

  useEffect(() => {
    scrollRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className='relative h-full w-full'>
      <motion.div
        aria-hidden='true'
        className='absolute inset-x-0 top-0 z-40 h-1 origin-left bg-gradient-to-r from-sky-400 via-violet-400 to-pink-400'
        style={{ scaleX: progress }}
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-x-0 top-0 z-30 h-24 bg-gradient-to-b from-ink-900 via-ink-900/70 to-transparent'
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-x-0 bottom-0 z-30 h-24 bg-gradient-to-t from-ink-900 via-ink-900/60 to-transparent'
      />

      <div
        ref={scrollRef}
        tabIndex={-1}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
        className='h-full w-full overflow-y-auto overscroll-contain text-white outline-none'
      >
        <div className='mx-auto w-full max-w-7xl px-5 pb-36 pt-28 md:px-12 lg:px-16'>
          {/* header */}
          <motion.header
            className='flex flex-col gap-6 md:flex-row md:items-end md:justify-between'
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.3 }}
          >
            <div>
              <button
                type='button'
                onClick={onNavigateHome}
                className='mb-4 flex items-center gap-2 text-xs lowercase text-gray-400 transition-colors hover:text-white'
              >
                <FaArrowUp className='animate-nudge [--ny:-3px]' /> back home
              </button>
              <h1 className='font-display text-4xl font-bold lowercase md:text-6xl'>
                <span className='text-gradient-animated'>resume</span>
              </h1>
              <p className='mt-2 text-sm text-gray-400'>
                android engineer @ capital one · new york, ny
              </p>
            </div>
            <motion.a
              href={RESUME_URL}
              download
              className='flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-sky-200 via-violet-200 to-pink-200 px-5 py-2.5 text-sm font-semibold lowercase text-ink-950 shadow-[0_0_24px_rgba(196,181,253,0.35)]'
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FaDownload /> want a copy?
            </motion.a>
          </motion.header>

          <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-4'>
            <div className='flex flex-col gap-6 lg:col-span-1'>
              <Card title={resumeData.education.title} Icon={FaGraduationCap}>
                <div className='space-y-5'>
                  {resumeData.education.entries.map((edu) => (
                    <div key={edu.degree}>
                      <p className='font-semibold leading-snug text-white'>
                        {edu.degree}
                      </p>
                      <p className='mt-0.5 text-sm italic text-gray-300'>
                        {edu.university}
                      </p>
                      <div className='mt-2 flex flex-wrap items-center gap-2'>
                        <span className='text-xs text-gray-400'>
                          {edu.date}
                        </span>
                        <span className='chip border-emerald-300/20 bg-emerald-300/10 text-emerald-200'>
                          {edu.gpa}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
              <Card title={resumeData.skills.title} Icon={FaTools} delay={0.05}>
                <p className='mb-2 text-xs font-semibold lowercase text-gray-400'>
                  languages
                </p>
                <SkillChips items={split(resumeData.skills.languages)} />
                <p className='mb-2 mt-5 text-xs font-semibold lowercase text-gray-400'>
                  frameworks & tools
                </p>
                <SkillChips items={split(resumeData.skills.tools)} />
              </Card>
            </div>

            <Card
              title={resumeData.experience.title}
              Icon={FaBriefcase}
              className='lg:col-span-2'
              delay={0.1}
            >
              <ol className='relative ml-2 border-l border-white/10'>
                {resumeData.experience.entries.map((exp, i) => {
                  const current = /present/i.test(exp.date);
                  return (
                    <motion.li
                      key={`${exp.role}-${exp.date}`}
                      className='relative pb-8 pl-7 last:pb-0'
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.5, ease, delay: i * 0.05 }}
                    >
                      <span
                        aria-hidden='true'
                        className={`absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-ink-900 ${
                          current
                            ? 'bg-gradient-to-br from-sky-300 to-violet-300 shadow-[0_0_12px_rgba(125,211,252,0.8)]'
                            : 'bg-gray-500'
                        }`}
                      />
                      {current && (
                        <span
                          aria-hidden='true'
                          className='absolute -left-[7px] top-1.5 h-3.5 w-3.5 animate-ping rounded-full bg-sky-300/60'
                        />
                      )}
                      <div className='flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between'>
                        <div>
                          <p className='flex items-center gap-2 font-semibold text-white'>
                            {exp.role}
                            {current && (
                              <span className='rounded-full bg-sky-300/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-200'>
                                now
                              </span>
                            )}
                          </p>
                          <p className='text-sm italic text-gray-300'>
                            {exp.company} · {exp.location}
                          </p>
                        </div>
                        <p className='shrink-0 text-xs text-gray-400'>
                          {exp.date}
                        </p>
                      </div>
                      <ul className='mt-3 space-y-2'>
                        {exp.points.map((point) => (
                          <li
                            key={point}
                            className='relative pl-4 text-sm leading-relaxed text-gray-300 before:absolute before:left-0 before:top-[0.6em] before:h-1 before:w-1 before:rounded-full before:bg-violet-300/70'
                          >
                            {point}
                          </li>
                        ))}
                      </ul>
                    </motion.li>
                  );
                })}
              </ol>
            </Card>

            <div className='flex flex-col gap-6 lg:col-span-1'>
              <Card
                title={resumeData.projects.title}
                Icon={FaFlask}
                delay={0.15}
              >
                <div className='space-y-5'>
                  {resumeData.projects.entries.map((proj) => (
                    <div key={proj.name}>
                      <p className='font-semibold text-white'>{proj.name}</p>
                      <p className='mt-0.5 text-xs text-violet-200/80'>
                        {proj.tech}
                      </p>
                      <p className='mt-2 text-sm leading-relaxed text-gray-300'>
                        {proj.description}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
              <Card
                title={resumeData.activities.title}
                Icon={FaUsers}
                delay={0.2}
              >
                {resumeData.activities.entries.map((act) => (
                  <div key={act.organization}>
                    <p className='font-semibold text-white'>
                      {act.organization}
                    </p>
                    <p className='text-sm italic text-gray-300'>
                      {act.role} · {act.date}
                    </p>
                    <p className='mt-2 text-sm leading-relaxed text-gray-300'>
                      {act.description}
                    </p>
                  </div>
                ))}
              </Card>
            </div>
          </div>

          <div className='mt-12 flex flex-col items-center gap-2 text-center'>
            <p className='text-sm lowercase text-gray-400'>
              thanks for reading!
            </p>
            <button
              type='button'
              onClick={() =>
                scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
              }
              className='text-xs lowercase text-gray-500 underline-offset-4 transition hover:text-white hover:underline'
            >
              back to top
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumePage;
