import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Check } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import './GovtSection.scss';

const GOVT_TYPES = ['Central Government', 'State Government', 'PSU'];
const filled = (v) => typeof v === 'string' && v.trim() !== '';

// Home-page block for Government / PSU buyers. Renders only when an admin has
// enabled it and given it content; Government & PSU projects are pulled from
// the projects collection (clientType), never hard-coded.
export default function GovtSection() {
  const [data, setData] = useState(cmsService.getHomeGovt());
  const [projects, setProjects] = useState(cmsService.getProjects() || []);

  useEffect(() => {
    const u1 = cmsService.subscribe('home_govt', setData);
    const u2 = cmsService.subscribe('projects', (v) => setProjects(v || []));
    return () => {
      u1();
      u2();
    };
  }, []);

  if (!data || !data.enabled) return null;

  const points = (data.points || []).filter(filled);
  const govtProjects = (Array.isArray(projects) ? projects : []).filter((p) => GOVT_TYPES.includes(p.clientType)).slice(0, 4);
  if (!filled(data.title) && points.length === 0 && govtProjects.length === 0) return null;

  return (
    <section className="section home-govt-section" aria-label="Government and PSU">
      <div className="container">
        <div className="govt-grid">
          <div className="govt-main">
            <span className="govt-eyebrow">GOVERNMENT &amp; PSU</span>
            <h2 className="text-h2 govt-title">{data.title || 'Working With the Public Sector'}</h2>
            {filled(data.intro) && <p className="lead-paragraph govt-intro">{data.intro}</p>}

            {points.length > 0 && (
              <ul className="govt-points">
                {points.map((pt, i) => (
                  <li key={i}>
                    <Check size={16} aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="govt-actions">
              {filled(data.profilePdfUrl) && (
                <a href={data.profilePdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <Download size={15} />
                  <span>{data.profileLabel || 'Download Company Profile'}</span>
                </a>
              )}
              <Link to="/company" className="btn btn-outline govt-btn-outline">
                <span>Company Information</span>
                <ArrowRight size={15} />
              </Link>
              <Link to="/compliance" className="govt-text-link">
                <span>Certifications &amp; Compliance</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {govtProjects.length > 0 && (
            <aside className="govt-projects" aria-label="Government and PSU engagements">
              <h3 className="govt-projects-title">Recent Public Sector Engagements</h3>
              <ul>
                {govtProjects.map((p) => (
                  <li key={p.slug || p.id}>
                    <strong>{p.name}</strong>
                    <span>{[p.clientName || p.clientType, p.year].filter(filled).join(' · ')}</span>
                  </li>
                ))}
              </ul>
              <Link to="/projects" className="govt-text-link">
                <span>All projects</span>
                <ArrowRight size={14} />
              </Link>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
