import React, { useState, useEffect } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import CovenantCard from '../components/covenant/CovenantCard';
import CTASection from '../components/common/CTASection';
import PageHero, { splitHeadline } from '../components/common/PageHero';
import './CovenantPage.scss';

export default function CovenantPage() {
  const [covenant, setCovenant] = useState(cmsService.getCovenant());
  const [syncStatus, setSyncStatus] = useState(cmsService.getStatus());

  useEffect(() => {
    const unsubCovenant = cmsService.subscribe('covenant', setCovenant);
    const unsubStatus = cmsService.subscribe('__status__', setSyncStatus);
    return () => {
      unsubCovenant();
      unsubStatus();
    };
  }, []);

  const handleRetry = () => {
    cmsService.initRemoteSync(true).catch(() => {});
  };

  const title = covenant?.title || 'The Covenant';
  const subtitle = covenant?.subtitle || 'Foundational Engineering Principles';
  const description =
    covenant?.description ||
    'The Covenant represents MurtiHub\'s sacred institutional commitment to our clients, our engineering discipline, and the digital systems we bring into reality.';
  const headline = splitHeadline(subtitle);
  const principles = Array.isArray(covenant?.principles) ? covenant.principles : [];

  return (
    <div className="covenant-page-root">
      <PageHero
        eyebrow={title}
        crumb="Covenant"
        title={headline.title}
        accent={headline.accent}
        description={description}
      />

      {/* The 4 Foundational Principles */}
      <section className="section section-light section-grid covenant-principles-section">
        <div className="container">
          {syncStatus.isError && (
            <div className="cms-status-banner cms-error" role="alert">
              <AlertCircle size={18} />
              <span>Failed to load covenant from MongoDB: {syncStatus.error}</span>
              <button type="button" className="retry-btn" onClick={handleRetry}>
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {principles.length > 0 ? (
            <div className="covenant-grid">
              {principles.map((principle, index) => (
                <CovenantCard key={principle.number || index} principle={principle} index={index} />
              ))}
            </div>
          ) : syncStatus.isLoading ? (
            <div className="cms-section-loading">
              <div className="loading-spinner" />
              <p>Loading covenant principles from MongoDB...</p>
            </div>
          ) : (
            <div className="cms-section-empty">
              <p>No covenant principles currently stored in the database.</p>
            </div>
          )}
        </div>
      </section>

      {/* Institutional Guarantee Box */}
      <section className="section section-surface guarantee-box-section">
        <div className="container">
          <div className="covenant-guarantee-panel mh-spot" data-reveal>
            <div className="guarantee-rings" aria-hidden="true">
              <span /><span /><span />
            </div>
            <div className="panel-inner">
              <span className="guarantee-badge">The Sovereign Oath</span>
              <h2 className="guarantee-title">Uncompromising <em>Architectural Guarantee</em></h2>
              <p className="lead-paragraph">
                "We solemnly affirm that no software shall be shipped under the MurtiHub banner that
                contains intentional architectural debt, obscure dependencies, or proprietary locks.
                Our craft is dedicated to the digital sovereignty of our partners."
              </p>
              <div className="guarantee-seal">
                <img src="/images/mh-emblem-sm.webp" alt="" width="128" height="128" loading="lazy" />
                <span className="seal-text">MurtiHub Technologies // Verified Constitution</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        title="Hold Us To The Covenant"
        description="Initiate an engagement with a technology firm that stakes its reputation on verifiable engineering principles."
      />
    </div>
  );
}
