import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, CheckCircle2, AlertCircle, ExternalLink, ChevronUp, ChevronDown, Wand2 } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { useAuth } from '../../context/AuthContext';
import { suggestedServices } from '../../data/serviceTemplates';

const S = {
  card: { background: '#ffffff', border: '1px solid rgba(18, 58, 114, 0.15)', borderRadius: '12px', padding: '28px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)', marginBottom: '24px' },
  item: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', marginBottom: '14px' },
  label: { fontSize: '11px', color: '#334155', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' },
  hint: { fontSize: '11px', color: '#94a3b8', marginTop: '3px', display: 'block' },
  input: { width: '100%', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 10px', color: '#0f172a', fontSize: '13.5px' },
  icon: { background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', color: '#475569', display: 'inline-flex' },
  grid2: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px', marginTop: '12px' },
};

const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

// Editor keeps list fields as text so typing commas/new lines is not disrupted.
const toForm = (s) => ({
  ...s,
  _key: s.slug || s.id || `new-${Math.random().toString(36).slice(2)}`,
  tagsText: (s.tags || []).join(', '),
  capsText: (s.capabilities || []).join('\n'),
  techText: (s.technologies || []).join(', '),
});

const splitComma = (t) => t.split(',').map((x) => x.trim()).filter(Boolean);
const splitLines = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);

export default function ServicesEditor() {
  const { canEdit } = useAuth();
  const [items, setItems] = useState(() => (cmsService.getServices() || []).map(toForm));
  const [openKey, setOpenKey] = useState(null);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    const unsub = cmsService.subscribe('services', (data) => {
      if (Array.isArray(data)) setItems(data.map(toForm));
    });
    return unsub;
  }, []);

  const update = (idx, key, value) =>
    setItems((list) => list.map((it, i) => (i === idx ? { ...it, [key]: value } : it)));

  const move = (idx, dir) =>
    setItems((list) => {
      const j = idx + dir;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[idx], next[j]] = [next[j], next[idx]];
      return next;
    });

  const remove = (idx) => {
    if (!window.confirm(`Remove "${items[idx].title || 'this service'}"? It is deleted from the site when you save.`)) return;
    setItems((list) => list.filter((_, i) => i !== idx));
  };

  const addBlank = () => {
    const blank = toForm({ title: '', description: '', longDescription: '', tags: [], capabilities: [], technologies: [] });
    setItems((list) => [...list, blank]);
    setOpenKey(blank._key);
  };

  const loadSuggested = () => {
    const existing = new Set(items.map((i) => (i.title || '').trim().toLowerCase()));
    const toAdd = suggestedServices.filter((s) => !existing.has(s.title.toLowerCase())).map(toForm);
    if (toAdd.length === 0) {
      setAlert({ type: 'success', message: 'All suggested services are already in the list.' });
      return;
    }
    setItems((list) => [...list, ...toAdd]);
    setAlert({ type: 'success', message: `${toAdd.length} draft services added below. Review and edit each one, remove what you do not offer, then Save.` });
  };

  const handleSave = async () => {
    if (!canEdit) return;
    const valid = items.filter((it) => (it.title || '').trim());
    if (valid.length === 0) {
      setAlert({ type: 'error', message: 'At least one service with a title is required.' });
      return;
    }
    const slugs = new Set();
    for (const it of valid) {
      const slug = it.slug || slugify(it.title);
      if (slugs.has(slug)) {
        setAlert({ type: 'error', message: `Two services share the URL name "${slug}". Rename one of them.` });
        return;
      }
      slugs.add(slug);
    }

    setSaving(true);
    setAlert({ type: '', message: '' });
    try {
      const payload = valid.map((it, i) => {
        const { _key, tagsText, capsText, techText, _id, __v, createdAt, updatedAt, ...rest } = it;
        return {
          ...rest,
          id: pad(i + 1),
          slug: it.slug || slugify(it.title),
          title: it.title.trim(),
          description: (it.description || '').trim(),
          longDescription: (it.longDescription || '').trim(),
          tags: splitComma(tagsText || ''),
          capabilities: splitLines(capsText || ''),
          technologies: splitComma(techText || ''),
          order: i + 1,
          isPublished: true,
        };
      });
      await cmsService.updateServices(payload);
      setAlert({ type: 'success', message: `${payload.length} services saved and live on /services.` });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to save services' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-editor-card" style={S.card}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Services</h3>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0, maxWidth: '620px' }}>
            Services listed on <code>/services</code>, in this order. Click a service to edit it.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <a href="/services" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ExternalLink size={14} />
            <span>View page</span>
          </a>
          <button type="button" className="btn btn-sm" onClick={loadSuggested} disabled={!canEdit} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Wand2 size={14} />
            <span>Load suggested AI/ML services</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={addBlank} disabled={!canEdit} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={14} />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', marginBottom: '18px', background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e' }}>
        Suggested services are drafts aligned to Government AI/ML tenders. Keep only the services the team can actually deliver
        and support with past work. Nothing is published until you click Save.
      </div>

      {alert.message && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', background: alert.type === 'success' ? '#f0fdf4' : '#fef2f2', border: alert.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca', color: alert.type === 'success' ? '#15803d' : '#b91c1c' }}>
          {alert.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{alert.message}</span>
        </div>
      )}

      <fieldset disabled={!canEdit} style={{ border: 'none', padding: 0, margin: 0 }}>
        {items.length === 0 && <p style={{ fontSize: '13px', color: '#94a3b8' }}>No services yet.</p>}
        {items.map((it, idx) => {
          const open = openKey === it._key;
          return (
            <div key={it._key} style={S.item}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#0284c7', minWidth: '24px' }}>{pad(idx + 1)}</span>
                <button
                  type="button"
                  onClick={() => setOpenKey(open ? null : it._key)}
                  style={{ flex: 1, textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '15px', fontWeight: 600, color: '#0f172a', padding: '4px 0' }}
                >
                  {it.title || <em style={{ color: '#94a3b8' }}>Untitled service</em>}
                </button>
                <button type="button" style={S.icon} onClick={() => move(idx, -1)} title="Move up"><ChevronUp size={16} /></button>
                <button type="button" style={S.icon} onClick={() => move(idx, 1)} title="Move down"><ChevronDown size={16} /></button>
                <button type="button" style={{ ...S.icon, color: '#ef4444' }} onClick={() => remove(idx)} title="Remove"><Trash2 size={15} /></button>
              </div>

              {open && (
                <div>
                  <div style={S.grid2}>
                    <div>
                      <label style={S.label}>Title</label>
                      <input type="text" value={it.title || ''} onChange={(e) => update(idx, 'title', e.target.value)} style={S.input} />
                    </div>
                    <div>
                      <label style={S.label}>Tags</label>
                      <input type="text" value={it.tagsText} onChange={(e) => update(idx, 'tagsText', e.target.value)} style={S.input} />
                      <span style={S.hint}>Comma separated</span>
                    </div>
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <label style={S.label}>Short Description</label>
                    <textarea rows={2} value={it.description || ''} onChange={(e) => update(idx, 'description', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <label style={S.label}>Detailed Description (optional)</label>
                    <textarea rows={3} value={it.longDescription || ''} onChange={(e) => update(idx, 'longDescription', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                  </div>
                  <div style={S.grid2}>
                    <div>
                      <label style={S.label}>Capabilities</label>
                      <textarea rows={5} value={it.capsText} onChange={(e) => update(idx, 'capsText', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                      <span style={S.hint}>One per line</span>
                    </div>
                    <div>
                      <label style={S.label}>Technologies</label>
                      <textarea rows={5} value={it.techText} onChange={(e) => update(idx, 'techText', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                      <span style={S.hint}>Comma separated</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </fieldset>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving || !canEdit}>
          <Save size={15} />
          <span>{saving ? 'Saving…' : 'Save All Services'}</span>
        </button>
      </div>
    </div>
  );
}
