import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import './Projects.scss';

export default function ProjectCard({ project, index }) {
  const { id, slug, name, status, description, image, liveUrl, clientName, clientType, sector, year, scope, outcome } = project;
  const caseMeta = [clientType, sector, year].filter((x) => x && x.trim());
  const projectUrl = liveUrl || `https://${slug}.murtihub.co.in`;

  return (
    <article
      className={`project-editorial-card mh-spot card-idx-${index}`}
      data-project-id={id}
    >
      <a
        href={projectUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="project-card-link"
        aria-label={`Open live deployment for ${name}`}
      >
        {/* Visual Media Container */}
        <div className="project-media-wrapper">
          <div className="project-browser-bar" aria-hidden="true">
            <span />
            <span />
            <span />
            <em>{projectUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</em>
          </div>
          <div className="project-image-pan">
            <img
              src={image}
              alt={name}
              className="project-image"
              loading="lazy"
            />
          </div>
          <div className="project-image-gradient" aria-hidden="true" />
          <span className="project-shine" aria-hidden="true" />
          <span className="project-visit-cursor" aria-hidden="true">
            Visit <ArrowUpRight size={14} />
          </span>

          <div className="project-overlay-header">
            <span className="project-index-num">{id}</span>
            <div className={`status-beacon ${status?.toUpperCase() === 'LIVE' || status?.toUpperCase() === 'DEPLOYED' ? 'status-live' : ''}`}>
              <span className="live-pulse-dot" aria-hidden="true" />
              <span className="status-text">{status}</span>
            </div>
          </div>
        </div>

        {/* Editorial Information Block: Name, Description & Live Site Action */}
        <div className="project-body-content">
          <div className="project-header">
            <h3 className="project-headline">{name}</h3>
          </div>

          {caseMeta.length > 0 && (
            <p className="project-case-meta">{caseMeta.join('  ·  ')}</p>
          )}

          <p className="project-summary">{description}</p>

          {(clientName || scope || outcome) && (
            <dl className="project-case-details">
              {clientName && (
                <div>
                  <dt>Client</dt>
                  <dd>{clientName}</dd>
                </div>
              )}
              {scope && (
                <div>
                  <dt>Scope</dt>
                  <dd>{scope}</dd>
                </div>
              )}
              {outcome && (
                <div>
                  <dt>Outcome</dt>
                  <dd>{outcome}</dd>
                </div>
              )}
            </dl>
          )}

          <div className="project-live-action">
            <span className="project-live-link">
              <span>View Live Site</span>
              <ArrowUpRight size={15} className="live-link-icon" aria-hidden="true" />
            </span>
          </div>
        </div>
      </a>
      <span className="project-card-glare" aria-hidden="true" />
    </article>
  );
}