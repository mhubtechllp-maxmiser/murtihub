import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { footerNavigation } from '../../data/navigation';
import ThemeToggle from './ThemeToggle';
import './Footer.scss';

const exploreLinks = footerNavigation.filter((l) => ['/', '/about', '/services', '/projects', '/leadership', '/partners'].includes(l.path));
const companyLinks = [
  ...footerNavigation.filter((l) => ['/company', '/compliance', '/contact'].includes(l.path)),
  { label: 'Architecture', path: '/architecture' },
  { label: 'Tech Arsenal', path: '/tech-arsenal' },
  { label: 'The Covenant', path: '/covenant' },
];

const istTime = () =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());

export default function Footer() {
  const [brand, setBrand] = useState(cmsService.getBrand());
  const [company, setCompany] = useState(cmsService.getCompanyProfile());
  const [time, setTime] = useState(istTime);
  const [inView, setInView] = useState(false);
  const footerRef = useRef(null);

  useEffect(() => {
    const unsub = cmsService.subscribe('brand', setBrand);
    const unsubCompany = cmsService.subscribe('company_profile', setCompany);
    return () => {
      unsub();
      unsubCompany();
    };
  }, []);

  // Live office clock (IST)
  useEffect(() => {
    const id = setInterval(() => setTime(istTime()), 30000);
    return () => clearInterval(id);
  }, []);

  // Reveal once the footer scrolls in
  useEffect(() => {
    const el = footerRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Statutory identifiers: shown only once an admin has entered them.
  const legalItems = [
    company?.legalName,
    company?.llpin && `LLPIN: ${company.llpin}`,
    company?.gstin && `GSTIN: ${company.gstin}`,
    company?.udyam && `Udyam: ${company.udyam}`,
  ].filter(Boolean);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className={`site-footer ${inView ? 'is-in' : ''}`} role="contentinfo" ref={footerRef}>
      <div className="container">
        {/* Columns */}
        <div className="ft-cols">
          <div className="ft-brand">
            <Link to="/" className="ft-logo" aria-label={`${brand.shortName || 'MurtiHub'} Technologies, home`}>
              <img src="/images/mh-emblem-sm.webp" alt="" width="128" height="133" />
              <span>
                <strong>{brand.shortName || 'MurtiHub'}</strong>
                <small>Technologies</small>
              </span>
            </Link>
            <p>
              {brand.description ||
                'We build digital solutions, scalable web systems, and modern products that help businesses innovate and grow.'}
            </p>
          </div>

          <nav className="ft-col" aria-label="Explore">
            <h3>Explore</h3>
            <ul>
              {exploreLinks.map((l) => (
                <li key={l.path}>
                  <Link to={l.path}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="ft-col" aria-label="Company">
            <h3>Company</h3>
            <ul>
              {companyLinks.map((l) => (
                <li key={l.path}>
                  <Link to={l.path}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ft-col ft-studio">
            <h3>Studio</h3>
            <ul>
              <li className="ft-meta">
                <span className="ft-live" aria-hidden="true" />
                {time} IST · India
              </li>
              <li className="ft-meta">{brand.tagline || 'Engineering A More Open Tomorrow'}</li>
              <li className="ft-theme">
                <span>Appearance</span>
                <ThemeToggle />
              </li>
            </ul>
          </div>
        </div>

        {(legalItems.length > 0 || company?.registeredAddress) && (
          <div className="ft-legal">
            {legalItems.length > 0 && <p>{legalItems.join('  ·  ')}</p>}
            {company?.registeredAddress && (
              <p>Registered Office: {company.registeredAddress.replace(/\s*\n\s*/g, ', ')}</p>
            )}
          </div>
        )}

        {/* Base line */}
        <div className="ft-base">
          <p>{brand.copyright || '© 2026 MurtiHub Technologies. All rights reserved.'}</p>
          <p className="ft-motto">{brand.motto || 'Ideas today, impact tomorrow'}</p>
          <div className="ft-base-right">
            <span>
              {brand.legalStructure || 'Limited Liability Partnership'} · Est. {brand.incorporationYear || '2026'}
            </span>
            <button type="button" className="ft-top" onClick={scrollTop} aria-label="Back to top">
              <ArrowUp size={15} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
