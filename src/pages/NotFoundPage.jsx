import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import './NotFoundPage.scss';

export default function NotFoundPage() {
  return (
    <div className="not-found-page-root">
      <div className="nf-bg" aria-hidden="true">
        <div className="nf-grid" />
        <div className="nf-glow" />
      </div>
      <div className="container">
        <div className="not-found-card">
          <div className="nf-code" aria-hidden="true">
            <span>4</span>
            <img src="/images/hero/mh-emblem.webp" alt="" width="800" height="832" />
            <span>4</span>
          </div>
          <span className="error-code">Route Unresolved</span>
          <h1 className="not-found-title">
            This page has <em>drifted off the map.</em>
          </h1>
          <p className="not-found-desc">
            The address you requested does not exist on this site. Check the URL, or head back
            to the homepage.
          </p>

          <div className="nf-actions">
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={16} />
              <span>Back to Home</span>
            </Link>
            <Link to="/contact" className="btn btn-outline">
              <Mail size={16} />
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
