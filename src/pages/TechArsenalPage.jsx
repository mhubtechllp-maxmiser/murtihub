import React, { useState, useEffect } from 'react';
import { cmsService } from '../services/cmsService';
import TechModuleGrid from '../components/tech/TechModuleGrid';
import CTASection from '../components/common/CTASection';
import PageHero, { splitHeadline } from '../components/common/PageHero';
import './TechArsenalPage.scss';

export default function TechArsenalPage() {
  const [arsenalData, setArsenalData] = useState(cmsService.getTechArsenal());

  useEffect(() => {
    const unsub = cmsService.subscribe('tech_arsenal', setArsenalData);
    return () => unsub();
  }, []);

  const { heading, subheading, description } = arsenalData || {};
  const headline = splitHeadline(subheading || 'Engineering Arsenal');

  return (
    <div className="tech-arsenal-page-root">
      <PageHero
        eyebrow={heading || 'Tech Arsenal'}
        crumb="Tech Arsenal"
        title={headline.title}
        accent={headline.accent}
        description={description}
      />

      {/* High-Density Technical Modules */}
      <section className="section section-light section-grid tech-modules-section">
        <div className="container">
          <TechModuleGrid />
        </div>
      </section>

      {/* CTA */}
      <CTASection
        title="Custom Runtime Or Benchmark Inquiry"
        description="Discuss your latency requirements, protocol specifications, or distributed database needs with our systems architects."
      />
    </div>
  );
}
