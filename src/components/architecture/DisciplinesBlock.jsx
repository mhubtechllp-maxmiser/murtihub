import React from 'react';
import { architectureData } from '../../data/architectureData';
import './DisciplinesBlock.scss';

export default function DisciplinesBlock() {
  const { disciplines } = architectureData;

  return (
    <div className="disciplines-container">
      <div className="disciplines-header" data-reveal>
        <span className="disciplines-status-badge">
          <span className="badge-dot" aria-hidden="true" />
          Active Telemetry Verified
        </span>
        <h2 className="disciplines-title">{disciplines.subheading}</h2>
        <p className="disciplines-desc">{disciplines.description}</p>
      </div>

      <div className="disciplines-indicators-grid">
        {disciplines.indicators.map((ind, idx) => (
          <div key={idx} className="indicator-card mh-spot" data-reveal={idx}>
            <div className="indicator-value">{ind.value}</div>
            <div className="indicator-label">{ind.label}</div>
            <div className="indicator-note">{ind.note}</div>
            <div className="indicator-hairline"></div>
          </div>
        ))}
      </div>
    </div>
  );
}
