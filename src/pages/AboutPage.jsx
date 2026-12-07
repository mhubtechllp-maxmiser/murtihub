import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Award, Users, ArrowRight, ChevronRight, Cpu, Scale, Infinity as InfinityIcon } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cmsService } from '../services/cmsService';
import { hasValue } from '../data/companyProfileFields';
import SectionHeading from '../components/common/SectionHeading';
import CTASection from '../components/common/CTASection';
import './AboutPage.scss';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const ethosPillars = [
  {
    icon: Scale,
    title: 'Ethical Stewardship',
    description: 'Upholding moral integrity, unambiguous client advocacy, and responsible engineering in every deployed system.',
    image: '/images/pillars/pillar-people.jpg',
  },
  {
    icon: ShieldCheck,
    title: 'Institutional Resilience',
    description: 'Building software architectures and governance frameworks that stand unyielding across generational shifts.',
    image: '/images/pillars/pillar-tech.jpg',
  },
  {
    icon: InfinityIcon,
    title: 'Long-Horizon Value',
    description: 'Prioritizing enduring client sovereignty and computational robustness over short-term expedience.',
    image: '/images/pillars/pillar-impact.jpg',
  },
];

const principles = [
  {
    icon: Cpu,
    title: 'First-Principles Engineering',
    text: 'Scalable distributed platforms and high-concurrency systems, backed by verified benchmarks.',
  },
  {
    icon: Lock,
    title: 'Cryptographic Boundaries',
    text: 'End-to-end mTLS encryption and zero-trust perimeter isolation.',
  },
  {
    icon: Users,
    title: 'Partner-Led Governance',
    text: 'Direct collaboration with senior architects from architecture to deploy.',
  },
];

export default function AboutPage() {
  const [about, setAbout] = useState(cmsService.getAboutProfile());
  const [company, setCompany] = useState(cmsService.getCompanyProfile());
  const valuesRef = useRef(null);

  // Core values: as you scroll, the cards are dealt in one by one
  useLayoutEffect(() => {
    const root = valuesRef.current;
    if (!root) return undefined;
    const mm = gsap.matchMedia();

    // one card's entrance, placed on a timeline at `at`
    const deal = (tl, card, i, at) => {
      tl.fromTo(
        card,
        { y: 180, xPercent: [-10, 0, 10][i % 3], rotate: [-9, 0, 9][i % 3], scale: 0.86, opacity: 0, transformOrigin: '50% 100%' },
        { y: 0, xPercent: 0, rotate: 0, scale: 1, opacity: 1, duration: 1, ease: 'power3.out' },
        at
      )
        .fromTo(card.querySelector('.value-card-bg img'), { scale: 1.4 }, { scale: 1, duration: 1.2, ease: 'power2.out' }, at)
        .fromTo(card.querySelector('.value-card-icon'), { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.6, ease: 'back.out(2)' }, at + 0.35)
        .fromTo(card.querySelector('.value-card-num'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6 }, at + 0.4)
        .fromTo(card.querySelectorAll('.value-card-body > *'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 }, at + 0.5)
        .fromTo(card.querySelector('.value-card-line'), { scaleX: 0 }, { scaleX: 1, duration: 0.6 }, at + 0.6);
    };

    // Desktop: the section locks on screen, then each scroll step deals the next card
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.value-card', root);
      const fits = () => root.offsetHeight <= window.innerHeight;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          // centre the section if it fits, otherwise lock once its bottom reaches the screen
          start: () => (fits() ? 'center center' : 'bottom bottom'),
          end: () => `+=${window.innerHeight * cards.length * 0.75}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      cards.forEach((card, i) => deal(tl, card, i, i * 1.1));
      tl.to({}, { duration: 0.5 }); // short hold with all cards in place before unlocking
    });

    // Mobile: cards are stacked, so each one deals in as it reaches the screen
    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('.value-card', root).forEach((card, i) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: card, start: 'top 95%', end: 'top 55%', scrub: 0.8 },
        });
        deal(tl, card, i, 0);
      });
    });

    return () => mm.revert();
  }, []);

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
      {/* Hero: copy on the left, office photo in a tilted rounded frame on the right */}
      <section className="about-hero" aria-labelledby="about-hero-title">
        <div className="about-hero-shape" aria-hidden="true">
          <div className="about-hero-shape-inner">
            <img src="/images/about/about-hero-bg.jpg" alt="" />
          </div>
        </div>

        <div className="container about-hero-inner">
          <nav className="about-hero-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">About</span>
          </nav>

          <span className="about-hero-eyebrow">About MurtiHub</span>

          <h1 className="about-hero-title" id="about-hero-title">
            <span className="about-hero-line"><span>Engineering</span></span>
            <span className="about-hero-line"><span>Digital</span></span>
            <span className="about-hero-line about-hero-accent"><span>Sovereignty.</span></span>
          </h1>

          <p className="about-hero-desc">
            Mission-critical systems and distributed enterprise architectures, built to be owned and built to last.
          </p>

          <Link to="/contact" className="about-hero-write">
            <span>Write to us</span>
            <span className="about-hero-write-btn" aria-hidden="true">
              <ArrowRight size={16} />
            </span>
          </Link>

          <ul className="about-hero-creds">
            <li><ShieldCheck size={15} aria-hidden="true" /> Sovereign Code</li>
            <li><Lock size={15} aria-hidden="true" /> Zero-Debt</li>
            <li><Award size={15} aria-hidden="true" /> Direct Access</li>
          </ul>
        </div>
      </section>

      {/* Key Highlights (CMS) */}
      {highlights.length > 0 && (
        <section className="about-stats-strip">
          <div className="container">
            <div className="about-stats-grid">
              {highlights.map((stat, idx) => (
                <div key={idx} className="about-stat-box mh-spot" data-reveal={idx}>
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
              <div className="overview-text" data-reveal>
                <span className="overview-eyebrow">WHO WE ARE</span>
                <h2 className="text-h2">Company Overview</h2>
                {overviewParas.map((para, i) => (
                  <p key={i} className={i === 0 ? 'lead-paragraph' : ''}>{para}</p>
                ))}
              </div>

              {glanceFacts.length > 0 && (
                <aside className="overview-facts" aria-label="Company at a glance" data-reveal="1">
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
      <section className="section about-principle-section">
        <div className="container">
          <div className="principle-head">
            <div className="principle-head-left" data-reveal>
              <span className="narrative-eyebrow">Our Founding Principle</span>
              <h2 className="principle-title">
                Systems That <em>Endure.</em>
              </h2>
            </div>

            <blockquote className="principle-quote" data-reveal="1">
              <span className="principle-quote-mark" aria-hidden="true">&ldquo;</span>
              <p>
                Enterprise technology must be engineered with mathematical precision and lasting
                permanence, not ephemeral hype cycles.
              </p>
              <footer>The principle MurtiHub Technologies is founded on</footer>
            </blockquote>
          </div>

          <div className="principle-cards">
            {principles.map(({ icon: Icon, title, text }, i) => (
              <article key={title} className="principle-card mh-spot" data-reveal={i}>
                <div className="principle-card-top">
                  <span className="principle-card-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="principle-card-num">0{i + 1}</span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="principle-card-line" aria-hidden="true" />
              </article>
            ))}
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
                <li key={`${m.year}-${i}`} className="timeline-item" data-reveal={i}>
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
                <div key={`${t.role}-${i}`} className="team-role mh-spot" data-reveal={i}>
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
      <section className="section about-values-section" ref={valuesRef}>
        <div className="container">
          <div className="values-head">
            <div data-reveal>
              <span className="narrative-eyebrow">Core Values</span>
              <h2 className="values-title">
                Engineering With <em>Purpose.</em>
              </h2>
            </div>
            <p className="values-intro" data-reveal="1">
              Our foundational operational commitments to every enterprise engagement.
            </p>
          </div>

          <div className="values-grid">
            {ethosPillars.map(({ icon: Icon, title, description, image }, idx) => (
              <article key={title} className="value-card">
                <div className="value-card-bg" aria-hidden="true">
                  <img src={image} alt="" loading="lazy" decoding="async" />
                </div>
                <span className="value-card-border" aria-hidden="true" />

                <div className="value-card-top">
                  <span className="value-card-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="value-card-num">0{idx + 1}</span>
                </div>

                <div className="value-card-body">
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>

                <span className="value-card-line" aria-hidden="true" />
              </article>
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
