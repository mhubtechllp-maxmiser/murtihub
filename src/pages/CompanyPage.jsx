import React, { useState, useEffect } from 'react';
import { ExternalLink, AlertCircle, RefreshCw, Download } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import {
  companyProfileSections,
  MCA_MASTER_DATA_URL,
  hasValue,
} from '../data/companyProfileFields';
import CTASection from '../components/common/CTASection';
import './CompanyPage.scss';

export default function CompanyPage() {
  const [profile, setProfile] = useState(cmsService.getCompanyProfile());
  const [syncStatus, setSyncStatus] = useState(cmsService.getStatus());
  const [homeGovt, setHomeGovt] = useState(cmsService.getHomeGovt());

  useEffect(() => {
    const unsubProfile = cmsService.subscribe('company_profile', setProfile);
    const unsubGovt = cmsService.subscribe('home_govt', setHomeGovt);
    const unsubStatus = cmsService.subscribe('__status__', (s) => setSyncStatus({ ...s }));
    return () => {
      unsubGovt();
      unsubProfile();
      unsubStatus();
    };
  }, []);

  const p = profile || {};
  const partners = Array.isArray(p.partners)
    ? p.partners.filter((x) => hasValue(x?.name))
    : [];

  // Only sections that contain at least one filled field are rendered.
  const sections = companyProfileSections
    .map((section) => ({
      ...section,
      rows: section.fields.filter((f) => hasValue(p[f.key])),
    }))
    .filter((section) => section.rows.length > 0);

  const isEmpty = sections.length === 0 && partners.length === 0;

  return (
    <div className="company-page-root">
      <section className="page-header-banner">
        <div className="container">
          <span className="banner-eyebrow">COMPANY INFORMATION</span>
          <h1 className="banner-title text-display">{p.legalName || 'Corporate & Statutory Details'}</h1>
          <p className="banner-desc lead-paragraph">
            Registration, tax and statutory details of the firm, published for clients, government
            departments and public sector buyers. All entries correspond to our official
            registration documents, which are available on request for due diligence.
          </p>
          {hasValue(homeGovt?.profilePdfUrl) && (
            <a href={homeGovt.profilePdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary company-profile-btn">
              <Download size={15} />
              <span>{homeGovt.profileLabel || 'Download Company Profile'}</span>
            </a>
          )}
        </div>
      </section>

      <section className="section section-light company-details-section">
        <div className="container">
          {syncStatus.isError && (
            <div className="cms-status-banner cms-error" role="alert">
              <AlertCircle size={18} />
              <span>Could not load company details: {syncStatus.error}</span>
              <button type="button" className="retry-btn" onClick={() => cmsService.initRemoteSync(true).catch(() => {})}>
                <RefreshCw size={14} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {isEmpty ? (
            <p className="company-empty">
              {syncStatus.isLoading ? 'Loading company details…' : 'Company details are being updated. Please contact us for registration documents.'}
            </p>
          ) : (
            <div className="company-grid">
              {sections.map((section) => (
                <article key={section.id} className="company-card">
                  <h2 className="company-card-title">{section.title}</h2>
                  <dl className="company-dl">
                    {section.rows.map((f) => (
                      <div key={f.key} className="company-row">
                        <dt>{f.label}</dt>
                        <dd className={f.mono ? 'is-mono' : ''}>{p[f.key]}</dd>
                      </div>
                    ))}
                  </dl>
                  {section.id === 'identity' && hasValue(p.llpin) && (
                    <a className="company-verify-link" href={MCA_MASTER_DATA_URL} target="_blank" rel="noopener noreferrer">
                      <span>Verify LLPIN on MCA master data</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </article>
              ))}

              {partners.length > 0 && (
                <article className="company-card company-card-wide">
                  <h2 className="company-card-title">Designated Partners</h2>
                  <table className="company-table">
                    <thead>
                      <tr>
                        <th scope="col">Name</th>
                        <th scope="col">Designation</th>
                        <th scope="col">DIN / DPIN</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partners.map((pt, i) => (
                        <tr key={`${pt.name}-${i}`}>
                          <td>{pt.name}</td>
                          <td>{pt.designation || 'Designated Partner'}</td>
                          <td className="is-mono">{pt.din || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </article>
              )}
            </div>
          )}
        </div>
      </section>

      <CTASection
        title="Need Our Registration Documents?"
        description="Government and PSU procurement teams can request certified copies of incorporation, GST, MSME and financial documents for vendor evaluation."
      />
    </div>
  );
}
