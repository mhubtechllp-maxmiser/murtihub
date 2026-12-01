import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ExternalLink, ArrowRight } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import CTASection from '../components/common/CTASection';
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
      <section className="page-header-banner">
        <div className="container">
          <span className="banner-eyebrow">CERTIFICATIONS &amp; COMPLIANCE</span>
          <h1 className="banner-title text-display">Standards We Hold Ourselves To.</h1>
          <p className="banner-desc lead-paragraph">
            Registrations, certifications and the policies that govern how we handle client data, people and
            delivery. Copies of certificates are available to procurement teams on request.
          </p>
        </div>
      </section>

      <section className="section section-light compliance-section">
        <div className="container">
          {isEmpty && (
            <p className="compliance-empty">
              {syncStatus.isLoading ? 'Loading…' : 'This page is being updated. Please contact us for compliance documents.'}
            </p>
          )}

          {certs.length > 0 && (
            <>
              <h2 className="compliance-heading">Certifications &amp; Registrations</h2>
              <div className="cert-grid">
                {certs.map((c, i) => (
                  <article key={`${c.name}-${i}`} className="cert-card">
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
              <h2 className="compliance-heading">Policies &amp; Commitments</h2>
              <div className="policy-list">
                {policies.map((p, i) => (
                  <article key={`${p.title}-${i}`} className="policy-item">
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
