import React, { useState, useEffect } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import LeadersStage from '../components/leadership/LeadersStage';
import CTASection from '../components/common/CTASection';
import LeadershipHero from '../components/leadership/LeadershipHero';
import './LeadershipPage.scss';

export default function LeadershipPage() {
  const [leadership, setLeadership] = useState(cmsService.getLeadership());
  const [syncStatus, setSyncStatus] = useState(cmsService.getStatus());

  useEffect(() => {
    const unsubLeadership = cmsService.subscribe('leadership', setLeadership);
    const unsubStatus = cmsService.subscribe('__status__', setSyncStatus);
    return () => {
      unsubLeadership();
      unsubStatus();
    };
  }, []);

  const handleRetry = () => {
    cmsService.initRemoteSync(true).catch(() => {});
  };

  const leaders = leadership?.leaders || (Array.isArray(leadership) ? leadership : []);

  return (
    <div className="leadership-page-root">
      <LeadershipHero leaders={leaders} />

      {/* Leadership Profile Showcase */}
      {leaders.length > 0 ? (
        <>
          {syncStatus.isError && (
            <div className="container">
              <div className="cms-status-banner cms-error" role="alert" style={{ margin: '2rem 0' }}>
                <AlertCircle size={18} />
                <span>Failed to load executive leadership from MongoDB: {syncStatus.error}</span>
                <button type="button" className="retry-btn" onClick={handleRetry}>
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          )}
          <LeadersStage leaders={leaders} />
        </>
      ) : (
        <section className="section section-light leader-showcase-section" aria-label="Designated Partners">
          <div className="container">
            {syncStatus.isError && (
              <div className="cms-status-banner cms-error" role="alert" style={{ marginBottom: '2rem' }}>
                <AlertCircle size={18} />
                <span>Failed to load executive leadership from MongoDB: {syncStatus.error}</span>
                <button type="button" className="retry-btn" onClick={handleRetry}>
                  <RefreshCw size={14} />
                  <span>Retry</span>
                </button>
              </div>
            )}
            {syncStatus.isLoading ? (
              <div className="cms-section-loading">
                <div className="loading-spinner" />
                <p>Loading executive leadership profiles from MongoDB...</p>
              </div>
            ) : (
              <div className="cms-section-empty">
                <p>No executive leadership profiles are currently published in the database.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* CTA */}
      <CTASection
        title="Schedule An Executive Consultation"
        description="Connect directly with our designated partners to discuss your institutional software requirements."
      />
    </div>
  );
}