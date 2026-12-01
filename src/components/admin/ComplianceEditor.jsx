import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, CheckCircle2, AlertCircle, ExternalLink, Wand2 } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { useAuth } from '../../context/AuthContext';
import { suggestedPolicies } from '../../data/complianceTemplates';

const S = {
  card: { background: '#ffffff', border: '1px solid rgba(18, 58, 114, 0.15)', borderRadius: '12px', padding: '28px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)' },
  section: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '18px', marginBottom: '20px' },
  item: { background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px', marginBottom: '12px' },
  sectionTitle: { fontSize: '12px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', margin: 0, letterSpacing: '0.06em' },
  label: { fontSize: '11px', color: '#334155', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' },
  hint: { fontSize: '11px', color: '#94a3b8', marginTop: '3px', display: 'block' },
  input: { width: '100%', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 10px', color: '#0f172a', fontSize: '13.5px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' },
  del: { background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '6px' },
};

const CERT_FIELDS = [
  { key: 'name', label: 'Certification / Registration', placeholder: 'e.g. ISO/IEC 27001:2022' },
  { key: 'issuer', label: 'Issued by', placeholder: 'Certification body' },
  { key: 'certNumber', label: 'Certificate No.' },
  { key: 'validUntil', label: 'Valid until', placeholder: 'e.g. 31 Mar 2028' },
  { key: 'scope', label: 'Scope', placeholder: 'As printed on certificate' },
  { key: 'link', label: 'Certificate link (optional)', placeholder: 'https://…' },
];

const normalize = (d) => ({ certifications: d?.certifications || [], policies: d?.policies || [] });
const trimObj = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));

export default function ComplianceEditor() {
  const { canEdit } = useAuth();
  const [form, setForm] = useState(() => normalize(cmsService.getCompliance()));
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    const unsub = cmsService.subscribe('compliance', (d) => {
      if (d) setForm(normalize(d));
    });
    return unsub;
  }, []);

  const setItem = (list, idx, key, value) =>
    setForm((f) => ({ ...f, [list]: f[list].map((it, i) => (i === idx ? { ...it, [key]: value } : it)) }));
  const addItem = (list, item) => setForm((f) => ({ ...f, [list]: [...f[list], item] }));
  const removeItem = (list, idx) => setForm((f) => ({ ...f, [list]: f[list].filter((_, i) => i !== idx) }));

  const loadPolicies = () => {
    const have = new Set(form.policies.map((p) => (p.title || '').trim().toLowerCase()));
    const toAdd = suggestedPolicies.filter((p) => !have.has(p.title.toLowerCase()));
    setForm((f) => ({ ...f, policies: [...f.policies, ...toAdd.map((p) => ({ ...p }))] }));
    setAlert({ type: 'success', message: toAdd.length ? `${toAdd.length} draft policy statements added. Keep only those the firm actually follows, then Save.` : 'All suggested statements are already present.' });
  };

  const handleSave = async () => {
    if (!canEdit) return;
    setSaving(true);
    setAlert({ type: '', message: '' });
    try {
      const data = {
        certifications: form.certifications.map(trimObj).filter((c) => c.name),
        policies: form.policies.map(trimObj).filter((p) => p.title && p.text),
      };
      await cmsService.updateCompliance(data);
      setAlert({ type: 'success', message: 'Compliance page saved and live on /compliance.' });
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
          <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Certifications &amp; Compliance</h3>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0, maxWidth: '620px' }}>
            Content of <code>/compliance</code>. Empty sections are hidden.
          </p>
        </div>
        <a href="/compliance" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <ExternalLink size={14} />
          <span>View page</span>
        </a>
      </div>

      <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '18px', background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e' }}>
        Add a certification (ISO, CMMI, etc.) only when you hold a valid certificate from an accredited body. Listing a certification
        you do not hold is a false claim and can lead to disqualification or debarment.
      </div>

      {alert.message && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', background: alert.type === 'success' ? '#f0fdf4' : '#fef2f2', border: alert.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca', color: alert.type === 'success' ? '#15803d' : '#b91c1c' }}>
          {alert.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{alert.message}</span>
        </div>
      )}

      <fieldset disabled={!canEdit} style={{ border: 'none', padding: 0, margin: 0 }}>
        <div style={S.section}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 style={S.sectionTitle}>Certifications &amp; Registrations</h4>
            <button type="button" className="btn btn-sm" onClick={() => addItem('certifications', {})} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={14} />
              <span>Add Certification</span>
            </button>
          </div>
          {form.certifications.length === 0 && <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>None added.</p>}
          {form.certifications.map((c, idx) => (
            <div key={idx} style={S.item}>
              <div style={S.grid}>
                {CERT_FIELDS.map((f) => (
                  <div key={f.key}>
                    <label style={S.label}>{f.label}</label>
                    <input type="text" placeholder={f.placeholder || ''} value={c[f.key] || ''} onChange={(e) => setItem('certifications', idx, f.key, e.target.value)} style={S.input} />
                  </div>
                ))}
              </div>
              <div style={{ textAlign: 'right' }}>
                <button type="button" style={S.del} onClick={() => removeItem('certifications', idx)} title="Remove"><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>

        <div style={S.section}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px', flexWrap: 'wrap' }}>
            <h4 style={S.sectionTitle}>Policies &amp; Commitments</h4>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="btn btn-sm" onClick={loadPolicies} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Wand2 size={14} />
                <span>Load suggested statements</span>
              </button>
              <button type="button" className="btn btn-sm" onClick={() => addItem('policies', { title: '', text: '' })} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={14} />
                <span>Add Policy</span>
              </button>
            </div>
          </div>
          {form.policies.length === 0 && <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>None added.</p>}
          {form.policies.map((p, idx) => (
            <div key={idx} style={S.item}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', marginBottom: '8px' }}>
                <div style={{ flex: 1 }}>
                  <label style={S.label}>Title</label>
                  <input type="text" value={p.title || ''} onChange={(e) => setItem('policies', idx, 'title', e.target.value)} style={S.input} />
                </div>
                <button type="button" style={S.del} onClick={() => removeItem('policies', idx)} title="Remove"><Trash2 size={15} /></button>
              </div>
              <label style={S.label}>Statement</label>
              <textarea rows={3} value={p.text || ''} onChange={(e) => setItem('policies', idx, 'text', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
            </div>
          ))}
        </div>
      </fieldset>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving || !canEdit}>
          <Save size={15} />
          <span>{saving ? 'Saving…' : 'Save Compliance'}</span>
        </button>
      </div>
    </div>
  );
}
