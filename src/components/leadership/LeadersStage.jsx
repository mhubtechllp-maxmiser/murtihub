import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './LeadersStage.scss';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// "Aperture" leadership showcase.
// Desktop: the section locks; scrolling opens each portrait through an iris,
// the name rises letter by letter, the bio comes into focus and the quote is
// "read" word by word. Moving on, the portrait swings away like a door and
// the next leader's aperture opens. Elsewhere it is a normal reveal-on-scroll.

const SEG = 3; // timeline length per leader

// split text into words, each word into letter spans (words never break)
function Letters({ text }) {
  return String(text)
    .split(' ')
    .map((word, wi, arr) => (
      <span className="lx-word" key={wi}>
        {[...word].map((ch, ci) => (
          <span className="lx-char" key={ci}>
            {ch}
          </span>
        ))}
        {wi < arr.length - 1 && <span className="lx-char lx-space"> </span>}
      </span>
    ));
}

export default function LeadersStage({ leaders = [] }) {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const railRef = useRef(null);
  const n = leaders.length;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !n) return undefined;
    const mm = gsap.matchMedia();

    // ── Desktop: locked, scroll-scrubbed sequence ───────────────────────────
    mm.add('(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)', () => {
      root.classList.add('is-pinned');
      const slides = gsap.utils.toArray('.lx-slide', root);
      const names = gsap.utils.toArray('.lx-bgname span', root);

      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: () => `+=${window.innerHeight * 1.7 * n}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const rail = railRef.current;
            if (!rail) return;
            rail.style.setProperty('--p', self.progress.toFixed(3));
            const active = Math.min(n - 1, Math.floor((self.progress * tl.duration()) / SEG));
            rail.dataset.active = String(active);
          },
        },
      });

      slides.forEach((slide, i) => {
        const q = gsap.utils.selector(slide);
        const t = i * SEG;
        gsap.set(slide, { autoAlpha: 0 });

        // ── enter ──
        tl.set(slide, { autoAlpha: 1 }, t)
          .fromTo(q('.lx-photo'), { clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(80% at 50% 55%)', duration: 1.1, ease: 'power2.inOut' }, t)
          .fromTo(q('.lx-photo img'), { scale: 1.5, filter: 'grayscale(1) brightness(0.6)' }, { scale: 1.04, filter: 'grayscale(0) brightness(1)', duration: 1.4 }, t)
          .fromTo(q('.lx-ring'), { scale: 0.4, rotate: -120, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1.2, stagger: 0.12 }, t)
          .fromTo(q('.lx-num'), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6 }, t + 0.5)
          .fromTo(q('.lx-badge'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, t + 0.8)
          .fromTo(q('.lx-role'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power2.inOut' }, t + 0.25)
          .fromTo(q('.lx-name .lx-char'), { yPercent: 120, rotateX: -90, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.5, stagger: 0.018 }, t + 0.3)
          .fromTo(q('.lx-bio p'), { y: 30, opacity: 0, filter: 'blur(10px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, stagger: 0.18 }, t + 0.7)
          .fromTo(q('.lx-quote'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.5, ease: 'power2.inOut' }, t + 1.1)
          // the quote is "read" word by word
          .fromTo(q('.lx-quote-word'), { opacity: 0.12 }, { opacity: 1, duration: 0.1, stagger: { amount: 1, ease: 'none' }, ease: 'none' }, t + 1.3)
          .fromTo(q('.lx-quote footer'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.4 }, t + 2.2);

        if (names[i]) {
          tl.fromTo(names[i], { xPercent: 18, opacity: 0 }, { xPercent: -8, opacity: 1, duration: SEG, ease: 'none' }, t);
        }

        // ── exit (all but the last) ──
        if (i < n - 1) {
          const out = t + SEG - 0.55;
          tl.to(q('.lx-portrait'), { rotateY: -78, xPercent: -18, opacity: 0, duration: 0.9, ease: 'power2.in' }, out)
            .to(q('.lx-name .lx-char'), { yPercent: -120, opacity: 0, duration: 0.4, stagger: 0.01, ease: 'power2.in' }, out)
            .to(q('.lx-role, .lx-bio p, .lx-quote'), { y: -40, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power2.in' }, out + 0.05)
            .set(slide, { autoAlpha: 0 }, out + 0.95);
          if (names[i]) tl.to(names[i], { opacity: 0, duration: 0.4 }, out + 0.3);
        }
      });
      tl.to({}, { duration: 0.6 }); // rest on the last leader

      return () => root.classList.remove('is-pinned');
    });

    // ── Tablet / mobile / reduced height: reveal each leader as it scrolls in ──
    mm.add('(max-width: 1023px), (max-height: 619px)', () => {
      gsap.utils.toArray('.lx-slide', root).forEach((slide) => {
        const q = gsap.utils.selector(slide);
        gsap
          .timeline({ scrollTrigger: { trigger: slide, start: 'top 85%', end: 'top 25%', scrub: 0.8 } })
          .fromTo(q('.lx-photo'), { clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(80% at 50% 55%)', duration: 1 }, 0)
          .fromTo(q('.lx-photo img'), { scale: 1.4 }, { scale: 1.04, duration: 1.2 }, 0)
          .fromTo(q('.lx-name .lx-char'), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.015, duration: 0.4 }, 0.4)
          .fromTo(q('.lx-bio p, .lx-quote'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.5 }, 0.6);
      });
    });

    return () => mm.revert();
  }, [n]);

  if (!n) return null;

  return (
    <section className="lx" ref={rootRef} aria-label="Designated Partners">
      <div className="lx-stage" ref={stageRef}>
        <div className="lx-bgname" aria-hidden="true">
          {leaders.map((l, i) => (
            <span key={l.id || i}>{String(l.name || '').replace(/^(Mrs?|Ms|Dr)\.?\s+/i, '').split(' ')[0]}</span>
          ))}
        </div>

        <div className="container lx-slides">
          {leaders.map((leader, i) => {
            const bio = (Array.isArray(leader.bio) ? leader.bio : [leader.bio]).filter(Boolean);
            const quote = leader.quotes?.leadership || leader.quotes?.about;
            return (
              <article className={`lx-slide${i % 2 ? ' is-flipped' : ''}`} key={leader.id || i}>
                <div className="lx-media">
                  <figure className="lx-portrait">
                    <svg className="lx-rings" viewBox="-50 -50 100 100" aria-hidden="true">
                      <circle className="lx-ring" r="48" />
                      <circle className="lx-ring lx-ring--dash" r="44" />
                      <circle className="lx-ring" r="40" />
                    </svg>
                    <div className="lx-photo">
                      <img src={leader.image} alt={`${leader.name}, ${leader.title}`} loading="lazy" decoding="async" />
                    </div>
                    <span className="lx-num" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <figcaption className="lx-badge">
                      <small>Executive Leadership</small>
                      <span>{leader.title}</span>
                    </figcaption>
                  </figure>
                </div>

                <div className="lx-copy">
                  {leader.role && <span className="lx-role">{leader.role}</span>}
                  <h2 className="lx-name">
                    <Letters text={leader.name} />
                  </h2>
                  <div className="lx-bio">
                    {bio.map((p, pi) => (
                      <p key={pi}>{p}</p>
                    ))}
                  </div>
                  {quote && (
                    <blockquote className="lx-quote">
                      <p>
                        {`“${quote}”`.split(' ').map((w, wi) => (
                          <span className="lx-quote-word" key={wi}>
                            {w}{' '}
                          </span>
                        ))}
                      </p>
                      <footer>
                        — {leader.name}, {leader.title}
                      </footer>
                    </blockquote>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {n > 1 && (
          <ol className="lx-rail" ref={railRef} data-active="0" aria-hidden="true">
            {leaders.map((l, i) => (
              <li key={l.id || i} data-i={i}>
                <span>{String(i + 1).padStart(2, '0')}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
