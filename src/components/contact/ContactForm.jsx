import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import './ContactForm.scss';

const PROJECT_TYPES = [
  'Agentic & Generative AI Solutions',
  'Web Development',
  'Application Development',
  'CMS Websites',
  'CRM & Enterprise Systems',
  'UI/UX Design',
  'General Partner Inquiry',
];

const EMPTY = { name: '', email: '', company: '', projectType: PROJECT_TYPES[0], message: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// An input that sits inside the sentence and grows with what is typed
function InlineField({ id, label, value, placeholder, onChange, type = 'text', required, invalid }) {
  const width = `${Math.max(placeholder.length, value.length) + 2.5}ch`;
  return (
    <span className={`cf-inline${value ? ' is-filled' : ''}${invalid ? ' is-invalid' : ''}`}>
      <label htmlFor={id} className="cf-sr">
        {label}
      </label>
      <input
        id={id}
        name={id.replace('contact-', '')}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        required={required}
        aria-invalid={invalid || undefined}
        autoComplete={type === 'email' ? 'email' : id === 'contact-name' ? 'name' : 'organization'}
        style={{ width }}
      />
    </span>
  );
}

export default function ContactForm() {
  const [formData, setFormData] = useState(EMPTY);
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const valid = {
    name: formData.name.trim().length > 0,
    email: EMAIL_RE.test(formData.email.trim()),
    message: formData.message.trim().length > 0,
  };
  const done = Object.values(valid).filter(Boolean).length;
  const progress = done / 3;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);

    if (!valid.name || !valid.email || !valid.message) {
      setStatus({
        state: 'error',
        message: !valid.email && formData.email.trim()
          ? 'That email address does not look right. Please check it.'
          : 'Please complete all required fields (Name, Email, Message).',
      });
      return;
    }

    setIsSubmitting(true);
    setStatus({ state: 'idle', message: '' });

    try {
      const res = await cmsService.submitContactForm(formData);
      setStatus({
        state: 'success',
        message:
          res?.message ||
          'Inquiry logged successfully. A designated partner or senior architect will respond within 24 hours.',
      });
      setFormData(EMPTY);
      setTouched(false);
    } catch (err) {
      console.error('Submission error:', err);
      setStatus({
        state: 'error',
        message: err.message || 'An error occurred while submitting your consultation inquiry. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status.state === 'success') {
    return (
      <div className="cf-card cf-success" role="status">
        <span className="cf-success-icon" aria-hidden="true">
          <CheckCircle2 size={44} strokeWidth={1.6} />
        </span>
        <h3>Message received.</h3>
        <p>{status.message}</p>
        <button type="button" className="cf-again" onClick={() => setStatus({ state: 'idle', message: '' })}>
          <RotateCcw size={15} aria-hidden="true" />
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className={`cf-card${isSubmitting ? ' is-sending' : ''}`} onSubmit={handleSubmit} noValidate>
      <div className="cf-head">
        <div>
          <span className="cf-kicker">Start a conversation</span>
          <h2 className="cf-title">Tell us what you're building.</h2>
        </div>
        <div
          className="cf-progress"
          style={{ '--p': progress }}
          role="progressbar"
          aria-label="Required fields completed"
          aria-valuemin={0}
          aria-valuemax={3}
          aria-valuenow={done}
        >
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle r="16" cx="18" cy="18" />
            <circle r="16" cx="18" cy="18" pathLength="100" />
          </svg>
          <span>
            {done}/3
          </span>
        </div>
      </div>

      {status.state === 'error' && (
        <div className="cf-alert" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{status.message}</span>
        </div>
      )}

      {/* the form reads as a sentence */}
      <p className="cf-sentence">
        Hi, I&apos;m{' '}
        <InlineField
          id="contact-name"
          label="Your name (required)"
          value={formData.name}
          placeholder="your name"
          onChange={handleChange}
          required
          invalid={touched && !valid.name}
        />{' '}
        from{' '}
        <InlineField
          id="contact-company"
          label="Company or organisation (optional)"
          value={formData.company}
          placeholder="company (optional)"
          onChange={handleChange}
        />
        . You can reach me at{' '}
        <InlineField
          id="contact-email"
          type="email"
          label="Your email (required)"
          value={formData.email}
          placeholder="name@company.com"
          onChange={handleChange}
          required
          invalid={touched && !valid.email}
        />
        .
      </p>

      <fieldset className="cf-services">
        <legend>I&apos;d like help with</legend>
        <div className="cf-chips">
          {PROJECT_TYPES.map((type) => (
            <label key={type} className={`cf-chip${formData.projectType === type ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name="projectType"
                value={type}
                checked={formData.projectType === type}
                onChange={handleChange}
              />
              <span>{type}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={`cf-message${touched && !valid.message ? ' is-invalid' : ''}`}>
        <label htmlFor="contact-message">
          A little about the project <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows="4"
          required
          value={formData.message}
          onChange={handleChange}
          placeholder="Goals, timelines, the problem you want solved…"
          aria-invalid={(touched && !valid.message) || undefined}
        />
        <span className="cf-count" aria-hidden="true">
          {formData.message.length}
        </span>
      </div>

      <div className="cf-foot">
        <p className="cf-note">Your details stay confidential and are read only by our partners.</p>
        <button type="submit" className="cf-send" disabled={isSubmitting}>
          <span className="cf-send-label">{isSubmitting ? 'Sending…' : 'Send message'}</span>
          <span className="cf-send-plane" aria-hidden="true">
            <Send size={17} />
          </span>
        </button>
      </div>
    </form>
  );
}
