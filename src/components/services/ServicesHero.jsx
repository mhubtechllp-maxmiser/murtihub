import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Play,
  Layers,
  Cpu,
  Code2,
  Smartphone,
  Database,
  LayoutDashboard,
  PenTool,
} from 'lucide-react';
import './ServicesHero.scss';

// Icon per service slug (falls back to a generic stack icon)
const ICONS = [
  [/ai|agentic|generative/i, Cpu],
  [/web/i, Code2],
  [/app|mobile/i, Smartphone],
  [/cms|content/i, Database],
  [/crm|enterprise/i, LayoutDashboard],
  [/ui|ux|design/i, PenTool],
];
export const iconFor = (s) => {
  const key = `${s.slug || ''} ${s.title || s.name || ''}`;
  return (ICONS.find(([re]) => re.test(key)) || [null, Layers])[1];
};

// First sentence of a description, for the card blurb
const firstSentence = (text = '') => {
  const m = String(text).match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : String(text)).trim();
};

const AUTOPLAY_MS = 3200;

// Per-slot layout, by distance from the centre card: horizontal shift (in card
// widths), scale and opacity. Slots further than 2 away are hidden.
const SLOT_X = [0, 0.8, 1.38, 1.7];
const SLOT_SCALE = [1, 0.78, 0.62, 0.5];
const SLOT_OPACITY = [1, 0.92, 0.7];

export default function ServicesHero({ services = [], onExplore, onOpenService }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const prevOffsets = useRef([]);
  const n = services.length;

  // Auto-advance the carousel; pauses on hover/focus, when the tab is hidden
  // and for visitors who prefer reduced motion.
  useEffect(() => {
    if (n < 2 || paused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) setActive((a) => (a + 1) % n);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [n, paused]);

  useEffect(() => {
    if (active >= n) setActive(0);
  }, [n, active]);

  const go = useCallback((i) => setActive(((i % n) + n) % n), [n]);

  // Signed distance of each card from the active one, wrapped so the deck
  // loops: with 6 cards this gives -3..2 (slot -3 is the hidden one).
  const half = Math.floor(n / 2);
  const offsets = services.map((_, i) => {
    let o = (i - active + n) % n;
    if (o >= n - half) o -= n;
    return o;
  });
  // A card that wraps from one end to the other jumps instead of flying across
  const wraps = offsets.map((o, i) => prevOffsets.current[i] !== undefined && Math.abs(o - prevOffsets.current[i]) > 3);
  useEffect(() => {
    prevOffsets.current = offsets;
  });

  const onKey = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(active + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(active - 1);
    }
  };

  return (
    <section className="svc-hero">
      <div className="svc-hero-bg" aria-hidden="true">
        <span className="svc-hero-arc" />
        <span className="svc-hero-glow" />
        <span className="svc-hero-dots" />
      </div>

      <div className="container svc-hero-inner">
        {/* ── Copy ─────────────────────────────────────────── */}
        <div className="svc-hero-copy">
          <nav className="svc-hero-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">Services</span>
          </nav>

          <span className="svc-hero-eyebrow">Digital Disciplines</span>

          <h1 className="svc-hero-title">
            Our <em>Services.</em>
          </h1>

          <p className="svc-hero-desc">
            We deliver end-to-end Agentic &amp; Generative AI solutions, high-performance web development, distributed
            applications, CMS platforms, enterprise CRMs, and institutional UI/UX design.
          </p>

          <div className="svc-hero-actions">
            <button type="button" className="btn btn-primary" onClick={onExplore}>
              <span>Explore Services</span>
              <ArrowRight size={16} className="btn-hover-arrow" />
            </button>
            <Link to="/projects" className="svc-hero-ghost">
              <span className="svc-hero-ghost-icon">
                <Play size={12} fill="currentColor" aria-hidden="true" />
              </span>
              <span>See Our Work</span>
            </Link>
          </div>

        </div>

        {/* ── Auto-sliding 3D carousel ─────────────────────── */}
        {n > 0 && (
          <div
            className="svc-stage"
            role="region"
            aria-roledescription="carousel"
            aria-label="Our services"
            tabIndex={0}
            onKeyDown={onKey}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div className="svc-podium" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <div className="svc-deck">
              {services.map((s, i) => {
                const o = offsets[i];
                const ao = Math.abs(o);
                const Icon = iconFor(s);
                const isActive = o === 0;
                return (
                  <button
                    type="button"
                    key={`${s.id || s.slug}-card`}
                    className={`svc-card${isActive ? ' is-active' : ''}${wraps[i] ? ' is-wrap' : ''}`}
                    style={{
                      '--o': o,
                      '--x': Math.sign(o) * (SLOT_X[ao] ?? 1.6),
                      '--s': SLOT_SCALE[ao] ?? 0.5,
                      '--op': ao > 2 ? 0 : SLOT_OPACITY[ao],
                      zIndex: 10 - ao,
                    }}
                    aria-hidden={ao > 2}
                    tabIndex={ao > 2 ? -1 : 0}
                    aria-label={isActive ? `${s.title || s.name}: view details` : `Show ${s.title || s.name}`}
                    onClick={() => (isActive ? onOpenService?.(i) : go(i))}
                  >
                    <span className="svc-card-sheen" aria-hidden="true" />
                    <span className="svc-card-icon" aria-hidden="true">
                      <Icon strokeWidth={1.6} />
                    </span>
                    <span className="svc-card-title">{s.title || s.name}</span>
                    <span className="svc-card-rule" aria-hidden="true" />
                    {s.description && <span className="svc-card-desc">{firstSentence(s.description)}</span>}
                  </button>
                );
              })}
            </div>

            <div className="svc-dots" role="tablist" aria-label="Choose a service">
              {services.map((s, i) => (
                <button
                  type="button"
                  role="tab"
                  key={`${s.id || s.slug}-dot`}
                  aria-selected={i === active}
                  aria-label={s.title || s.name}
                  className={i === active ? 'is-active' : ''}
                  onClick={() => go(i)}
                >
                  {i === active && !paused && <i key={active} />}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
