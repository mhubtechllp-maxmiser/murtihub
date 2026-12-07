import React, { useState, useEffect } from 'react';
import { cmsService } from '../services/cmsService';
import TopologyVisualizer from '../components/architecture/TopologyVisualizer';
import DisciplinesBlock from '../components/architecture/DisciplinesBlock';
import CTASection from '../components/common/CTASection';
import PageHero, { splitHeadline } from '../components/common/PageHero';
import './ArchitecturePage.scss';

export default function ArchitecturePage() {
  const [archData, setArchData] = useState(cmsService.getArchitecture());

  useEffect(() => {
    const unsub = cmsService.subscribe('architecture', setArchData);
    return () => unsub();
  }, []);

  const { heading, mainTitle, description, pillars = [] } = archData || {};
  const headline = splitHeadline(mainTitle || 'Systems Architecture');

  return (
    <div className="architecture-page-root">
      <PageHero
        eyebrow={heading || 'Architecture'}
        crumb="Architecture"
        title={headline.title}
        accent={headline.accent}
        description={description}
      />

      {/* Triad Pillars */}
      {pillars.length > 0 && (
        <section className="architecture-pillars-section">
          <div className="container">
            <div className="pillars-cards-grid">
              {pillars.map((pillar, idx) => (
                <div key={idx} className="arch-pillar-card mh-spot" data-reveal={idx}>
                  <span className="pillar-num">{String(idx + 1).padStart(2, '0')}</span>
                  <h3 className="pillar-label">{pillar.label}</h3>
                  <p className="pillar-detail">{pillar.detail}</p>
                  <div className="pillar-underline"></div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Interactive Topology Visualizer (always dark) */}
      <section className="section section-dark architecture-visual-section">
        <div className="container">
          <div className="visual-header" data-reveal>
            <span className="visual-eyebrow">Live System Schematic</span>
            <h2 className="visual-title">
              Cryptographic Mesh &amp; <em>Perimeter Ingress</em>
            </h2>
            <p className="visual-desc">
              Select any tier to inspect it. Packets flow from global edge ingress through
              zero-trust reverse proxies to immutable ACID persistence tiers.
            </p>
          </div>

          <TopologyVisualizer />
        </div>
      </section>

      {/* Disciplines & High-Concurrency Indicators */}
      <section className="section section-light section-grid disciplines-section">
        <div className="container">
          <DisciplinesBlock />
        </div>
      </section>

      <CTASection
        title="Audit Or Commission Your System Topology"
        description="Our senior infrastructure architects can review your current topologies or design a sovereign zero-trust architecture from first principles."
      />
    </div>
  );
}
