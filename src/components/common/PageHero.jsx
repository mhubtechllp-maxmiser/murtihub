import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import './PageHero.scss';

// Splits a CMS-provided headline so its last word becomes the italic accent.
export function splitHeadline(text = '') {
  const words = String(text).trim().split(/\s+/);
  if (words.length < 2) return { title: text, accent: undefined };
  return { title: words.slice(0, -1).join(' '), accent: words[words.length - 1] };
}

// Shared header for every inner page: breadcrumb, eyebrow, serif title with an
// optional italic accent phrase, description and an optional actions slot.
// The right-hand instrument (rings + orbiting node) is purely decorative.
export default function PageHero({ eyebrow, title, accent, description, crumb, children, className = '' }) {
  return (
    <section className={`page-hero ${className}`}>
      <div className="page-hero-bg" aria-hidden="true">
        <div className="page-hero-grid" />
        <div className="page-hero-glow" />
        <div className="page-hero-instrument">
          <svg viewBox="0 0 400 400" className="phi-svg" focusable="false">
            <circle cx="200" cy="200" r="190" className="phi-ring phi-ring--hair" />
            <circle cx="200" cy="200" r="160" className="phi-ring phi-ring--ticks" />
            <circle cx="200" cy="200" r="120" className="phi-ring" />
            <circle cx="200" cy="200" r="70" className="phi-ring phi-ring--hair" />
            <path d="M 40 200 A 160 160 0 0 1 200 40" className="phi-arc" />
            <line x1="200" y1="0" x2="200" y2="400" className="phi-axis" />
            <line x1="0" y1="200" x2="400" y2="200" className="phi-axis" />
          </svg>
          <div className="phi-orbit">
            <span className="phi-node" />
          </div>
          <img src="/images/hero/mh-emblem.webp" alt="" className="phi-emblem" width="800" height="832" loading="lazy" decoding="async" />
        </div>
      </div>

      <div className="container page-hero-inner">
        <nav className="page-hero-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{crumb || eyebrow}</span>
        </nav>

        {eyebrow && <span className="page-hero-eyebrow">{eyebrow}</span>}

        <h1 className="page-hero-title">
          {title}
          {accent && (
            <>
              {' '}
              <em className="page-hero-accent">{accent}</em>
            </>
          )}
        </h1>

        {description && <p className="page-hero-desc">{description}</p>}

        {children && <div className="page-hero-extra">{children}</div>}
      </div>

      <div className="page-hero-rule" aria-hidden="true" />
    </section>
  );
}
