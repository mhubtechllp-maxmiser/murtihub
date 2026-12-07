import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ExternalLink, ArrowRight } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import CTASection from '../components/common/CTASection';
import PageHero from '../components/common/PageHero';
import './CompliancePage.scss';

const filled = (v) => typeof v === 'string' && v.trim() !== '';

export default function CompliancePage() {
  const [data, setData] = useState(cmsService.getCompliance());
  const [syncStatus, setSyncStatus] = useState(cmsService.getStatus());

  useEffect(() => {
    const unsub = cmsService.subscribe('compliance', setData);
    const unsubStatus = cmsService.subscribe('__status__', (s) => setSyncStatus({ ...s }));
    return () => {
      unsub();
      unsubStatus();
    };
  }, []);

  const certs = (data?.certifications || []).filter((c) => filled(c?.name));
  const policies = (data?.policies || []).filter((p) => filled(p?.title) && filled(p?.text));
  const isEmpty = certs.length === 0 && policies.length === 0;

  return (
    <div className="compliance-page-root">
      <PageHero
        eyebrow="Certifications & Compliance"
        crumb="Compliance"
        title="Standards We"
        accent="Hold Ourselves To."
        description="Registrations, certifications and the policies that govern how we handle client data, people and delivery. Copies of certificates are available to procurement teams on request."
      />

      <section className="section section-light section-grid compliance-section">
        <div className="container">
          {isEmpty && (
            <p className="cms-section-empty">
              {syncStatus.isLoading ? 'Loading…' : 'This page is being updated. Please contact us for compliance documents.'}
            </p>
          )}

          {certs.length > 0 && (
            <>
              <h2 className="compliance-heading" data-reveal>Certifications &amp; Registrations</h2>
              <div className="cert-grid">
                {certs.map((c, i) => (
                  <article key={`${c.name}-${i}`} className="cert-card mh-spot" data-reveal={i % 3}>
                    <BadgeCheck size={22} className="cert-icon" aria-hidden="true" />
                    <h3 className="cert-name">{c.name}</h3>
                    <dl className="cert-dl">
                      {filled(c.issuer) && (<div><dt>Issued by</dt><dd>{c.issuer}</dd></div>)}
                      {filled(c.certNumber) && (<div><dt>Certificate No.</dt><dd className="is-mono">{c.certNumber}</dd></div>)}
                      {filled(c.validUntil) && (<div><dt>Valid until</dt><dd>{c.validUntil}</dd></div>)}
                      {filled(c.scope) && (<div><dt>Scope</dt><dd>{c.scope}</dd></div>)}
                    </dl>
                    {filled(c.link) && (
                      <a href={c.link} target="_blank" rel="noopener noreferrer" className="cert-link">
                        <span>View certificate</span>
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </>
          )}

          {policies.length > 0 && (
            <>
              <h2 className="compliance-heading" data-reveal>Policies &amp; Commitments</h2>
              <div className="policy-list">
                {policies.map((p, i) => (
                  <article key={`${p.title}-${i}`} className="policy-item" data-reveal={i % 2}>
                    <span className="policy-num">{String(i + 1).padStart(2, '0')}</span>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </article>
                ))}
              </div>
            </>
          )}

          <Link to="/company" className="compliance-company-link">
            <span>Statutory registration details (LLPIN, GSTIN, Udyam)</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <CTASection
        title="Need Compliance Documents?"
        description="Request certificate copies, undertakings or declarations required for your vendor evaluation."
      />
    </div>
  );
}
