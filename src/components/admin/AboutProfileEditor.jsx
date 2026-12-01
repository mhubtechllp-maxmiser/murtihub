import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { useAuth } from '../../context/AuthContext';

const S = {
  card: { background: '#ffffff', border: '1px solid rgba(18, 58, 114, 0.15)', borderRadius: '12px', padding: '28px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)' },
  section: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '18px', marginBottom: '20px' },
  sectionTitle: { fontSize: '12px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', margin: 0, letterSpacing: '0.06em' },
  label: { fontSize: '11px', color: '#334155', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' },
  hint: { fontSize: '11px', color: '#94a3b8', marginTop: '3px', display: 'block' },
  input: { width: '100%', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 10px', color: '#0f172a', fontSize: '13.5px' },
  row: { display: 'flex', gap: '10px', alignItems: 'flex-end', marginBottom: '10px', flexWrap: 'wrap' },
  del: { background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '8px' },
};

const empty = () => ({
  overview: '',
  headquarters: '',
  highlights: [],
  milestones: [],
  team: { total: '', asOf: '', breakdown: [] },
  teamNote: '',
});

const normalize = (d) => {
  const base = empty();
  const x = { ...base, ...(d || {}) };
  x.team = { ...base.team, ...(x.team || {}) };
  return x;
};

const trimObj = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));

function SectionHeader({ title, hint, onAdd, addLabel }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', gap: '12px' }}>
      <div>
        <h4 style={S.sectionTitle}>{title}</h4>
        {hint && <span style={S.hint}>{hint}</span>}
      </div>
      {onAdd && (
        <button type="button" className="btn btn-sm" onClick={onAdd} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <Plus size={14} />
          <span>{addLabel}</span>
        </button>
      )}
    </div>
  );
}

function Field({ label, flex = 1, children }) {
  return (
    <div style={{ flex, minWidth: '140px' }}>
      <label style={S.label}>{label}</label>
      {children}
    </div>
  );
}

export default function AboutProfileEditor() {
  const { canEdit } = useAuth();
  const [form, setForm] = useState(() => normalize(cmsService.getAboutProfile()));
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    const unsub = cmsService.subscribe('about_profile', (data) => {
      if (data) setForm(normalize(data));
    });
    return unsub;
  }, []);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setTeam = (key, value) => setForm((f) => ({ ...f, team: { ...f.team, [key]: value } }));

  // Generic list helpers for top-level arrays and team.breakdown
  const getList = (f, path) => (path === 'breakdown' ? f.team.breakdown : f[path]) || [];
  const putList = (f, path, list) => (path === 'breakdown' ? { ...f, team: { ...f.team, breakdown: list } } : { ...f, [path]: list });
  const addItem = (path, item) => setForm((f) => putList(f, path, [...getList(f, path), item]));
  const removeItem = (path, idx) => setForm((f) => putList(f, path, getList(f, path).filter((_, i) => i !== idx)));
  const setItem = (path, idx, key, value) =>
    setForm((f) => {
      const list = [...getList(f, path)];
      list[idx] = { ...list[idx], [key]: value };
      return putList(f, path, list);
    });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    setSaving(true);
    setAlert({ type: '', message: '' });
    try {
      const cleaned = {
        overview: form.overview.trim(),
        headquarters: form.headquarters.trim(),
        teamNote: form.teamNote.trim(),
        highlights: form.highlights.map(trimObj).filter((h) => h.value && h.label),
        milestones: form.milestones.map(trimObj).filter((m) => m.year && m.title),
        team: {
          total: String(form.team.total || '').trim(),
          asOf: (form.team.asOf || '').trim(),
          breakdown: form.team.breakdown.map(trimObj).filter((t) => t.role && t.count),
        },
      };
      await cmsService.updateAboutProfile(cleaned);
      setAlert({ type: 'success', message: 'About page content saved. Filled sections are now live on /about.' });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to save About content' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-editor-card" style={S.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>About Page Content</h3>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0, maxWidth: '640px' }}>
            Company overview, key figures, milestones and team strength on <code>/about</code>. Empty sections are hidden.
            Legal name, LLPIN and incorporation date are taken from the Company &amp; Statutory Info tab.
          </p>
        </div>
        <a href="/about" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <ExternalLink size={14} />
          <span>View public page</span>
        </a>
      </div>

      <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '20px', background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e' }}>
        Every figure here (team size, projects, years) must be provable with documents such as payroll/EPFO records,
        work orders or completion certificates. Evaluators may ask for proof.
      </div>

      {alert.message && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', background: alert.type === 'success' ? '#f0fdf4' : '#fef2f2', border: alert.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca', color: alert.type === 'success' ? '#15803d' : '#b91c1c' }}>
          {alert.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{alert.message}</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        <fieldset disabled={!canEdit} style={{ border: 'none', padding: 0, margin: 0 }}>
          {/* Overview */}
          <div style={S.section}>
            <SectionHeader title="Company Overview" hint="2–4 short paragraphs. Leave a blank line between paragraphs." />
            <textarea rows={8} value={form.overview} onChange={(e) => set('overview', e.target.value)} style={{ ...S.input, resize: 'vertical', marginBottom: '12px' }} />
            <Field label="Headquarters (City, State)">
              <input type="text" value={form.headquarters} onChange={(e) => set('headquarters', e.target.value)} style={S.input} />
            </Field>
          </div>

          {/* Highlights */}
          <div style={S.section}>
            <SectionHeader
              title="Key Highlights Strip"
              hint="Short verifiable figures, e.g. value “2021” + label “Year Founded”. 3–4 items work best."
              onAdd={() => addItem('highlights', { value: '', label: '' })}
              addLabel="Add Highlight"
            />
            {form.highlights.map((h, i) => (
              <div key={i} style={S.row}>
                <Field label="Value">
                  <input type="text" value={h.value || ''} onChange={(e) => setItem('highlights', i, 'value', e.target.value)} style={S.input} />
                </Field>
                <Field label="Label" flex={2}>
                  <input type="text" value={h.label || ''} onChange={(e) => setItem('highlights', i, 'label', e.target.value)} style={S.input} />
                </Field>
                <button type="button" onClick={() => removeItem('highlights', i)} style={S.del} title="Remove"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>

          {/* Milestones */}
          <div style={S.section}>
            <SectionHeader
              title="Journey / Milestones"
              hint="Listed in the order entered. e.g. Year “2022” · “Incorporated as LLP” · short description."
              onAdd={() => addItem('milestones', { year: '', title: '', description: '' })}
              addLabel="Add Milestone"
            />
            {form.milestones.map((m, i) => (
              <div key={i} style={S.row}>
                <Field label="Year / Date">
                  <input type="text" value={m.year || ''} onChange={(e) => setItem('milestones', i, 'year', e.target.value)} style={S.input} />
                </Field>
                <Field label="Title" flex={2}>
                  <input type="text" value={m.title || ''} onChange={(e) => setItem('milestones', i, 'title', e.target.value)} style={S.input} />
                </Field>
                <Field label="Description (optional)" flex={3}>
                  <input type="text" value={m.description || ''} onChange={(e) => setItem('milestones', i, 'description', e.target.value)} style={S.input} />
                </Field>
                <button type="button" onClick={() => removeItem('milestones', i)} style={S.del} title="Remove"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>

          {/* Team */}
          <div style={S.section}>
            <SectionHeader
              title="Team Strength"
              hint="Count only people on payroll / formal contract. Add a role-wise breakdown if available."
              onAdd={() => addItem('breakdown', { role: '', count: '' })}
              addLabel="Add Role"
            />
            <div style={S.row}>
              <Field label="Total Team Size">
                <input type="text" value={form.team.total} onChange={(e) => setTeam('total', e.target.value)} style={S.input} />
              </Field>
              <Field label="As of (e.g. Dec 2026)">
                <input type="text" value={form.team.asOf} onChange={(e) => setTeam('asOf', e.target.value)} style={S.input} />
              </Field>
              <Field label="Section note (optional)" flex={3}>
                <input type="text" value={form.teamNote} onChange={(e) => set('teamNote', e.target.value)} style={S.input} />
              </Field>
            </div>
            {form.team.breakdown.map((t, i) => (
              <div key={i} style={S.row}>
                <Field label="Role / Department" flex={3}>
                  <input type="text" value={t.role || ''} onChange={(e) => setItem('breakdown', i, 'role', e.target.value)} style={S.input} />
                </Field>
                <Field label="Count">
                  <input type="text" value={t.count || ''} onChange={(e) => setItem('breakdown', i, 'count', e.target.value)} style={S.input} />
                </Field>
                <button type="button" onClick={() => removeItem('breakdown', i)} style={S.del} title="Remove"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        </fieldset>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving || !canEdit}>
            <Save size={15} />
            <span>{saving ? 'Saving…' : 'Save About Content'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
