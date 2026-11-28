import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

// Each section sits somewhere in a shared "world"; the background drifts
// with it so moving between pages feels like moving through space.
const PARALLAX = {
  home: { x: 0, y: 0 },
  resume: { x: 0, y: -60 },
  portfolio: { x: -60, y: 0 },
};

const Aurora = ({ section, party }) => (
  <motion.div
    aria-hidden='true'
    className='absolute -inset-[10%]'
    animate={PARALLAX[section] ?? PARALLAX.home}
    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    style={{
      filter: party ? 'hue-rotate(0deg) saturate(1.6)' : undefined,
      animation: party ? 'party-hue 6s linear' : undefined,
    }}
  >
    <div className='absolute left-[5%] top-[10%] h-[45vmax] w-[45vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.28),transparent_65%)] blur-2xl' />
    <div
      className='absolute right-[0%] top-[30%] h-[40vmax] w-[40vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.2),transparent_65%)] blur-2xl'
      style={{ animationDelay: '-7s', animationDuration: '26s' }}
    />
    <div
      className='absolute bottom-[0%] left-[30%] h-[38vmax] w-[38vmax] animate-aurora rounded-full bg-[radial-gradient(circle,rgba(236,72,153,0.14),transparent_65%)] blur-2xl'
      style={{ animationDelay: '-14s', animationDuration: '30s' }}
    />
  </motion.div>
);

/** Constellation particles that react to the cursor and sparkle on click. */
const Particles = ({ section, party }) => {
  const canvasRef = useRef(null);
  const sectionRef = useRef(section);
  const partyRef = useRef(party);

  useEffect(() => {
    partyRef.current = party;
  }, [party]);

  useEffect(() => {
    sectionRef.current = section;
  }, [section]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -9999, y: -9999, active: false };
    const offset = { x: 0, y: 0 };
    let width = 0;
    let height = 0;
    let points = [];
    let sparks = [];
    let frame = null;
    let meteors = [];
    let nextMeteor = 4000 + Math.random() * 6000;

    const seed = () => {
      const count = Math.min(90, Math.floor((width * height) / 16000));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 0.4,
        depth: Math.random() * 0.8 + 0.2,
        twinkle: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const draw = (time = 0) => {
      ctx.clearRect(0, 0, width, height);

      // ease toward the parallax target for the current section
      const target = PARALLAX[sectionRef.current] ?? PARALLAX.home;
      offset.x += (target.x * 2 - offset.x) * 0.04;
      offset.y += (target.y * 2 - offset.y) * 0.04;

      for (const p of points) {
        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (mouse.active) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 120 && dist > 0) {
              const force = (120 - dist) / 120;
              p.x += (dx / dist) * force * 1.2;
              p.y += (dy / dist) * force * 1.2;
            }
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;
        }
        p.sx = p.x + offset.x * p.depth;
        p.sy = p.y + offset.y * p.depth;
      }

      // links between nearby stars
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < 110) {
            ctx.strokeStyle = `rgba(196, 181, 253, ${(1 - dist / 110) * 0.12})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
        // links to the cursor
        if (mouse.active) {
          const dist = Math.hypot(a.sx - mouse.x, a.sy - mouse.y);
          if (dist < 170) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - dist / 170) * 0.35})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      for (const p of points) {
        const alpha = 0.45 + Math.sin(time / 900 + p.twinkle) * 0.25;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * p.depth + 0.1})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // shooting stars: a quiet one every so often, a shower during the easter egg
      // during the easter egg, don't wait out a long quiet-meteor timer
      if (partyRef.current && nextMeteor - time > 250) nextMeteor = time;
      if (!reduceMotion && time > nextMeteor) {
        const fromLeft = Math.random() > 0.5;
        const angle = ((20 + Math.random() * 20) * Math.PI) / 180;
        const speed = 9 + Math.random() * 6;
        meteors.push({
          x: fromLeft
            ? Math.random() * width * 0.6
            : width * 0.4 + Math.random() * width * 0.6,
          y: Math.random() * height * 0.35,
          vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
          vy: Math.sin(angle) * speed,
          length: 90 + Math.random() * 70,
          life: 55 + Math.random() * 20,
          max: 75,
        });
        nextMeteor =
          time +
          (partyRef.current
            ? 90 + Math.random() * 160
            : 7000 + Math.random() * 9000);
      }
      meteors = meteors.filter((m) => m.life > 0);
      for (const m of meteors) {
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 1;
        const speed = Math.hypot(m.vx, m.vy);
        const tailX = m.x - (m.vx / speed) * m.length;
        const tailY = m.y - (m.vy / speed) * m.length;
        const fade =
          Math.min(1, m.life / 25) * Math.min(1, (m.max - m.life) / 8 + 0.2);
        const gradient = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${0.85 * fade})`);
        gradient.addColorStop(0.3, `rgba(196, 181, 253, ${0.35 * fade})`);
        gradient.addColorStop(1, 'rgba(125, 211, 252, 0)');
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }

      // click sparkles
      sparks = sparks.filter((s) => s.life > 0);
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= 1;
        ctx.fillStyle = `hsla(${s.hue}, 90%, 80%, ${s.life / 40})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (s.life / 40) + 0.3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = e.pointerType === 'mouse';
    };
    const onLeave = () => {
      mouse.active = false;
    };
    const onDown = (e) => {
      if (reduceMotion) return;
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
        const speed = 2 + Math.random() * 2.5;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.5 + Math.random() * 1.5,
          hue: 190 + Math.random() * 140,
          life: 40,
        });
      }
    };
    const onVisibility = () => {
      if (document.hidden) {
        if (frame) cancelAnimationFrame(frame);
        frame = null;
      } else if (!reduceMotion && !frame) {
        frame = requestAnimationFrame(draw);
      }
    };

    // with reduced motion there's no frame loop, so repaint the static
    // starfield after a resize (resizing a canvas clears it)
    const onResize = () => {
      resize();
      if (reduceMotion) draw();
    };

    resize();
    draw();
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className='absolute inset-0 h-full w-full' />;
};

/** Soft glow that trails the mouse on desktop. */
const Spotlight = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      el.style.opacity = '1';
      el.style.background = `radial-gradient(500px circle at ${e.clientX}px ${e.clientY}px, rgba(139, 92, 246, 0.10), transparent 60%)`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  return (
    <div
      ref={ref}
      className='absolute inset-0 opacity-0 transition-opacity duration-700'
    />
  );
};

const Background = ({ section, party }) => (
  <div
    aria-hidden='true'
    className='pointer-events-none fixed inset-0 -z-0 overflow-hidden bg-[radial-gradient(ellipse_at_top,#141b3a_0%,#0b1020_55%,#070a17_100%)]'
  >
    <Aurora section={section} party={party} />
    <Particles section={section} party={party} />
    <Spotlight />
  </div>
);

export default Background;
