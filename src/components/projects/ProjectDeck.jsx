import React, { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionHeading from '../common/SectionHeading';
import ProjectShowcase from './ProjectShowcase';
import './ProjectDeck.scss';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const DECK_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';

const useMedia = (query) => {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const [match, setMatch] = useState(get);
  useLayoutEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
};

const projectUrlOf = (p) => p.liveUrl || `https://${p.slug}.murtihub.co.in`;
const isLive = (s) => ['LIVE', 'DEPLOYED'].includes(String(s || '').toUpperCase());

// Where a card sits for a given "level" (scroll position minus its index):
//   level < 0  → still below the stage, rising toward the front
//   level = 0  → front of the deck
//   level > 0  → pushed back: shifted right, smaller, darker
function place(level) {
  if (level < 0) {
    const raw = -level;
    const t = Math.min(raw, 1.4);
    return {
      xPercent: 0,
      yPercent: t * 115,
      rotate: t * -7,
      scale: 1,
      dim: 0,
      // only the next card peeks from below; later ones stay hidden
      opacity: raw <= 1 ? 1 : Math.max(0, 1 - (raw - 1) * 3),
      z: 200 + Math.round(-level * 10),
    };
  }
  const d = Math.min(level, 4);
  return {
    xPercent: d * 13,
    yPercent: 0,
    rotate: 0,
    scale: 1 - d * 0.1,
    dim: Math.min(d * 0.28, 0.85),
    opacity: d > 3.2 ? Math.max(0, 1 - (d - 3.2) * 1.5) : 1,
    z: 100 - Math.round(d * 10),
  };
}

export default function ProjectDeck({ projects = [], eyebrow, title, action }) {
  const deckMode = useMedia(DECK_QUERY);
  const rootRef = useRef(null);
  const [active, setActive] = useState(0);
  const total = projects.length;

  useLayoutEffect(() => {
    if (!deckMode || total === 0) return undefined;
    const root = rootRef.current;
    const cards = gsap.utils.toArray('.deck-card', root);
    const state = { p: 0 };

    const render = () => {
      cards.forEach((card, i) => {
        const s = place(state.p - i);
        gsap.set(card, {
          xPercent: s.xPercent,
          yPercent: s.yPercent,
          rotate: s.rotate,
          scale: s.scale,
          opacity: s.opacity,
          zIndex: s.z,
          '--dim': s.dim,
        });
      });
      const idx = Math.min(total - 1, Math.max(0, Math.round(state.p)));
      setActive((a) => (a === idx ? a : idx));
    };

    const ctx = gsap.context(() => {
      render();

      // the first card rises into place as the section arrives
      gsap.fromTo(
        '.deck-stage',
        { y: 120, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: root, start: 'top 75%', once: true },
        }
      );

      if (total > 1) {
        gsap.to(state, {
          p: total - 1,
          ease: 'none',
          onUpdate: render,
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: () => `+=${(total - 1) * window.innerHeight * 0.75}`,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: 1 / (total - 1),
              duration: { min: 0.25, max: 0.7 },
              ease: 'power2.inOut',
              delay: 0.08,
            },
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [deckMode, total]);

  // Mobile / reduced motion: animated grid
  if (!deckMode) {
    return (
      <>
        <SectionHeading eyebrow={eyebrow} title={title} alignment="split" action={action} />
        <ProjectShowcase projects={projects} />
      </>
    );
  }

  const cur = projects[active] || projects[0];
  const meta = [cur.clientType, cur.sector, cur.year].filter((x) => x && String(x).trim());

  return (
    <div className="deck-root" ref={rootRef}>
      <div className="deck-info">
        <span className="deck-eyebrow">{eyebrow}</span>
        <h2 className="deck-title">{title}</h2>

        <div className="deck-project" key={active}>
          <span className="deck-line deck-count">
            <b>{String(active + 1).padStart(2, '0')}</b> / {String(total).padStart(2, '0')}
          </span>
          <h3 className="deck-line deck-name">{cur.name}</h3>
          {meta.length > 0 && <p className="deck-line deck-meta">{meta.join('  ·  ')}</p>}
          <p className="deck-line deck-desc">{cur.description}</p>
          <a
            className="deck-line deck-live"
            href={projectUrlOf(cur)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>View Live Site</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>

        <div className="deck-footer">
          <div className="deck-ticks" aria-hidden="true">
            {projects.map((p, i) => (
              <span key={`${p.slug || p.id}-${i}`} className={i <= active ? 'is-on' : ''} />
            ))}
          </div>
          {action}
        </div>
      </div>

      <div className="deck-stage">
        {projects.map((p, i) => {
          const url = projectUrlOf(p);
          return (
            <a
              key={`${p.slug || p.id}-${i}`}
              className={`deck-card ${i === active ? 'is-front' : ''}`}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open live deployment for ${p.name}`}
              tabIndex={i === active ? 0 : -1}
            >
              <div className="deck-card-bar" aria-hidden="true">
                <span />
                <span />
                <span />
                <em>{url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</em>
              </div>
              <div className="deck-card-media">
                <img src={p.image} alt={p.name} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                <div className="deck-card-foot">
                  <span className="deck-card-name">{p.name}</span>
                  <span className={`deck-card-status ${isLive(p.status) ? 'is-live' : ''}`}>
                    <i aria-hidden="true" />
                    {p.status}
                  </span>
                </div>
              </div>
              <span className="deck-card-dim" aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
