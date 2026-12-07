import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import './Services.scss';

export default function ServiceCard({ service, index }) {
  const { id, title, description, tags, cardLayout } = service;
  const tagList = Array.isArray(tags) ? tags : [];

  return (
    <article
      className={`service-card mh-spot layout-${cardLayout || 'default'} card-index-${index}`}
      data-service-id={id}
      data-reveal={index}
    >
      <Link to="/services" className="service-card-link" aria-label={`${title} — view service details`}>
        <div className="service-card-top">
          <span className="service-number-badge">{id || String(index + 1).padStart(2, '0')}</span>
          <span className="service-card-arrow" aria-hidden="true">
            <ArrowUpRight size={18} />
          </span>
        </div>

        <div className="service-card-body">
          <h3 className="service-title">{title}</h3>
          <p className="service-desc">{description}</p>
        </div>

        {tagList.length > 0 && (
          <ul className="service-tags-list" aria-label="Focus areas">
            {tagList.map((tag) => (
              <li key={tag} className="tag-text">
                {tag}
              </li>
            ))}
          </ul>
        )}
        <span className="service-card-beam" aria-hidden="true" />
      </Link>
    </article>
  );
}
