import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Target, Users, Sprout, Layers, Globe2 } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import './LeadershipHero.scss';

const VALUES = [
  { icon: ShieldCheck, title: 'Ethical Governance', text: 'Transparency, accountability and integrity in every decision.' },
  { icon: Target, title: 'Long-term Vision', text: 'Building sustainable and scalable digital ecosystems.' },
  { icon: Users, title: 'People & Culture', text: 'A growth-driven, collaborative and purpose-led team.' },
  { icon: Sprout, title: 'Positive Impact', text: 'Creating meaningful value for clients, users and communities.' },
];

// angle (deg) of each value's node on the arc, top to bottom
const ANGLES = [-46, -15, 15, 46];

// A chess king drawn in SVG, with blurred pieces and a board behind it
function ChessScene() {
  return (
    <svg className="ld-chess" viewBox="40 6 240 280" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ldPiece" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0a1a44" />
          <stop offset="0.35" stopColor="#2d5fd0" />
          <stop offset="0.55" stopColor="#9cc0ff" />
          <stop offset="0.75" stopColor="#1f4bb4" />
          <stop offset="1" stopColor="#06112e" />
        </linearGradient>
        <linearGradient id="ldShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
        <filter id="ldBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id="ldGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <symbol id="ldPawn" viewBox="0 0 60 100">
          <circle cx="30" cy="22" r="13" />
          <path d="M20 36 h20 l-3 8 h-14z" />
          <path d="M23 44 Q22 70 12 84 h36 Q38 70 37 44z" />
          <ellipse cx="30" cy="88" rx="22" ry="7" />
        </symbol>
      </defs>

      {/* blurred background pieces */}
      <g fill="#3b6fe0" opacity="0.45" filter="url(#ldBlur)">
        <use href="#ldPawn" x="22" y="118" width="46" height="78" />
        <use href="#ldPawn" x="62" y="104" width="40" height="68" />
        <use href="#ldPawn" x="226" y="110" width="40" height="70" />
        <use href="#ldPawn" x="258" y="126" width="46" height="78" />
      </g>

      {/* king */}
      <g className="ld-king" filter="url(#ldGlow)">
        <g fill="url(#ldPiece)" stroke="#a9c8ff" strokeOpacity="0.55" strokeWidth="1.2">
          <rect x="153" y="22" width="14" height="40" rx="2" />
          <rect x="140" y="33" width="40" height="13" rx="2" />
          <ellipse cx="160" cy="70" rx="26" ry="8" />
          <path d="M134 72 Q160 64 186 72 L178 106 Q160 112 142 106 Z" />
          <ellipse cx="160" cy="110" rx="32" ry="8" />
          <path d="M144 116 L176 116 L172 136 L148 136 Z" />
          <ellipse cx="160" cy="140" rx="25" ry="6.5" />
          <path d="M148 146 Q143 196 128 232 L192 232 Q177 196 172 146 Z" />
          <ellipse cx="160" cy="236" rx="42" ry="9" />
          <path d="M120 240 Q118 256 112 264 L208 264 Q202 256 200 240 Z" />
          <ellipse cx="160" cy="266" rx="52" ry="11" />
        </g>
        <path d="M150 150 Q147 196 136 228 L148 228 Q156 196 156 150 Z" fill="url(#ldShade)" opacity="0.6" />
      </g>
    </svg>
  );
}

export default function LeadershipHero({ leaders = [] }) {
  const [stats, setStats] = useState(cmsService.getTrustStats() || []);
  const stageRef = useRef(null);

  useEffect(() => cmsService.subscribe('trust_stats', (s) => setStats(s || [])), []);

  // Pointer parallax on the card stack
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      stage.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    const onLeave = () => {
      stage.style.setProperty('--px', 0);
      stage.style.setProperty('--py', 0);
    };
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Stats come only from the CMS: partner count and published trust statistics
  const byId = (id) => (Array.isArray(stats) ? stats.find((s) => s.id === id) : null);
  const projects = byId('stat-projects');
  const industries = byId('stat-industries');
  const shownStats = [
    leaders.length > 0 && { icon: Users, value: String(leaders.length).padStart(2, '0'), label: 'Designated Partners' },
    projects && { icon: Layers, value: `${projects.number}${projects.suffix || ''}`, label: projects.label },
    industries && { icon: Globe2, value: `${industries.number}${industries.suffix || ''}`, label: industries.label },
  ].filter(Boolean);

  return (
    <section className="ld-hero">
      <div className="ld-bg" aria-hidden="true">
        <span className="ld-glow" />
        <svg className="ld-waves" viewBox="0 0 1440 220" preserveAspectRatio="none">
          <path d="M0 150 C 360 40, 720 60, 1060 150 S 1440 170, 1440 170" />
          <path d="M0 190 C 420 110, 860 140, 1200 120 S 1440 40, 1440 40" />
        </svg>
      </div>

      <div className="container ld-inner">
        {/* ── Copy ─────────────────────────────────────────── */}
        <div className="ld-copy">
          <nav className="ld-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">Leadership</span>
          </nav>

          <span className="ld-eyebrow">Executive Governance</span>

          <h1 className="ld-title">
            Leadership &amp;
            <br />
            <em>Stewardship.</em>
          </h1>

          <p className="ld-desc">
            Guided by institutional values, ethical advocacy, and long-horizon engineering commitments for ambitious
            enterprises worldwide.
          </p>

          {shownStats.length > 0 && (
            <dl className="ld-stats">
              {shownStats.map(({ icon: Icon, value, label }) => (
                <div key={label}>
                  <span className="ld-stat-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.7} />
                  </span>
                  <dd>{value}</dd>
                  <dt>{label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* ── Visual: glass card stack + values on an arc ──── */}
        <div className="ld-visual" ref={stageRef}>
          <div className="ld-stack" aria-hidden="true">
            <span className="ld-card ld-card--back2" />
            <span className="ld-card ld-card--back1" />
            <span className="ld-card ld-card--front">
              <span className="ld-board" />
              <ChessScene />
              <span className="ld-card-sheen" />
            </span>
          </div>

          <svg className="ld-arc" viewBox="-1 -1 2 2" aria-hidden="true" focusable="false">
            <circle className="ld-arc-line" r="0.995" pathLength="100" />
            <circle className="ld-arc-runner" r="0.995" pathLength="100" />
          </svg>

          <ul className="ld-values">
            {VALUES.map(({ icon: Icon, title, text }, i) => (
              <li key={title} style={{ '--a': `${ANGLES[i]}deg`, '--i': i }}>
                <span className="ld-node" aria-hidden="true" />
                <span className="ld-value-icon" aria-hidden="true">
                  <Icon size={26} strokeWidth={1.6} />
                </span>
                <span className="ld-value-copy">
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
