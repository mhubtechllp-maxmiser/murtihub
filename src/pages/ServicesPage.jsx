import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import CTASection from '../components/common/CTASection';
import ServicesHero, { iconFor } from '../components/services/ServicesHero';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ServicesPage.scss';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ServicesPage() {
  const [services, setServices] = useState(cmsService.getServices());
  const [syncStatus, setSyncStatus] = useState(cmsService.getStatus());
  const [delivery, setDelivery] = useState(cmsService.getDeliveryCapabilities());

  useEffect(() => {
    const unsubDelivery = cmsService.subscribe('delivery_capabilities', setDelivery);
    const unsubServices = cmsService.subscribe('services', setServices);
    const unsubStatus = cmsService.subscribe('__status__', setSyncStatus);
    return () => {
      unsubDelivery();
      unsubServices();
      unsubStatus();
    };
  }, []);

  // Scroll-spy for the sticky service index
  const [activeIdx, setActiveIdx] = useState(0);
  const entryRefs = useRef([]);
  useEffect(() => {
    const els = entryRefs.current.filter(Boolean);
    if (!els.length || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveIdx(Number(e.target.dataset.idx));
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [services]);

  const scrollToService = (idx) => {
    const el = entryRefs.current[idx];
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const indexRef = useRef(null);
  const streamRef = useRef(null);
  const serviceCount = Array.isArray(services) ? services.length : 0;

  // Card entrance, parallax layers and index progress
  useLayoutEffect(() => {
    const stream = streamRef.current;
    if (!stream || !serviceCount) return undefined;
    const mm = gsap.matchMedia();

    mm.add(
      { desktop: '(min-width: 768px)', motion: '(prefers-reduced-motion: no-preference)' },
      ({ conditions }) => {
        if (!conditions.motion) return;
        const depth = conditions.desktop ? 1 : 0.5;

        // index rail fills as you read through the stream
        if (indexRef.current) {
          ScrollTrigger.create({
            trigger: stream,
            start: 'top 60%',
            end: 'bottom 60%',
            onUpdate: (self) => indexRef.current?.style.setProperty('--p', self.progress.toFixed(3)),
          });
        }

        gsap.utils.toArray('.service-editorial-entry', stream).forEach((card) => {
          const q = gsap.utils.selector(card);

          // 1. entrance: the card tilts up out of the page as it scrolls in
          gsap
            .timeline({
              scrollTrigger: { trigger: card, start: 'top 95%', end: 'top 50%', scrub: 0.9 },
            })
            .fromTo(
              card,
              { y: 140 * depth, rotateX: 16 * depth, scale: 0.92, opacity: 0, transformPerspective: 1400, transformOrigin: '50% 0%' },
              { y: 0, rotateX: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: 1 },
              0
            )
            .fromTo(q('.entry-badge, .entry-tag-text'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.5 }, 0.3)
            .fromTo(q('.entry-left > *'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.6 }, 0.35)
            .fromTo(q('.capabilities-box'), { x: 60 * depth, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7 }, 0.4)
            .fromTo(q('.capability-item'), { x: 30, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.06, duration: 0.4 }, 0.55);

          // 2. parallax: background layers drift at different speeds
          const drift = { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true };
          gsap.fromTo(q('.entry-fx-num'), { yPercent: 45 * depth }, { yPercent: -45 * depth, ease: 'none', scrollTrigger: drift });
          gsap.fromTo(q('.entry-fx-icon'), { y: 160 * depth, rotate: -14 }, { y: -160 * depth, rotate: 10, ease: 'none', scrollTrigger: drift });
          gsap.fromTo(q('.entry-fx-orb'), { y: -120 * depth }, { y: 140 * depth, ease: 'none', scrollTrigger: drift });
          gsap.fromTo(q('.capabilities-box'), { yPercent: 0 }, { yPercent: -6 * depth, ease: 'none', scrollTrigger: { ...drift } });
        });
      }
    );

    return () => mm.revert();
  }, [serviceCount]);

  const listRef = useRef(null);
  const scrollToList = () => {
    const el = listRef.current;
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
  };

  const handleRetry = () => {
    cmsService.initRemoteSync(true).catch(() => {});
  };

  const serviceList = Array.isArray(services) ? services : [];
  const deliveryGroups = (delivery?.groups || [])
    .map((g) => ({ ...g, items: (g.items || []).filter((x) => x && x.trim()) }))
    .filter((g) => g.title && g.items.length > 0);

  return (
    <div className="services-page-root">
      <ServicesHero services={serviceList} onExplore={scrollToList} onOpenService={scrollToService} />

      {/* Detailed Editorial Services List */}
      <section className="section section-light services-list-section" ref={listRef}>
        <div className="container">
          {syncStatus.isError && (
            <div className="cms-status-banner cms-error" role="alert" style={{ marginBottom: '2rem' }}>
              <AlertCircle size={18} />
              <span>Failed to load services from MongoDB: {syncStatus.error}</span>
              <button type="button" className="retry-btn" onClick={handleRetry}>
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {serviceList.length > 0 ? (
            <div className="services-layout">
              <nav className="services-index" aria-label="Services index" ref={indexRef}>
                <span className="services-index-label">Index</span>
                <ol>
                  {serviceList.map((service, index) => (
                    <li key={`${service.id || service.slug}-nav`}>
                      <button
                        type="button"
                        className={index === activeIdx ? 'is-active' : ''}
                        onClick={() => scrollToService(index)}
                        aria-current={index === activeIdx ? 'true' : undefined}
                      >
                        <span className="services-index-num">{String(index + 1).padStart(2, '0')}</span>
                        <span>{service.title || service.name}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>

              <div className="services-editorial-stream" ref={streamRef}>
                {serviceList.map((service, index) => {
                  const tags = Array.isArray(service.tags) ? service.tags : [];
                  const capabilities = Array.isArray(service.capabilities) ? service.capabilities : [];

                  const Icon = iconFor(service);
                  const num = String(index + 1).padStart(2, '0');

                  return (
                    <article
                      key={`${service.id || service.slug}-${index}`}
                      ref={(el) => (entryRefs.current[index] = el)}
                      data-idx={index}
                      className={`service-editorial-entry mh-spot ${index === activeIdx ? 'is-current' : ''}`}
                    >
                      {/* parallax layers */}
                      <div className="entry-fx" aria-hidden="true">
                        <span className="entry-fx-orb" />
                        <span className="entry-fx-num">{num}</span>
                        <span className="entry-fx-icon">
                          <Icon strokeWidth={0.8} />
                        </span>
                      </div>

                      <div className="entry-header">
                        <div className="entry-badge">
                          <span className="entry-badge-icon">
                            <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                          </span>
                          <span className="entry-number">
                            Service <b>{num}</b> / {String(serviceList.length).padStart(2, '0')}
                          </span>
                        </div>
                        {tags.length > 0 && (
                          <ul className="entry-tags">
                            {tags.map((tag) => (
                              <li key={tag} className="entry-tag-text">{tag}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="entry-content-grid">
                        <div className="entry-left">
                          <h2 className="entry-title">{service.title || service.name}</h2>
                          <p className="entry-lead">{service.description}</p>
                          {service.longDescription && <p className="entry-long">{service.longDescription}</p>}

                          <div className="entry-cta">
                            <Link to="/contact" className="btn btn-primary">
                              <span>Initiate Consultation</span>
                              <ArrowRight size={15} className="btn-hover-arrow" />
                            </Link>
                          </div>
                        </div>

                        {capabilities.length > 0 && (
                          <div className="entry-right">
                            <div className="capabilities-box">
                              <h3 className="capabilities-title">
                                <span>Core Capabilities</span>
                                <small>{String(capabilities.length).padStart(2, '0')}</small>
                              </h3>
                              <ul className="capabilities-list">
                                {capabilities.map((cap, cIdx) => (
                                  <li key={cIdx} className="capability-item">
                                    <span className="capability-check" aria-hidden="true">
                                      <Check size={13} strokeWidth={2.6} />
                                    </span>
                                    <span>{cap}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : syncStatus.isLoading ? (
            <div className="cms-section-loading">
              <div className="loading-spinner" />
              <p>Loading digital engineering services from MongoDB...</p>
            </div>
          ) : (
            <div className="cms-section-empty">
              <p>No services are currently published in the database.</p>
            </div>
          )}
        </div>
      </section>

      {/* Delivery Capabilities (CMS) */}
      {deliveryGroups.length > 0 && (
        <section className="section section-surface delivery-capabilities-section">
          <div className="container">
            <span className="delivery-eyebrow">DELIVERY CAPABILITIES</span>
            <h2 className="text-h2 delivery-title">{delivery.title || 'How We Deliver'}</h2>
            {delivery.intro && <p className="lead-paragraph delivery-intro">{delivery.intro}</p>}
            <div className="delivery-grid">
              {deliveryGroups.map((g, gi) => (
                <div key={`${g.title}-${gi}`} className="delivery-card mh-spot" data-reveal={gi}>
                  <h3 className="delivery-card-title">{g.title}</h3>
                  <ul>
                    {g.items.map((item, ii) => (
                      <li key={ii}>
                        <Check size={15} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <CTASection
        title="Commission An Architectural Engagement"
        description="Partner with our senior engineering squad to design and deploy your mission-critical software systems."
      />
    </div>
  );
}
