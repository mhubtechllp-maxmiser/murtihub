import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import './ProjectsBioscope.scss';

// Bioscope hero: project screenshots ride a curved film reel that turns on
// its own; scrolling the page cranks it faster, like the handle of an old
// bioscope. Panels are placed on the inside of a cylinder, so the frames at
// the edges swing towards the viewer.

const VISIBLE = 82; // frames further round than this are out of view
const SPEED = 5; // idle turn, degrees per second

const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;

export default function ProjectsBioscope({ projects = [] }) {
  const stageRef = useRef(null);
  const frameRefs = useRef([]);

  const withImages = projects.filter((p) => p && p.image);
  // fill the whole reel by repeating the projects a whole number of times,
  // so the same shot never sits next to itself at the seam
  const len = withImages.length;
  const slots = len ? len * Math.max(1, Math.round(17 / len)) : 0;
  const STEP = slots ? 360 / slots : 20; // degrees between frames
  const reel = withImages.length ? Array.from({ length: slots }, (_, i) => withImages[i % withImages.length]) : [];

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !reel.length) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let spin = 0;
    let boost = 0; // extra speed from scrolling, decays
    let hover = false;
    let last = performance.now();
    let lastY = window.scrollY;
    let raf = 0;

    const place = () => {
      const w = stage.offsetWidth;
      const fw = parseFloat(getComputedStyle(stage).getPropertyValue('--fw')) || 220;
      const radius = (fw * 1.14) / ((STEP * Math.PI) / 180);
      // bow the reel less on narrow screens so it still fits
      const depth = Math.min(1, w / 1200) * 0.9;
      frameRefs.current.forEach((el, i) => {
        if (!el) return;
        const a = wrap(i * STEP - spin);
        const abs = Math.abs(a);
        if (abs > VISIBLE) {
          el.style.visibility = 'hidden';
          return;
        }
        const rad = (a * Math.PI) / 180;
        const x = Math.sin(rad) * radius;
        const z = (1 - Math.cos(rad)) * radius * depth;
        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(-a * depth).toFixed(2)}deg)`;
        el.style.opacity = String(Math.max(0, Math.min(1, (VISIBLE - abs) / 22)));
        el.style.setProperty('--shade', (Math.min(abs, 70) / 70).toFixed(3));
      });
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const base = reduce ? 0 : hover ? SPEED * 0.25 : SPEED;
      spin += (base + boost) * dt;
      boost *= Math.pow(0.04, dt);
      place();
      raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (!reduce) boost = Math.max(-160, Math.min(160, boost + dy * 1.6));
    };
    const onEnter = () => (hover = true);
    const onLeave = () => (hover = false);

    // only animate while the hero is on screen
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(stage);

    place();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', place);
    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', place);
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [slots, len, STEP]);

  return (
    <section className="bio-hero">
      <div className="bio-grain" aria-hidden="true" />
      <div className="bio-vignette" aria-hidden="true" />

      <div className="container bio-top">
        <nav className="bio-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">Projects</span>
        </nav>
      </div>

      <h1 className="bio-title">
        <span className="bio-title-line">Our Published</span>
        <span className="bio-title-line bio-title-accent">Work</span>
      </h1>

      {reel.length > 0 && (
        <div className="bio-stage" ref={stageRef}>
          <div className="bio-reel">
            {reel.map((p, i) => (
              <figure className="bio-frame" key={`${p.id || p.slug}-${i}`} ref={(el) => (frameRefs.current[i] = el)}>
                <span className="bio-shot">
                  <img
                    src={p.image}
                    alt={i < withImages.length ? p.title || p.name : ''}
                    loading={i < 6 ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable="false"
                  />
                </span>
                <figcaption className="bio-cap" aria-hidden="true">
                  <span>{p.title || p.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      )}

    </section>
  );
}
