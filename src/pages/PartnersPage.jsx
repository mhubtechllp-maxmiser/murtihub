import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Globe2, School, Hammer } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cmsService } from '../services/cmsService';
import CTASection from '../components/common/CTASection';
import PartnersHero from '../components/partners/PartnersHero';
import './PartnersPage.scss';

gsap.registerPlugin(ScrollTrigger);

const pad = (n) => String(n).padStart(2, '0');

const initials = (name = '') =>
  name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export default function PartnersPage() {
  const rootRef = useRef(null);
  const [data, setData] = useState(() => cmsService.getPartnersPage());

  useEffect(() => cmsService.subscribe('partners_page', () => setData(cmsService.getPartnersPage())), []);

  const partners = data.partners || [];
  const products = data.products || [];
  const liveProducts = products.filter((p) => p.status === 'live');
  const upcoming = products.filter((p) => p.status !== 'live');

  // scroll choreography (the cards themselves use the site-wide [data-reveal])
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(rootRef);

      q('.pt-caps, .pd-features, .pd-topics').forEach((list) => {
        gsap.from(list.children, {
          y: 22,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: { trigger: list, start: 'top 88%', once: true },
        });
      });

      q('.pd-logo').forEach((logo) => {
        gsap.from(logo, {
          clipPath: 'inset(0 100% 0 0)',
          duration: 1.4,
          ease: 'expo.inOut',
          scrollTrigger: { trigger: logo, start: 'top 85%', once: true },
        });
      });

      q('.pd-scene').forEach((scene) => {
        gsap.fromTo(
          scene,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: { trigger: scene.closest('.pd-card'), start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
      });
    });
    return () => mm.revert();
  }, [data]);

  return (
    <div className="partners-page-root" ref={rootRef}>
      <PartnersHero partners={partners} products={products} />

      {/* ── Partner ──────────────────────────────────────────── */}
      {partners.length > 0 && (
      <section className="pt-section" id="partners">
        <div className="container">
          <header className="pt-head" data-reveal>
            <span className="pt-eyebrow">Partner</span>
            <h2>
              {partners.length === 1 ? 'The studio' : 'Studios'} we <em>build with.</em>
            </h2>
          </header>

          {partners.map((p) => (
            <article className="pt-card" key={p.id} data-reveal>
              <div className="pt-link" aria-hidden="true">
                <span className="pt-link-mark pt-link-mark--mh">
                  <img src="/images/mh-emblem-sm.webp" alt="" width="128" height="133" />
                </span>
                <span className="pt-link-line">
                  <i />
                </span>
                {p.logo ? (
                  <span className="pt-link-mark pt-link-mark--logo">
                    <img src={p.logo} alt="" width="512" height="512" />
                  </span>
                ) : (
                  <span className="pt-link-mark">{initials(p.name)}</span>
                )}
              </div>

              <div className="pt-card-body">
                <div className="pt-card-main">
                  {p.kind && <span className="pt-kind">{p.kind}</span>}
                  <h3 className="pt-name">{p.name}</h3>
                  {p.tagline && <p className="pt-tagline">{p.tagline}</p>}
                  {p.description && <p className="pt-text">{p.description}</p>}
                  {p.location && (
                    <p className="pt-loc">
                      <Globe2 size={15} aria-hidden="true" />
                      {p.location}
                    </p>
                  )}
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="pt-visit">
                      <span>Visit {p.domain || p.name}</span>
                      <span className="pt-visit-arrow" aria-hidden="true">
                        <ArrowUpRight size={17} />
                      </span>
                    </a>
                  )}
                </div>

                {p.capabilities?.length > 0 && (
                <div className="pt-card-side">
                  <span className="pt-side-label">What they do</span>
                  <ol className="pt-caps">
                    {p.capabilities.map((c, i) => (
                      <li key={c}>
                        <span>{pad(i + 1)}</span>
                        {c}
                      </li>
                    ))}
                  </ol>
                </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
      )}

      {/* ── Products ─────────────────────────────────────────── */}
      {products.length > 0 && (
      <section className={`pt-section pt-section--products${partners.length ? '' : ' is-first'}`} id="products">
        <div className="container">
          <header className="pt-head" data-reveal>
            <span className="pt-eyebrow">Our Product{products.length === 1 ? '' : 's'}</span>
            <h2>
              What we are <em>building.</em>
            </h2>
          </header>

          {liveProducts.map((p) => (
            <article className="pd-card" key={p.id} data-reveal style={p.accent ? { '--brand': p.accent } : undefined}>
              <div className="pd-scene" aria-hidden="true">
                <span className="pd-glow" />
                <span className="pd-dots" />
                <span className="pd-ring pd-ring--1" />
                <span className="pd-ring pd-ring--2">
                  <i />
                </span>
                <span className="pd-ring pd-ring--3">
                  <i />
                </span>
              </div>

              <div className="pd-top">
                <div className="pd-tags">
                  <span className="pd-status">
                    <i aria-hidden="true" />
                    {p.statusLabel}
                  </span>
                  {p.category && <span className="pd-tag">{p.category}</span>}
                </div>

                <h3 className={`pd-title${p.logo ? '' : ' pd-title--text'}`}>
                  {p.logo ? <img className="pd-logo" src={p.logo} alt={p.name} width="1978" height="656" /> : p.name}
                </h3>

                {p.tagline && <p className="pd-tagline">{p.tagline}</p>}
                {p.description && <p className="pd-text">{p.description}</p>}

                {p.topics?.length > 0 && (
                  <ul className="pd-topics" aria-label="Topics">
                    {p.topics.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}

                {p.url && (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="pd-visit">
                    Visit {p.domain || p.name}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
              </div>

              {p.features?.length > 0 && (
                <ul className="pd-features">
                  {p.features.map((f, i) => (
                    <li key={f.title + i}>
                      <span>{pad(i + 1)}</span>
                      <strong>{f.title}</strong>
                      {f.text && <p>{f.text}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}

          {upcoming.map((p) => (
            <article className="pd-next" key={p.id} data-reveal>
              <span className="pd-next-icon" aria-hidden="true">
                <School size={26} strokeWidth={1.6} />
              </span>
              <div className="pd-next-body">
                <div className="pd-tags">
                  <span className="pd-status pd-status--building">
                    <Hammer size={13} aria-hidden="true" />
                    {p.statusLabel}
                  </span>
                  {p.category && <span className="pd-tag pd-tag--soft">{p.category}</span>}
                </div>
                <h3>{p.name}</h3>
                {p.tagline && <p className="pd-next-tagline">{p.tagline}</p>}
                {p.description && <p className="pd-next-text">{p.description}</p>}
              </div>
              <span className="pd-next-bar" aria-hidden="true">
                <i />
              </span>
            </article>
          ))}
        </div>
      </section>
      )}

      <CTASection
        title="Want to build with us?"
        description="Studios, schools and product teams: if you want to partner with MurtiHub, start a conversation with our partners."
      />
    </div>
  );
}
