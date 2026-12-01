import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle, Wand2 } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { useAuth } from '../../context/AuthContext';

const S = {
  card: { background: '#ffffff', border: '1px solid rgba(18, 58, 114, 0.15)', borderRadius: '12px', padding: '28px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)', marginTop: '24px' },
  label: { fontSize: '11px', color: '#334155', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' },
  hint: { fontSize: '11px', color: '#94a3b8', marginTop: '3px', display: 'block' },
  input: { width: '100%', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 10px', color: '#0f172a', fontSize: '13.5px' },
  field: { marginBottom: '14px' },
};

// Draft text only; loaded into the form on request, never published by default.
const DRAFT = {
  title: 'Technology Partner for Government & PSUs',
  intro:
    'We design, build and support AI-enabled and digital systems for public sector organisations, with delivery models suited to government procurement.',
  pointsText: [
    'AI/ML solutions with Hindi and English language support',
    'On-premise or MeitY-empanelled cloud deployment',
    'On-site resources and annual maintenance support',
    'Registered on GeM for direct procurement',
  ].join('\n'),
};

const toForm = (d) => ({
  enabled: Boolean(d?.enabled),
  title: d?.title || '',
  intro: d?.intro || '',
  pointsText: (d?.points || []).join('\n'),
  profilePdfUrl: d?.profilePdfUrl || '',
  profileLabel: d?.profileLabel || '',
});

export default function HomeGovtEditor() {
  const { canEdit } = useAuth();
  const [form, setForm] = useState(() => toForm(cmsService.getHomeGovt()));
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    const unsub = cmsService.subscribe('home_govt', (d) => {
      if (d) setForm(toForm(d));
    });
    return unsub;
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (!canEdit) return;
    const url = form.profilePdfUrl.trim();
    if (url && !/^(https?:\/\/|\/)/.test(url)) {
      setAlert({ type: 'error', message: 'Company profile link must start with https:// or /' });
      return;
    }
    setSaving(true);
    setAlert({ type: '', message: '' });
    try {
      await cmsService.updateHomeGovt({
        enabled: form.enabled,
        title: form.title.trim(),
        intro: form.intro.trim(),
        points: form.pointsText.split('\n').map((x) => x.trim()).filter(Boolean),
        profilePdfUrl: url,
        profileLabel: form.profileLabel.trim(),
      });
      setAlert({ type: 'success', message: form.enabled ? 'Saved. The section is live on the home page.' : 'Saved. The section is hidden (not enabled).' });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to save' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-editor-card" style={S.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Home: Government &amp; PSU Section</h3>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0, maxWidth: '620px' }}>
            Shown on the home page between Services and Projects. Projects marked Central/State Government or PSU appear in it automatically.
          </p>
        </div>
        <button type="button" className="btn btn-sm" disabled={!canEdit} onClick={() => setForm((f) => ({ ...f, ...DRAFT }))} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Wand2 size={14} />
          <span>Load suggested draft</span>
        </button>
      </div>

      {alert.message && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', background: alert.type === 'success' ? '#f0fdf4' : '#fef2f2', border: alert.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca', color: alert.type === 'success' ? '#15803d' : '#b91c1c' }}>
          {alert.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{alert.message}</span>
        </div>
      )}

      <fieldset disabled={!canEdit} style={{ border: 'none', padding: 0, margin: 0 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, color: '#0f172a', marginBottom: '16px', cursor: 'pointer' }}>
          <input type="checkbox" checked={form.enabled} onChange={(e) => set('enabled', e.target.checked)} />
          Show this section on the home page
        </label>
        <div style={S.field}>
          <label style={S.label}>Title</label>
          <input type="text" value={form.title} onChange={(e) => set('title', e.target.value)} style={S.input} />
        </div>
        <div style={S.field}>
          <label style={S.label}>Intro</label>
          <textarea rows={2} value={form.intro} onChange={(e) => set('intro', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
        </div>
        <div style={S.field}>
          <label style={S.label}>Key Points</label>
          <textarea rows={4} value={form.pointsText} onChange={(e) => set('pointsText', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
          <span style={S.hint}>One per line. Remove “Registered on GeM” unless the GeM registration is active.</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
          <div style={S.field}>
            <label style={S.label}>Company Profile PDF link</label>
            <input type="text" placeholder="https://… or /company-profile.pdf" value={form.profilePdfUrl} onChange={(e) => set('profilePdfUrl', e.target.value)} style={S.input} />
            <span style={S.hint}>Leave empty to hide the download button. A PDF placed in the site’s public folder is served from “/filename.pdf”.</span>
          </div>
          <div style={S.field}>
            <label style={S.label}>Button label</label>
            <input type="text" placeholder="Download Company Profile" value={form.profileLabel} onChange={(e) => set('profileLabel', e.target.value)} style={S.input} />
          </div>
        </div>
      </fieldset>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving || !canEdit}>
          <Save size={15} />
          <span>{saving ? 'Saving…' : 'Save Section'}</span>
        </button>
      </div>
    </div>
  );
}
