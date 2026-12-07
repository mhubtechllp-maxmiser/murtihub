import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  CalendarDays,
  CirclePlay,
  Code2,
  Layers,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import NeuralGlobe from './neuralGlobe';
import './HomeHero.scss';

gsap.registerPlugin(ScrollTrigger);

const EMBLEM_SRC = '/images/hero/mh-emblem.webp';

const FEATURES = [
  { label: 'End-to-End Development', Icon: Layers },
  { label: 'Scalable Architecture', Icon: Code2 },
  { label: 'Enterprise-Grade Security', Icon: ShieldCheck },
  { label: 'Long-Term Partnership', Icon: Zap },
];

// Deterministic particle field (no randomness → no layout/hydration drift).
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 7) % 78,
  size: 1 + ((i * 7) % 3) * 0.6,
  delay: -((i * 1.7) % 12),
  duration: 12 + ((i * 5) % 9),
  lite: i % 2 === 0,
}));

// Geometry of the stage SVGs (viewBox 0 0 600 600, centre 300,300).
const ORBIT = { cx: 300, cy: 300, rx: 300, ry: 78, tilt: -16 };
const orbitPath = `M ${ORBIT.cx - ORBIT.rx} ${ORBIT.cy} A ${ORBIT.rx} ${ORBIT.ry} 0 1 0 ${ORBIT.cx + ORBIT.rx} ${ORBIT.cy} A ${ORBIT.rx} ${ORBIT.ry} 0 1 0 ${ORBIT.cx - ORBIT.rx} ${ORBIT.cy}`;

function OrbitLayer({ half }) {
  // half: 'back' renders the upper half of the ellipse (behind the logo),
  // 'front' renders the lower half (in front of the logo).
  const clipId = `hh-orbit-clip-${half}`;
  const gradId = `hh-orbit-grad-${half}`;
  return (
    <svg className={`hh-orbit hh-orbit--${half}`} viewBox="-20 0 640 600" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
          {half === 'back' ? (
            <rect x="-40" y="0" width="680" height={ORBIT.cy} />
          ) : (
            <rect x="-40" y={ORBIT.cy} width="680" height={600 - ORBIT.cy} />
          )}
        </clipPath>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b82f6" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#60a5fa" stopOpacity="0.35" />
          <stop offset="1" stopColor="#93c5fd" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <g transform={`rotate(${ORBIT.tilt} ${ORBIT.cx} ${ORBIT.cy})`}>
        <g clipPath={`url(#${clipId})`}>
          <path d={orbitPath} className="hh-orbit-track" stroke={`url(#${gradId})`} pathLength="1000" />
          <path d={orbitPath} className="hh-orbit-glow" pathLength="1000" />
          <path d={orbitPath} className="hh-orbit-arc" pathLength="1000" />
          <circle r="4" className="hh-orbit-dot">
            <animateMotion dur="20s" repeatCount="indefinite" path={orbitPath} />
          </circle>
          <circle r="12" className="hh-orbit-dot-halo">
            <animateMotion dur="20s" repeatCount="indefinite" path={orbitPath} />
          </circle>
        </g>
      </g>
    </svg>
  );
}

export default function HomeHero() {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const ringsRef = useRef(null);
  const orbitBackRef = useRef(null);
  const orbitFrontRef = useRef(null);
  const ambientRef = useRef(null);
  const reflectionRef = useRef(null);
  const globeBackRef = useRef(null);
  const globeFrontRef = useRef(null);
  const globeFrontWrapRef = useRef(null);
  const hitRef = useRef(null);
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  // ── Entrance timeline + scroll exit ─────────────────────────────
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hh-bg', { opacity: 0, duration: 1.4, ease: 'power1.out' }, 0)
        // Platform lights up from its centre toward the outer edges.
        .fromTo(
          '.hh-platform',
          { opacity: 0, clipPath: 'inset(-40% 50% -60% 50%)' },
          { opacity: 1, clipPath: 'inset(-40% 0% -60% 0%)', duration: 1.0, ease: 'power2.inOut', clearProps: 'clipPath' },
          0
        )
        .from('.hh-floor-grid', { opacity: 0, duration: 1.2 }, 0.2)
        .from('.hh-logo-entrance', { opacity: 0, scale: 0.86, y: 46, duration: 1.1, ease: 'power2.out' }, 0.5)
        .from('.hh-rings-inner', { opacity: 0, scale: 0.9, rotate: -40, duration: 1.2 }, 0.75)
        .from('.hh-globe--front', { opacity: 0, scale: 0.9, duration: 1.2 }, 0.75)
        .from('.hh-orbit', { opacity: 0, scale: 0.94, duration: 1.0, stagger: 0.1 }, 0.95)
        .from('.hh-title-line', { opacity: 0, y: 26, duration: 0.8, stagger: 0.1 }, 0.25)
        .from('.hh-desc, .hh-accent', { opacity: 0, y: 16, duration: 0.7, stagger: 0.08 }, 0.65)
        .from('.hh-cta', { opacity: 0, x: 22, duration: 0.7, stagger: 0.1 }, 0.7)
        .from('.hh-feature', { opacity: 0, y: 14, duration: 0.6, stagger: 0.08 }, 1.3);

      // Scroll exit: glow dims and the visual sinks slightly. Scrubbed, never pinned.
      gsap.timeline({
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.6 },
      })
        .to('.hh-stage-scroll', { yPercent: 12, ease: 'none' }, 0)
        .to('.hh-glow-dim', { opacity: 0.25, ease: 'none' }, 0);
    }, root);

    return () => ctx.revert();
  }, []);

  // ── Interactive globe, idle 3D motion, cursor parallax ──────────
  // One rAF loop drives everything and stops whenever the hero is off-screen.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const lowPower =
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
      window.innerWidth < 768;
    if (lowPower) root.classList.add('is-lite');

    let globe = null;
    try {
      if (globeBackRef.current && globeFrontRef.current && globeBackRef.current.getContext('2d')) {
        globe = new NeuralGlobe(globeBackRef.current, globeFrontRef.current, { lite: lowPower });
      }
    } catch {
      globe = null; // Canvas unavailable: static SVG ring + logo remain.
    }
    if (globe) root.classList.add('has-globe');

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let rafId = 0;
    let visible = true;
    let last = performance.now();
    let t = 0;

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;

      // Idle oscillation + cursor + globe spin momentum, clamped to ±12° / ±5°.
      const spinTilt = globe ? globe.velY * 900 : 0;
      const idleY = Math.sin((t * Math.PI * 2) / 14) * 8;
      const idleX = Math.sin((t * Math.PI * 2) / 9) * 2.5;
      const rotY = Math.max(-12, Math.min(12, idleY + current.x * 6 + spinTilt));
      const rotX = Math.max(-5, Math.min(5, idleX - current.y * 4));

      if (tiltRef.current) {
        tiltRef.current.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }
      const ringT = `translate3d(${(current.x * 8).toFixed(2)}px, ${(current.y * 6).toFixed(2)}px, 0)`;
      if (ringsRef.current) ringsRef.current.style.transform = ringT;
      if (globeFrontWrapRef.current) globeFrontWrapRef.current.style.transform = ringT;
      const orbitT = `translate3d(${(current.x * 16).toFixed(2)}px, ${(current.y * 11).toFixed(2)}px, 0)`;
      if (orbitBackRef.current) orbitBackRef.current.style.transform = orbitT;
      if (orbitFrontRef.current) orbitFrontRef.current.style.transform = orbitT;
      if (ambientRef.current) {
        ambientRef.current.style.transform = `translate3d(${(current.x * 28).toFixed(2)}px, ${(current.y * 18).toFixed(2)}px, 0)`;
      }
      if (reflectionRef.current) {
        reflectionRef.current.style.transform = `translate3d(${(-current.x * 10).toFixed(2)}px, 0, 0) scaleY(-1) skewX(${(-rotY * 0.6).toFixed(2)}deg)`;
      }
      if (globe) {
        globe.setLean(current.x, current.y);
        globe.update(dt, t);
        globe.draw();
      }
      rafId = requestAnimationFrame(frame);
    };

    const startLoop = () => {
      if (rafId || reduce.matches) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    };
    const stopLoop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    };

    // Reduced motion: render one static frame of the globe.
    const drawStatic = () => {
      if (!globe) return;
      globe.update(0, 0);
      globe.draw();
    };

    const setPaused = (paused) => {
      root.classList.toggle('is-paused', paused);
      root.querySelectorAll('svg.hh-orbit').forEach((svg) => {
        try {
          if (paused) svg.pauseAnimations();
          else svg.unpauseAnimations();
        } catch {
          /* SMIL unsupported: nothing to pause */
        }
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        setPaused(!visible);
        if (visible) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    io.observe(root);

    const ro = new ResizeObserver(() => {
      if (!globe) return;
      globe.resize();
      if (reduce.matches) drawStatic();
    });
    if (globeBackRef.current) ro.observe(globeBackRef.current);

    // Pointer → canvas-space coordinates (canvas is the globe's own box).
    const toCanvas = (e) => {
      const rect = globeBackRef.current.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onMove = (e) => {
      const rect = root.getBoundingClientRect();
      target.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      target.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (globe && e.pointerType === 'mouse') globe.setPointer(toCanvas(e));
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      globe?.setPointer(null);
    };
    const parallax = finePointer && !lowPower;
    if (parallax) {
      root.addEventListener('pointermove', onMove, { passive: true });
      root.addEventListener('pointerleave', onLeave);
    } else if (globe && finePointer) {
      root.addEventListener('pointermove', onMove, { passive: true });
      root.addEventListener('pointerleave', onLeave);
    }

    // Drag to spin (with inertia); a tap/click without drag sends a pulse.
    const hit = hitRef.current;
    const drag = { active: false, id: null, x: 0, y: 0, moved: 0 };
    const onDown = (e) => {
      if (!globe) return;
      drag.active = true;
      drag.id = e.pointerId;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved = 0;
      try {
        hit.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already released */
      }
      root.classList.add('is-dragging');
    };
    const onDragMove = (e) => {
      if (!drag.active || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      globe.spin(dx, dy);
    };
    const onUp = (e) => {
      if (!drag.active || e.pointerId !== drag.id) return;
      drag.active = false;
      root.classList.remove('is-dragging');
      if (drag.moved < 6) {
        const p = toCanvas(e);
        globe.pulse(p.x, p.y);
        if (!reduce.matches) {
          gsap.fromTo(
            '.hh-logo-burst',
            { scale: 1 },
            { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' }
          );
          gsap.fromTo(
            '.hh-platform-burst',
            { opacity: 0.9, scale: 0.5 },
            { opacity: 0, scale: 1.7, duration: 1.1, ease: 'power2.out', overwrite: 'auto' }
          );
          gsap.fromTo(
            '.hh-logo-flare',
            { opacity: 0.9 },
            { opacity: 0, duration: 0.9, ease: 'power2.out', overwrite: 'auto' }
          );
        } else {
          drawStatic();
        }
      }
    };
    if (hit && globe) {
      hit.addEventListener('pointerdown', onDown);
      hit.addEventListener('pointermove', onDragMove);
      hit.addEventListener('pointerup', onUp);
      hit.addEventListener('pointercancel', onUp);
    }

    const onReduceChange = () => {
      if (reduce.matches) {
        stopLoop();
        drawStatic();
      } else if (visible) startLoop();
    };
    reduce.addEventListener?.('change', onReduceChange);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else if (visible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    if (reduce.matches) drawStatic();
    else startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      if (hit) {
        hit.removeEventListener('pointerdown', onDown);
        hit.removeEventListener('pointermove', onDragMove);
        hit.removeEventListener('pointerup', onUp);
        hit.removeEventListener('pointercancel', onUp);
      }
      reduce.removeEventListener?.('change', onReduceChange);
      document.removeEventListener('visibilitychange', onVisibility);
      root.classList.remove('has-globe', 'is-lite', 'is-dragging');
      globe = null;
    };
  }, []);

  // ── Video modal (existing intro video) ──────────────────────────
  useEffect(() => {
    if (!isVideoOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsVideoOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isVideoOpen]);

  return (
    <section className="hh-root" ref={rootRef} aria-labelledby="hh-title">
      {/* Background atmosphere */}
      <div className="hh-bg" aria-hidden="true">
        <div className="hh-ambient hh-glow-dim" ref={ambientRef} />
        <div className="hh-vignette" />
      </div>

      <div className="hh-container">
        <div className="hh-grid">
          {/* Left — content */}
          <div className="hh-content">
            <h1 id="hh-title" className="hh-title">
              <span className="hh-title-line">Digital Solutions</span>{' '}
              <span className="hh-title-line">That Create</span>{' '}
              <span className="hh-title-line">
                Real <em className="hh-title-accent">Impact.</em>
              </span>
            </h1>
            <p className="hh-desc">
              We build scalable systems, high-performance applications, and future-ready products
              that help businesses grow, innovate and lead.
            </p>
            <div className="hh-accent" aria-hidden="true">
              <span className="hh-accent-line" />
              <span className="hh-accent-ticks">///</span>
            </div>
          </div>

          {/* Centre — animated logo installation */}
          <div className="hh-stage-wrap" aria-hidden="true">
            <div className="hh-stage-scroll">
              <div className="hh-stage" ref={stageRef}>
                <div className="hh-floor hh-glow-dim">
                  <div className="hh-floor-grid" />
                </div>

                {/* Outer architectural ring (clockwise) */}
                <div className="hh-rings" ref={ringsRef}>
                  <div className="hh-rings-inner">
                    <canvas ref={globeBackRef} className="hh-globe hh-globe--back" />
                    <svg className="hh-ring-svg" viewBox="0 0 600 600" focusable="false">
                      <defs>
                        <linearGradient id="hh-ring-grad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0" stopColor="#fde7c8" stopOpacity="0.95" />
                          <stop offset="0.22" stopColor="#60a5fa" stopOpacity="0.9" />
                          <stop offset="0.6" stopColor="#1d4ed8" stopOpacity="0.35" />
                          <stop offset="1" stopColor="#93c5fd" stopOpacity="0.85" />
                        </linearGradient>
                        <radialGradient id="hh-sphere-grad" cx="0.5" cy="0.5" r="0.5">
                          <stop offset="0.62" stopColor="#0b1d4a" stopOpacity="0" />
                          <stop offset="0.9" stopColor="#1d4ed8" stopOpacity="0.14" />
                          <stop offset="1" stopColor="#60a5fa" stopOpacity="0.28" />
                        </radialGradient>
                      </defs>
                      <circle cx="300" cy="300" r="262" fill="url(#hh-sphere-grad)" stroke="none" className="hh-ring-sphere" />
                      <circle cx="300" cy="300" r="262" className="hh-ring-halo" />
                      <circle cx="300" cy="300" r="262" className="hh-ring-main" stroke="url(#hh-ring-grad)" />
                      <circle cx="300" cy="300" r="250" className="hh-ring-ticks" />
                      <circle cx="300" cy="300" r="276" className="hh-ring-hair" />
                      <path d="M 64 210 A 262 262 0 0 1 250 43" className="hh-ring-arc-glow" />
                      <path d="M 64 210 A 262 262 0 0 1 250 43" className="hh-ring-arc" />
                      <path d="M 548 385 A 262 262 0 0 1 440 521" className="hh-ring-arc hh-ring-arc--dim" />
                    </svg>
                  </div>
                </div>

                <div className="hh-orbit-wrap hh-orbit-wrap--back" ref={orbitBackRef}>
                  <OrbitLayer half="back" />
                </div>

                {/* Platform */}
                <div className="hh-platform">
                  <div className="hh-platform-tier hh-platform-tier--3" />
                  <div className="hh-platform-tier hh-platform-tier--2" />
                  <div className="hh-platform-tier hh-platform-tier--1" />
                  <div className="hh-platform-core" />
                  <div className="hh-platform-pulse" />
                  <div className="hh-platform-pulse hh-platform-pulse--late" />
                  <div className="hh-platform-burst" />
                  <img
                    ref={reflectionRef}
                    className="hh-reflection"
                    src={EMBLEM_SRC}
                    alt=""
                    width="800"
                    height="832"
                    decoding="async"
                  />
                </div>

                {/* Logo */}
                <div className="hh-logo-entrance">
                  <div className="hh-logo-burst">
                  <div className="hh-logo-flare" />
                  <div className="hh-logo-float">
                    <div className="hh-logo-tilt" ref={tiltRef}>
                      <img className="hh-logo-depth" src={EMBLEM_SRC} alt="" width="800" height="832" decoding="async" />
                      <img
                        className="hh-logo-img"
                        src={EMBLEM_SRC}
                        alt=""
                        width="800"
                        height="832"
                        fetchpriority="high"
                        decoding="async"
                      />
                      <div className="hh-logo-sweep" />
                    </div>
                  </div>
                  </div>
                </div>

                {/* Front hemisphere of the globe (in front of the logo) */}
                <div className="hh-globe-front-wrap" ref={globeFrontWrapRef}>
                  <canvas ref={globeFrontRef} className="hh-globe hh-globe--front" />
                </div>

                <div className="hh-orbit-wrap hh-orbit-wrap--front" ref={orbitFrontRef}>
                  <OrbitLayer half="front" />
                </div>

                <div className="hh-particles">
                  {PARTICLES.map((p, i) => (
                    <span
                      key={i}
                      className={`hh-particle ${p.lite ? '' : 'hh-particle--full'}`}
                      style={{
                        left: `${p.left}%`,
                        top: `${p.top}%`,
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        animationDelay: `${p.delay}s`,
                        animationDuration: `${p.duration}s`,
                      }}
                    />
                  ))}
                </div>
                <div className="hh-hit" ref={hitRef} />
              </div>
            </div>
          </div>

          {/* Right — CTAs */}
          <div className="hh-ctas">
            <Link to="/contact" className="hh-cta hh-cta--primary">
              <ArrowUpRight size={26} strokeWidth={1.8} aria-hidden="true" className="hh-cta-icon" />
              <span>Start a Project</span>
            </Link>
            <button type="button" className="hh-cta" onClick={() => setIsVideoOpen(true)}>
              <CirclePlay size={30} strokeWidth={1.5} aria-hidden="true" className="hh-cta-icon" />
              <span>Watch Our Work</span>
            </button>
            <Link to="/contact" className="hh-cta">
              <CalendarDays size={28} strokeWidth={1.5} aria-hidden="true" className="hh-cta-icon" />
              <span>Schedule a Consultation</span>
            </Link>
          </div>
        </div>

        {/* Feature strip */}
        <ul className="hh-features">
          {FEATURES.map(({ label, Icon }) => (
            <li key={label} className="hh-feature">
              <Icon size={30} strokeWidth={1.5} aria-hidden="true" className="hh-feature-icon" />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </div>

      {isVideoOpen &&
        createPortal(
          <div
            className="hh-video-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="MurtiHub showreel"
            onClick={() => setIsVideoOpen(false)}
          >
            <div className="hh-video-modal-container" onClick={(e) => e.stopPropagation()}>
              <div className="hh-video-modal-header">
                <div className="hh-video-modal-tag">
                  <span className="hh-video-modal-tag-dot" aria-hidden="true" />
                  <span className="hh-video-modal-tag-text">MurtiHub &bull; Our Work</span>
                </div>
                <button
                  type="button"
                  className="hh-video-modal-close"
                  onClick={() => setIsVideoOpen(false)}
                  aria-label="Close video"
                  autoFocus
                >
                  <X size={20} />
                </button>
              </div>
              <div className="hh-video-player-frame">
                <video className="hh-video-player" src="/intro.mp4" controls autoPlay playsInline>
                  Your browser does not support HTML5 video.
                </video>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
