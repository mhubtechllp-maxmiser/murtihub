import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Copy, Check, Clock, MapPin, ArrowUpRight } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import ContactForm from '../components/contact/ContactForm';
import './ContactPage.scss';

// Office time in India, and whether it's within working hours (Mon–Sat, 10:00–19:00 IST)
const officeNow = () => {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    hour12: false,
    weekday: 'short',
  }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const day = parts.find((p) => p.type === 'weekday')?.value;
  const time = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now);
  return { time, open: day !== 'Sun' && hour >= 10 && hour < 19 };
};

export default function ContactPage() {
  const [brand, setBrand] = useState(cmsService.getBrand());
  const [office, setOffice] = useState(officeNow);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const unsub = cmsService.subscribe('brand', setBrand);
    return unsub;
  }, []);

  useEffect(() => {
    const id = setInterval(() => setOffice(officeNow()), 30000);
    return () => clearInterval(id);
  }, []);

  const email = brand.email || 'enquiry@murtihub.co.in';
  const sla = brand.responseSLA || '< 24 Hours';

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <div className="contact-page-root">
      <section className="ct-hero">
        <div className="ct-bg" aria-hidden="true">
          <span className="ct-orb ct-orb--a" />
          <span className="ct-orb ct-orb--b" />
          <span className="ct-grid" />
        </div>

        <div className="container ct-layout">
          {/* ── Left: copy + direct lines ───────────────────── */}
          <div className="ct-copy">
            <nav className="ct-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <ChevronRight size={13} aria-hidden="true" />
              <span aria-current="page">Contact</span>
            </nav>

            <span className="ct-eyebrow">Initiate Technical Engagement</span>
            <h1 className="ct-title">
              Let&apos;s build what <em>comes next.</em>
            </h1>
            <p className="ct-desc">
              Have an idea, system or digital challenge? Let&apos;s engineer the next step, with direct partner
              consultation and senior systems architects.
            </p>

            <div className="ct-mail">
              <span className="ct-label">Write to us</span>
              <div className="ct-mail-row">
                <a href={`mailto:${email}`} className="ct-mail-link">
                  {email}
                  <ArrowUpRight size={20} aria-hidden="true" />
                </a>
                <button type="button" className={`ct-copy-btn${copied ? ' is-copied' : ''}`} onClick={copyEmail}>
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <ul className="ct-facts">
              <li>
                <span className={`ct-dot${office.open ? ' is-open' : ''}`} aria-hidden="true" />
                <div>
                  <strong>{office.open ? 'In office now' : 'Outside office hours'}</strong>
                  <span>{office.time} IST · Mon–Sat, 10am–7pm</span>
                </div>
              </li>
              <li>
                <Clock size={18} aria-hidden="true" />
                <div>
                  <strong>Reply within {sla.replace(/^<\s*/, '')}</strong>
                  <span>From a partner or senior architect</span>
                </div>
              </li>
              <li>
                <MapPin size={18} aria-hidden="true" />
                <div>
                  <strong>India</strong>
                  <span>Working with teams worldwide</span>
                </div>
              </li>
            </ul>
          </div>

          {/* ── Right: the form ─────────────────────────────── */}
          <div className="ct-form">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
