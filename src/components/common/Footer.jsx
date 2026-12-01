import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowUpRight } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import './Footer.scss';

export default function Footer() {
  const [brand, setBrand] = useState(cmsService.getBrand());
  const [company, setCompany] = useState(cmsService.getCompanyProfile());

  useEffect(() => {
    const unsub = cmsService.subscribe('brand', setBrand);
    const unsubCompany = cmsService.subscribe('company_profile', setCompany);
    return () => {
      unsub();
      unsubCompany();
    };
  }, []);

  // Statutory identifiers: shown only once an admin has entered them.
  const legalItems = [
    company?.legalName,
    company?.llpin && `LLPIN: ${company.llpin}`,
    company?.gstin && `GSTIN: ${company.gstin}`,
    company?.udyam && `Udyam: ${company.udyam}`,
  ].filter(Boolean);

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container">
        <div className="footer-rows">
          {/* Row 1: Brand Info */}
          <div className="footer-row footer-row-info">
            <Link to="/" className="footer-brand">
              <div className="footer-emblem-wrap">
                <img
                  src="/images/MHLOGO.png"
                  alt="MurtiHub Technologies Logo"
                  className="footer-emblem"
                />
              </div>
              <div className="footer-brand-titles">
                <span className="footer-brand-name">{brand.companyName || 'MurtiHub Technologies'}</span>
                <span className="footer-tagline">{brand.tagline || 'Engineering A More Open Tomorrow'}</span>
              </div>
            </Link>
            <p className="footer-description">
              {brand.description || 'We build digital solutions, scalable web systems, and modern products that help businesses innovate and grow.'}
            </p>
          </div>

          {/* Row 2: Contact */}
          <div className="footer-row footer-row-inquiries">
            <div className="footer-inquiry-meta">
              <span className="footer-label-badge">Contact</span>
            </div>
            <div className="footer-inquiry-actions">
              <Link to="/contact" className="footer-email-btn">
                <span>Contact Us</span>
                <ArrowUpRight size={14} />
              </Link>
              <a href={`mailto:${brand.email || 'enquiry@murtihub.co.in'}`} className="footer-email-btn">
                <Mail size={14} />
                <span>{brand.email || 'enquiry@murtihub.co.in'}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Statutory Identity Strip */}
        {(legalItems.length > 0 || company?.registeredAddress) && (
          <div className="footer-legal">
            {legalItems.length > 0 && (
              <p className="footer-legal-ids">{legalItems.join('  •  ')}</p>
            )}
            {company?.registeredAddress && (
              <p className="footer-legal-address">
                Registered Office: {company.registeredAddress.replace(/\s*\n\s*/g, ', ')}
              </p>
            )}
            <Link to="/company" className="footer-legal-link">Company Information</Link>
          </div>
        )}

        {/* Bottom Copyright & Legal Strip */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            {brand.copyright || '© 2026 MurtiHub Technologies. All rights reserved.'}
          </p>
          <div className="footer-motto">
            <span className="motto-diamond">◆</span>
            <span>{brand.motto || 'Ideas today, impact tomorrow'}</span>
          </div>
          <div className="footer-meta">
            <span>{brand.legalStructure || 'Limited Liability Partnership'} • Est. {brand.incorporationYear || '2026'}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
