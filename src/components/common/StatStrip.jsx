import React, { useState, useEffect } from 'react';
import { cmsService } from '../../services/cmsService';
import { useCounter } from '../../hooks/useCounter';
import './StatStrip.scss';

function StatItem({ stat, isLast, index }) {
  const [count, elementRef] = useCounter(stat.number, 1.8);

  return (
    <div className="stat-item mh-spot" ref={elementRef} data-reveal={index}>
      <div className="stat-figure">
        <span className="stat-number">{count}</span>
        <span className="stat-suffix">{stat.suffix}</span>
      </div>
      <div className="stat-meta">
        <span className="stat-label">{stat.label}</span>
        <p className="stat-desc">{stat.description}</p>
      </div>
      {!isLast && <div className="stat-separator" aria-hidden="true"></div>}
    </div>
  );
}

export default function StatStrip({ stats: initialStats, theme = 'light' }) {
  const [stats, setStats] = useState(initialStats || cmsService.getTrustStats());

  useEffect(() => {
    if (initialStats) {
      setStats(initialStats);
      return;
    }
    const unsub = cmsService.subscribe('trust_stats', (newStats) => {
      setStats(newStats);
    });
    return () => unsub();
  }, [initialStats]);

  const statList = Array.isArray(stats) ? stats : [];
  if (statList.length === 0) {
    return null; // Don't render empty stat bar
  }

  return (
    <section className={`stat-strip-section theme-${theme}`} aria-label="Institutional Key Statistics">
      <div className="container">
        <div className="stat-strip-container">
          {statList.map((stat, idx) => (
            <StatItem
              key={stat.id || idx}
              stat={stat}
              index={idx}
              isLast={idx === statList.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
