import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Award, Users, ArrowRight } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import { hasValue } from '../data/companyProfileFields';
import SectionHeading from '../components/common/SectionHeading';
import CTASection from '../components/common/CTASection';
import './AboutPage.scss';

const ethosPillars = [
  {
    title: 'Ethical Stewardship',
    description: 'Upholding moral integrity, unambiguous client advocacy, and responsible engineering in every deployed system.'
  },
  {
    title: 'Institutional Resilience',
    description: 'Building software architectures and governance frameworks that stand unyielding across generational shifts.'
  },
  {
    title: 'Long-Horizon Value',
    description: 'Prioritizing enduring client sovereignty and computational robustness over short-term expedience.'
  }
];

export default function AboutPage() {
  const [about, setAbout] = useState(cmsService.getAboutProfile());
  const [company, setCompany] = useState(cmsService.getCompanyProfile());

  useEffect(() => {
    const unsubAbout = cmsService.subscribe('about_profile', setAbout);
    const unsubCompany = cmsService.subscribe('company_profile', setCompany);
    return () => {
      unsubAbout();
      unsubCompany();
    };
  }, []);

  // Everything factual below comes from the CMS; empty data hides the section.
  const a = about || {};
  const c = company || {};
  const highlights = (a.highlights || []).filter((h) => hasValue(h?.value) && hasValue(h?.label));
  const milestones = (a.milestones || []).filter((m) => hasValue(m?.year) && hasValue(m?.title));
  const overviewParas = hasValue(a.overview)
    ? a.overview.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean)
    : [];
  const team = a.team || {};
  const teamBreakdown = (team.breakdown || []).filter((t) => hasValue(t?.role) && hasValue(t?.count));
  const hasTeam = hasValue(team.total) || teamBreakdown.length > 0;

  const glanceFacts = [
    ['Legal Name', c.legalName],
    ['Constitution', c.entityType],
    ['Incorporated', c.incorporationDate],
    ['LLPIN', c.llpin],
    ['MSME Status', c.udyamCategory && `${c.udyamCategory} Enterprise (Udyam registered)`],
    ['Team Strength', hasValue(team.total) && `${team.total}${team.asOf ? ` (as of ${team.asOf})` : ''}`],
    ['Headquarters', a.headquarters],
  ].filter(([, v]) => hasValue(v) && v);

  return (
    <div className="about-page-root">
      {/* Page Header Banner */}
      <section className="page-header-banner about-header-banner about-hero-static-section" aria-label="About MurtiHub Technologies">
        <div className="about-hero-bg-container" aria-hidden="true">
          <img
            src="/images/about/about-hero-bg.jpg"
            alt="MurtiHub Technologies Headquarters Atrium"
            className="about-hero-bg-img"
          />
          <div className="about-hero-overlay" />
          <div className="about-hero-grid-mesh" />
        </div>

        <div className="container about-hero-container">
          <div className="about-hero-content">


            <h1 className="banner-title text-display">
              Digital <span className="title-gradient">Sovereignty.</span>
            </h1>

            <div className="banner-accent-spine" aria-hidden="true">
              <div className="accent-line" />
              <div className="accent-dot" />
            </div>

            <p className="banner-desc lead-paragraph">
              Engineering mission-critical systems and distributed enterprise architectures.
            </p>

            <div className="banner-credentials-strip">
              <div className="credential-chip">
                <ShieldCheck size={18} className="chip-icon" />
                <div className="chip-meta">
                  <strong className="chip-title">Sovereign Code</strong>
                  <span className="chip-sub">Full Client Ownership</span>
                </div>
              </div>
              <div className="credential-chip">
                <Lock size={18} className="chip-icon" />
                <div className="chip-meta">
                  <strong className="chip-title">Zero-Debt</strong>
                  <span className="chip-sub">Deterministic Quality</span>
                </div>
              </div>
              <div className="credential-chip">
                <Award size={18} className="chip-icon" />
                <div className="chip-meta">
                  <strong className="chip-title">Direct Access</strong>
                  <span className="chip-sub">Partner-Led Engineering</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Highlights (CMS) */}
      {highlights.length > 0 && (
        <section className="about-stats-strip">
          <div className="container">
            <div className="about-stats-grid">
              {highlights.map((stat, idx) => (
                <div key={idx} className="about-stat-box">
                  <span className="box-val">{stat.value}</span>
                  <span className="box-lbl">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Company Overview & At-a-Glance (CMS) */}
      {(overviewParas.length > 0 || glanceFacts.length > 0) && (
        <section className="section section-surface about-overview-section">
          <div className="container">
            <div className="about-overview-grid">
              <div className="overview-text">
                <span className="overview-eyebrow">WHO WE ARE</span>
                <h2 className="text-h2">Company Overview</h2>
                {overviewParas.map((para, i) => (
                  <p key={i} className={i === 0 ? 'lead-paragraph' : ''}>{para}</p>
                ))}
              </div>

              {glanceFacts.length > 0 && (
                <aside className="overview-facts" aria-label="Company at a glance">
                  <h3 className="facts-title">At a Glance</h3>
                  <dl>
                    {glanceFacts.map(([label, value]) => (
                      <div key={label} className="fact-row">
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link to="/company" className="facts-link">
                    <span>Full statutory details</span>
                    <ArrowRight size={14} />
                  </Link>
                </aside>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Origin & Founding Narrative */}
      <section className="section section-light about-narrative-section">
        <div className="container">
          <div className="about-narrative-grid">
            <div className="narrative-left">
              <h2 className="narrative-title text-h2">
                Systems That Endure.
              </h2>
            </div>

            <div className="narrative-right">
              <p className="lead-paragraph">
                MurtiHub Technologies is founded on a core principle: enterprise technology
                must be engineered with mathematical precision and lasting permanence,
                not ephemeral hype cycles.
              </p>
              <p>
                We write software from first principles—delivering scalable distributed platforms,
                zero-trust security boundaries, and high-concurrency systems backed by verified
                benchmarks and enduring institutional stewardship.
              </p>

              <div className="narrative-pillars">
                <div className="pillar-bullet">
                  <Lock size={18} className="text-accent" />
                  <div>
                    <strong>Cryptographic Boundaries</strong>
                    <p>End-to-end mTLS encryption and zero-trust perimeter isolation.</p>
                  </div>
                </div>
                <div className="pillar-bullet">
                  <Users size={18} className="text-accent" />
                  <div>
                    <strong>Partner-Led Governance</strong>
                    <p>Direct collaboration with senior architects from architecture to deploy.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Journey / Milestones (CMS) */}
      {milestones.length > 0 && (
        <section className="section section-light about-timeline-section">
          <div className="container">
            <SectionHeading
              eyebrow="Our Journey"
              title="Milestones."
              description="Key moments in the growth of the firm."
            />
            <ol className="about-timeline">
              {milestones.map((m, i) => (
                <li key={`${m.year}-${i}`} className="timeline-item">
                  <span className="timeline-year">{m.year}</span>
                  <div className="timeline-body">
                    <h3 className="timeline-title">{m.title}</h3>
                    {hasValue(m.description) && <p>{m.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Team (CMS) */}
      {hasTeam && (
        <section className="section section-surface about-team-section">
          <div className="container">
            <SectionHeading
              eyebrow="Our Team"
              title="People Behind The Work."
              description={hasValue(a.teamNote) ? a.teamNote : 'In-house professionals across engineering, data and delivery.'}
            />
            <div className="team-grid">
              {hasValue(team.total) && (
                <div className="team-total">
                  <span className="team-total-val">{team.total}</span>
                  <span className="team-total-lbl">Total team strength{hasValue(team.asOf) ? ` · as of ${team.asOf}` : ''}</span>
                </div>
              )}
              {teamBreakdown.map((t, i) => (
                <div key={`${t.role}-${i}`} className="team-role">
                  <span className="team-role-count">{t.count}</span>
                  <span className="team-role-name">{t.role}</span>
                </div>
              ))}
            </div>
            <Link to="/leadership" className="team-leadership-link">
              <span>Meet our leadership</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      )}

      {/* Organizational Ethos */}
      <section className="section section-surface about-ethos-section">
        <div className="container">
          <SectionHeading
            eyebrow="Core Values"
            title="Engineering With Purpose."
            description="Our foundational operational commitments to every enterprise engagement."
          />

          <div className="ethos-cards-grid">
            {ethosPillars.map((pillar, idx) => (
              <div key={idx} className="ethos-pillar-card">
                <span className="pillar-number">0{idx + 1}</span>
                <h3 className="pillar-title">{pillar.title}</h3>
                <p className="pillar-description">{pillar.description}</p>
                <div className="pillar-hairline"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        title="Ready To Engineer Your Next System?"
        description="Schedule a direct technical consultation with our systems architects to evaluate your architecture."
      />
    </div>
  );
}