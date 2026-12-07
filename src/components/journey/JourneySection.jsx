import React, { useRef, useState, useLayoutEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { journeyStages } from '../../data/journeyStages';
import './JourneySection.scss';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const PIN_QUERY = '(min-width: 769px) and (prefers-reduced-motion: no-preference)';

export default function JourneySection() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);
  const stRef = useRef(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;

    const mm = gsap.matchMedia();

    // Desktop: vertical scroll drives a horizontal card rail
    mm.add(PIN_QUERY, () => {
      section.classList.add("is-pinned");
      setPinned(true);
      const cards = gsap.utils.toArray('.jh-card', track);
      const distance = () => Math.max(0, track.scrollWidth - viewportRef.current.clientWidth);

      const rail = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
            // the card nearest the viewport centre is the active one
            const mid = window.innerWidth / 2;
            let best = 0;
            let bestD = Infinity;
            cards.forEach((c, i) => {
              const r = c.getBoundingClientRect();
              const d = Math.abs(r.left + r.width / 2 - mid);
              if (d < bestD) { bestD = d; best = i; }
            });
            setActive((a) => (a === best ? a : best));
          },
        },
      });
      stRef.current = rail.scrollTrigger;

      // Intro: headline slides left and fades as the rail starts moving
      gsap.to('.jh-intro-inner', {
        xPercent: -18,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: {
          trigger: '.jh-intro',
          containerAnimation: rail,
          start: 'left left',
          end: 'right left',
          scrub: true,
        },
      });

      cards.forEach((card) => {
        const shell = card.querySelector('.jh-card-shell');
        const img = card.querySelector('.jh-card-img');
        const lines = card.querySelectorAll('[data-line]');
        const num = card.querySelector('.jh-card-num');

        // Card swings in from the right edge: tilted, lowered, smaller → settled
        gsap.fromTo(
          shell,
          { rotate: 6, yPercent: 8, scale: 0.88, transformOrigin: '0% 100%' },
          {
            rotate: 0,
            yPercent: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: rail,
              start: 'left right',
              end: 'left 45%',
              scrub: true,
            },
          }
        );

        // Image wipes open from the bottom while the card travels in
        gsap.fromTo(
          card.querySelector('.jh-card-media'),
          { clipPath: 'inset(100% 0% 0% 0% round 18px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 18px)',
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: rail,
              start: 'left 95%',
              end: 'left 50%',
              scrub: true,
            },
          }
        );

        // Image drifts inside its frame across the whole journey (parallax)
        gsap.fromTo(
          img,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: rail,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );

        // Outline number counter-drifts for depth
        gsap.fromTo(
          num,
          { xPercent: 40 },
          {
            xPercent: -40,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              containerAnimation: rail,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );

        // Text lines rise once the card has landed
        gsap.fromTo(
          lines,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'expo.out',
            stagger: 0.07,
            scrollTrigger: {
              trigger: card,
              containerAnimation: rail,
              start: 'left 62%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // End panel rises in
      gsap.fromTo(
        '.jh-end-inner',
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.jh-end',
            containerAnimation: rail,
            start: 'left right',
            end: 'left 60%',
            scrub: true,
          },
        }
      );

      return () => {
        section.classList.remove("is-pinned");
        setPinned(false);
        stRef.current = null;
      };
    }, section);

    return () => mm.revert();
  }, []);

  // 3D tilt + glare on the card under the pointer (fine pointers only)
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const onMove = (e) => {
      const tilt = e.target.closest?.('.jh-card-tilt');
      if (!tilt) return;
      const r = tilt.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      tilt.style.setProperty('--ry', `${(nx - 0.5) * 10}deg`);
      tilt.style.setProperty('--rx', `${(0.5 - ny) * 8}deg`);
      tilt.style.setProperty('--gx', `${nx * 100}%`);
      tilt.style.setProperty('--gy', `${ny * 100}%`);
    };
    const onOut = (e) => {
      const tilt = e.target.closest?.('.jh-card-tilt');
      if (!tilt || tilt.contains(e.relatedTarget)) return;
      tilt.style.setProperty('--ry', '0deg');
      tilt.style.setProperty('--rx', '0deg');
    };
    track.addEventListener('pointermove', onMove);
    track.addEventListener('pointerout', onOut);
    return () => {
      track.removeEventListener('pointermove', onMove);
      track.removeEventListener('pointerout', onOut);
    };
  }, []);

  // Swipe mode (mobile / reduced motion): native scroll drives the HUD
  useLayoutEffect(() => {
    if (pinned) return undefined;
    const vp = viewportRef.current;
    if (!vp) return undefined;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = vp.scrollWidth - vp.clientWidth;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? vp.scrollLeft / max : 0})`;
      const mid = vp.getBoundingClientRect().left + vp.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      vp.querySelectorAll('.jh-card').forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      setActive((a) => (a === best ? a : best));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    vp.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      vp.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pinned]);

  // Jump to a pillar from the HUD dots
  const goTo = (idx) => {
    const card = trackRef.current?.querySelectorAll('.jh-card')[idx];
    if (!card) return;
    const st = stRef.current;
    if (st) {
      const vw = viewportRef.current.clientWidth;
      const distance = Math.max(1, trackRef.current.scrollWidth - vw);
      const x = Math.min(Math.max(card.offsetLeft + card.offsetWidth / 2 - vw / 2, 0), distance);
      window.scrollTo({ top: st.start + (x / distance) * (st.end - st.start), behavior: 'smooth' });
    } else {
      card.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  const total = journeyStages.length;

  return (
    <section
      className={`jh-section ${pinned ? 'is-pinned' : ''}`}
      ref={sectionRef}
      aria-label="MurtiHub Institutional Pillars"
    >
      <div className="jh-bg-grid" aria-hidden="true" />

      <div className="jh-viewport" ref={viewportRef}>
        <div className="jh-track" ref={trackRef}>
          {/* Intro panel */}
          <div className="jh-intro">
            <div className="jh-intro-inner">
              <span className="jh-eyebrow">Our Pillars</span>
              <h2 className="jh-intro-title">
                Four Pillars.
                <br />
                <em>One Promise.</em>
              </h2>
              <p className="jh-intro-copy">
                The principles behind every system we build: from the people we partner with to the
                impact that outlasts the code.
              </p>
              <span className="jh-intro-hint" aria-hidden="true">
                <span className="jh-hint-line" />
                {pinned ? 'Scroll to explore' : 'Swipe to explore'}
              </span>
            </div>
          </div>

          {/* Pillar cards */}
          {journeyStages.map((st, idx) => (
            <article
              key={st.number}
              className={`jh-card ${idx === active ? 'is-active' : ''}`}
              aria-label={`${st.number} ${st.title}`}
            >
              <div className="jh-card-shell">
                <div className="jh-card-tilt">
                  <div className="jh-card-media">
                    <img
                      src={st.image}
                      alt=""
                      className="jh-card-img"
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                    <span className="jh-card-shade" aria-hidden="true" />
                    <span className="jh-card-chip">
                      <i aria-hidden="true" /> Pillar {st.number}
                    </span>
                    <span className="jh-card-num" aria-hidden="true">{st.number}</span>
                  </div>

                  <div className="jh-card-body">
                    <div className="jh-mask"><span className="jh-card-focus" data-line>{st.focus}</span></div>
                    <div className="jh-mask jh-mask-title"><h3 className="jh-card-title" data-line>{st.title}</h3></div>
                    <div className="jh-mask"><span className="jh-card-sub" data-line>{st.subtitle}</span></div>
                    <div className="jh-mask"><p className="jh-card-desc" data-line>{st.description}</p></div>
                    <div className="jh-mask jh-mask-quote">
                      <span className="jh-card-quote" data-line>“{st.accentPhrase}”</span>
                    </div>
                  </div>

                  <span className="jh-card-glare" aria-hidden="true" />
                </div>
              </div>
            </article>
          ))}

          {/* End panel */}
          <div className="jh-end">
            <div className="jh-end-inner">
              <span className="jh-end-kicker">Building a</span>
              <p className="jh-end-title">
                More Human <em>Tomorrow.</em>
              </p>
              <Link to="/about" className="jh-end-cta">
                <span>Read Institutional Philosophy</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* HUD: counter, dots, progress */}
      <div className="jh-hud">
        <div className="jh-counter" aria-live="polite">
          <span className="jh-counter-cur">
            <span className="jh-odo" style={{ transform: `translateY(-${active}em)` }}>
              {journeyStages.map((st) => (
                <span key={st.number}>{st.number}</span>
              ))}
            </span>
          </span>
          <span className="jh-counter-sep">/</span>
          <span className="jh-counter-total">{String(total).padStart(2, '0')}</span>
          <span className="jh-counter-name">{journeyStages[active]?.title}</span>
        </div>

        <div className="jh-progress" aria-hidden="true">
          <span className="jh-progress-fill" ref={barRef} />
        </div>

        <nav className="jh-dots" aria-label="Pillars">
          {journeyStages.map((st, idx) => (
            <button
              key={st.number}
              type="button"
              className={`jh-dot ${idx === active ? 'is-active' : ''}`}
              onClick={() => goTo(idx)}
              aria-label={`Go to ${st.title}`}
              aria-current={idx === active ? 'true' : undefined}
            >
              <span>{st.title}</span>
              <ArrowUpRight size={12} aria-hidden="true" />
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
