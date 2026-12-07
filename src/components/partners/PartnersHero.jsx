import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Handshake, Box, Layers, Rocket, Sparkles, School, Plus } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import './PartnersHero.scss';

const pad = (n) => String(n).padStart(2, '0');

export default function PartnersHero({ partners, products }) {
  const sceneRef = useRef(null);
  const [stats, setStats] = useState(cmsService.getTrustStats() || []);

  useEffect(() => cmsService.subscribe('trust_stats', (s) => setStats(s || [])), []);

  // floating cards drift slightly with the pointer
  useEffect(() => {
    const el = sceneRef.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const host = el.closest('.ph-hero');
    const onMove = (e) => {
      const r = host.getBoundingClientRect();
      el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    host.addEventListener('pointermove', onMove);
    return () => host.removeEventListener('pointermove', onMove);
  }, []);

  const partner = partners[0];
  const live = products.find((p) => p.status === 'live') || null;
  const building = products.find((p) => p.status !== 'live');

  const projects = Array.isArray(stats) ? stats.find((s) => s.id === 'stat-projects') : null;
  const shownStats = [
    partners.length > 0 && { icon: Handshake, value: pad(partners.length), label: partners.length === 1 ? 'Trusted Partner' : 'Trusted Partners' },
    products.length > 0 && { icon: Layers, value: pad(products.length), label: products.length === 1 ? 'In-house Product' : 'In-house Products' },
    projects && { icon: Rocket, value: `${projects.number}${projects.suffix || ''}`, label: projects.label },
  ].filter(Boolean);

  const go = (id) => (e) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="ph-hero">
      <div className="ph-scene" ref={sceneRef} aria-hidden="true">
        <img className="ph-photo" src="/images/partners/partners-hero.jpg" alt="" width="1077" height="746" />
        <span className="ph-shade" />

        {/* glass cards, sitting where the glowing links end */}
        {live && (
        <span className="ph-chip ph-chip--top" style={{ '--d': 0 }}>
          <span className="ph-chip-icon ph-chip-icon--laxaya">
            <Sparkles size={22} strokeWidth={1.8} />
          </span>
          <span>
            <strong>{live.name}</strong>
            <small>{live.category || live.statusLabel}</small>
          </span>
        </span>
        )}

        {partner && (
        <span className="ph-chip ph-chip--left" style={{ '--d': 1 }}>
          {partner.logo ? (
            <span className="ph-chip-icon ph-chip-icon--logo">
              <img src={partner.logo} alt="" width="512" height="512" />
            </span>
          ) : (
            <span className="ph-chip-icon">
              <Handshake size={21} strokeWidth={1.8} />
            </span>
          )}
          <span>
            <strong>{partner.name}</strong>
            <small>{partner.kind}</small>
          </span>
        </span>
        )}

        {building && (
          <span className="ph-chip ph-chip--right" style={{ '--d': 2 }}>
            <span className="ph-chip-icon">
              <School size={21} strokeWidth={1.8} />
            </span>
            <span>
              <strong>{building.name}</strong>
              <small>{building.statusLabel}</small>
            </span>
          </span>
        )}

        <span className="ph-chip ph-chip--low ph-chip--open" style={{ '--d': 3 }}>
          <span className="ph-chip-icon">
            <Plus size={21} strokeWidth={1.8} />
          </span>
          <span>
            <strong>Your Studio</strong>
            <small>Partner with us</small>
          </span>
        </span>
      </div>

      <svg className="ph-arc" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-20 60 C 260 40, 520 110, 820 210" />
      </svg>

      <div className="container ph-inner">
        <div className="ph-copy">
          <nav className="ph-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">Partners</span>
          </nav>

          <span className="ph-eyebrow">Partners &amp; Products</span>
          <h1 className="ph-title">
            Built <em>Together.</em>
          </h1>
          <p className="ph-desc">
            Collaborations, co-creations and the products we build ourselves, all made to deliver impactful
            solutions at scale.
          </p>

          <div className="ph-actions">
            {partners.length > 0 && (
              <a href="#partners" className="ph-btn ph-btn--solid" onClick={go('partners')}>
                <Handshake size={20} aria-hidden="true" />
                Our Partners
              </a>
            )}
            {products.length > 0 && (
              <a href="#products" className={`ph-btn ${partners.length ? 'ph-btn--ghost' : 'ph-btn--solid'}`} onClick={go('products')}>
                <Box size={20} aria-hidden="true" />
                Our Products
              </a>
            )}
          </div>

          <ul className="ph-stats">
            {shownStats.map(({ icon: Icon, value, label }) => (
              <li key={label}>
                <Icon size={34} strokeWidth={1.6} aria-hidden="true" />
                <span>
                  <strong>{value}</strong>
                  <small>{label}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
