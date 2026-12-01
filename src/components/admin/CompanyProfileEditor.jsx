import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { useAuth } from '../../context/AuthContext';
import { companyProfileSections, emptyCompanyProfile } from '../../data/companyProfileFields';

const S = {
  card: { background: '#ffffff', border: '1px solid rgba(18, 58, 114, 0.15)', borderRadius: '12px', padding: '28px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)' },
  section: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '18px', marginBottom: '20px' },
  sectionTitle: { fontSize: '12px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', margin: '0 0 14px 0', letterSpacing: '0.06em' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' },
  label: { fontSize: '11px', color: '#334155', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' },
  hint: { fontSize: '11px', color: '#94a3b8', marginTop: '3px', display: 'block' },
  input: { width: '100%', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 10px', color: '#0f172a', fontSize: '13.5px' },
};

export default function CompanyProfileEditor() {
  const { canEdit } = useAuth();
  const [form, setForm] = useState(() => ({ ...emptyCompanyProfile(), ...(cmsService.getCompanyProfile() || {}) }));
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    const unsub = cmsService.subscribe('company_profile', (data) => {
      if (data) setForm({ ...emptyCompanyProfile(), ...data });
    });
    return unsub;
  }, []);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const setPartner = (idx, key, value) =>
    setForm((f) => {
      const partners = [...(f.partners || [])];
      partners[idx] = { ...partners[idx], [key]: value };
      return { ...f, partners };
    });

  const addPartner = () =>
    setForm((f) => ({ ...f, partners: [...(f.partners || []), { name: '', designation: 'Designated Partner', din: '' }] }));

  const removePartner = (idx) =>
    setForm((f) => ({ ...f, partners: (f.partners || []).filter((_, i) => i !== idx) }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setAlert({ type: '', message: '' });
    try {
      const cleaned = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
      );
      cleaned.partners = (form.partners || [])
        .map((p) => ({ name: (p.name || '').trim(), designation: (p.designation || '').trim(), din: (p.din || '').trim() }))
        .filter((p) => p.name);
      await cmsService.updateCompanyProfile(cleaned);
      setAlert({ type: 'success', message: 'Company profile saved. Filled fields are now live on /company and in the footer.' });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to save company profile' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-editor-card" style={S.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Company Profile & Statutory Details</h3>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0, maxWidth: '640px' }}>
            Shown on the public <code>/company</code> page and the footer. Empty fields are hidden.
          </p>
        </div>
        <a href="/company" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <ExternalLink size={14} />
          <span>View public page</span>
        </a>
      </div>

      <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e' }}>
        Enter values only from official documents (LLP Incorporation Certificate, GST, Udyam, DPIIT, GeM).
        Tender evaluators cross-check the website against submitted documents; any mismatch can lead to bid rejection.
      </div>

      {alert.message && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', background: alert.type === 'success' ? '#f0fdf4' : '#fef2f2', border: alert.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca', color: alert.type === 'success' ? '#15803d' : '#b91c1c' }}>
          {alert.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{alert.message}</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        <fieldset disabled={!canEdit} style={{ border: 'none', padding: 0, margin: 0 }}>
          {companyProfileSections.map((section) => (
            <div key={section.id} style={S.section}>
              <h4 style={S.sectionTitle}>{section.title}</h4>
              <div style={S.grid}>
                {section.fields.map((f) => (
                  <div key={f.key} style={f.multiline ? { gridColumn: '1 / -1' } : undefined}>
                    <label style={S.label} htmlFor={`cp-${f.key}`}>{f.label}</label>
                    {f.multiline ? (
                      <textarea id={`cp-${f.key}`} rows={3} value={form[f.key] || ''} onChange={(e) => setField(f.key, e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                    ) : (
                      <input id={`cp-${f.key}`} type="text" value={form[f.key] || ''} onChange={(e) => setField(f.key, e.target.value)} style={{ ...S.input, fontFamily: f.mono ? 'monospace' : undefined }} />
                    )}
                    {f.hint && <span style={S.hint}>{f.hint}</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div style={S.section}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h4 style={{ ...S.sectionTitle, margin: 0 }}>Designated Partners</h4>
              <button type="button" className="btn btn-sm" onClick={addPartner} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={14} />
                <span>Add Partner</span>
              </button>
            </div>
            {(form.partners || []).length === 0 && (
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>No partners added. Use the names and DIN/DPIN exactly as filed with MCA.</p>
            )}
            {(form.partners || []).map((p, idx) => (
              <div key={idx} style={{ ...S.grid, alignItems: 'end', marginBottom: '12px' }}>
                <div>
                  <label style={S.label}>Name</label>
                  <input type="text" value={p.name || ''} onChange={(e) => setPartner(idx, 'name', e.target.value)} style={S.input} />
                </div>
                <div>
                  <label style={S.label}>Designation</label>
                  <input type="text" value={p.designation || ''} onChange={(e) => setPartner(idx, 'designation', e.target.value)} style={S.input} />
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'end' }}>
                  <div style={{ flex: 1 }}>
                    <label style={S.label}>DIN / DPIN</label>
                    <input type="text" value={p.din || ''} onChange={(e) => setPartner(idx, 'din', e.target.value)} style={{ ...S.input, fontFamily: 'monospace' }} />
                  </div>
                  <button type="button" onClick={() => removePartner(idx)} title="Remove partner" style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '8px' }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving || !canEdit}>
            <Save size={15} />
            <span>{saving ? 'Saving…' : 'Save Company Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
