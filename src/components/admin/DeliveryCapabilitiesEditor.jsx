import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, CheckCircle2, AlertCircle, Wand2 } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { useAuth } from '../../context/AuthContext';
import { suggestedDeliveryCapabilities } from '../../data/serviceTemplates';

const S = {
  card: { background: '#ffffff', border: '1px solid rgba(18, 58, 114, 0.15)', borderRadius: '12px', padding: '28px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)' },
  item: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', marginBottom: '14px' },
  label: { fontSize: '11px', color: '#334155', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' },
  hint: { fontSize: '11px', color: '#94a3b8', marginTop: '3px', display: 'block' },
  input: { width: '100%', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 10px', color: '#0f172a', fontSize: '13.5px' },
};

const toForm = (d) => ({
  title: d?.title || '',
  intro: d?.intro || '',
  groups: (d?.groups || []).map((g) => ({ title: g.title || '', itemsText: (g.items || []).join('\n') })),
});

export default function DeliveryCapabilitiesEditor() {
  const { canEdit } = useAuth();
  const [form, setForm] = useState(() => toForm(cmsService.getDeliveryCapabilities()));
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    const unsub = cmsService.subscribe('delivery_capabilities', (data) => {
      if (data) setForm(toForm(data));
    });
    return unsub;
  }, []);

  const setGroup = (idx, key, value) =>
    setForm((f) => ({ ...f, groups: f.groups.map((g, i) => (i === idx ? { ...g, [key]: value } : g)) }));

  const loadSuggested = () => {
    const hasContent = form.groups.some((g) => g.title || g.itemsText);
    if (hasContent && !window.confirm('Replace the current form contents with the suggested draft? (Nothing is saved until you click Save.)')) return;
    setForm(toForm(suggestedDeliveryCapabilities));
    setAlert({ type: 'success', message: 'Draft loaded. Remove any line the team cannot actually deliver, then Save.' });
  };

  const handleSave = async () => {
    if (!canEdit) return;
    setSaving(true);
    setAlert({ type: '', message: '' });
    try {
      const data = {
        title: form.title.trim(),
        intro: form.intro.trim(),
        groups: form.groups
          .map((g) => ({ title: g.title.trim(), items: g.itemsText.split('\n').map((x) => x.trim()).filter(Boolean) }))
          .filter((g) => g.title && g.items.length > 0),
      };
      await cmsService.updateDeliveryCapabilities(data);
      setAlert({
        type: 'success',
        message: data.groups.length > 0 ? 'Delivery capabilities saved and live on /services.' : 'Saved with no groups; the section is hidden on /services.',
      });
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
          <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Delivery Capabilities</h3>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0, maxWidth: '620px' }}>
            Shown below the services list: language support, deployment options, engagement models, security practices.
            Hidden when empty.
          </p>
        </div>
        <button type="button" className="btn btn-sm" onClick={loadSuggested} disabled={!canEdit} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <div>
            <label style={S.label}>Section Title</label>
            <input type="text" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} style={S.input} />
          </div>
          <div>
            <label style={S.label}>Intro Line</label>
            <input type="text" value={form.intro} onChange={(e) => setForm((f) => ({ ...f, intro: e.target.value }))} style={S.input} />
          </div>
        </div>

        {form.groups.map((g, idx) => (
          <div key={idx} style={S.item}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', marginBottom: '10px' }}>
              <div style={{ flex: 1 }}>
                <label style={S.label}>Group Title</label>
                <input type="text" value={g.title} onChange={(e) => setGroup(idx, 'title', e.target.value)} style={S.input} />
              </div>
              <button type="button" onClick={() => setForm((f) => ({ ...f, groups: f.groups.filter((_, i) => i !== idx) }))} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '8px' }} title="Remove group">
                <Trash2 size={15} />
              </button>
            </div>
            <label style={S.label}>Items</label>
            <textarea rows={4} value={g.itemsText} onChange={(e) => setGroup(idx, 'itemsText', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
            <span style={S.hint}>One per line</span>
          </div>
        ))}

        <button type="button" className="btn btn-sm" onClick={() => setForm((f) => ({ ...f, groups: [...f.groups, { title: '', itemsText: '' }] }))} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={14} />
          <span>Add Group</span>
        </button>
      </fieldset>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving || !canEdit}>
          <Save size={15} />
          <span>{saving ? 'Saving…' : 'Save Delivery Capabilities'}</span>
        </button>
      </div>
    </div>
  );
}
