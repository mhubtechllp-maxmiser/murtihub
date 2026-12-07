import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import './CTASection.scss';

const RINGS = [0, 1, 2, 3, 4, 5];

export default function CTASection({
  title = "Let's Build What Comes Next.",
  description = "Have an idea, system or digital challenge? Let's engineer the next step together, directly with our senior architects.",
}) {
  const [brand, setBrand] = useState(cmsService.getBrand());
  const cardRef = useRef(null);

  useEffect(() => {
    const unsub = cmsService.subscribe('brand', setBrand);
    return () => unsub();
  }, []);

  // Rings lean gently toward the pointer
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--tx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      card.style.setProperty('--ty', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    const onLeave = () => {
      card.style.setProperty('--tx', '0');
      card.style.setProperty('--ty', '0');
    };
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
    return () => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const email = brand.email || 'enquiry@murtihub.co.in';

  return (
    <section className="cta-section-wrapper" aria-label="Initiate Engagement">
      <div className="cta-bezel" data-reveal>
        <div className="cta-card" ref={cardRef}>
          <div className="cta-rings" aria-hidden="true">
            {RINGS.map((i) => (
              <span key={i} className="cta-ring" style={{ '--i': i }} />
            ))}
          </div>

          <div className="cta-content">
            <h2 className="cta-title">{title}</h2>
            <p className="cta-description">{description}</p>

            <div className="cta-actions">
              <Link to="/contact" className="cta-pill">
                <span className="cta-pill-label">Book a discovery call</span>
                <span className="cta-pill-orb" aria-hidden="true">
                  <ArrowRight size={14} />
                </span>
              </Link>
              <a href={`mailto:${email}`} className="cta-pill">
                <span className="cta-pill-label">Email our architects</span>
                <span className="cta-pill-orb" aria-hidden="true">
                  <ArrowUpRight size={14} />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
