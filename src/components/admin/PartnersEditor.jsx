import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, CheckCircle2, AlertCircle, ArrowUp, ArrowDown, ExternalLink } from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { useAuth } from '../../context/AuthContext';
import ImageUploadField from './ImageUploadField';

const S = {
  card: { background: '#ffffff', border: '1px solid rgba(18, 58, 114, 0.15)', borderRadius: '12px', padding: '28px', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)', marginBottom: '24px' },
  item: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '18px', marginBottom: '16px' },
  label: { fontSize: '11px', color: '#334155', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '4px' },
  hint: { fontSize: '11px', color: '#94a3b8', marginTop: '3px', display: 'block' },
  input: { width: '100%', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '8px 10px', color: '#0f172a', fontSize: '13.5px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginBottom: '12px' },
  iconBtn: { background: 'transparent', border: '1px solid #e2e8f0', borderRadius: '6px', color: '#475569', cursor: 'pointer', padding: '6px', display: 'inline-flex' },
};

const STATUS_OPTIONS = [
  { value: 'live', label: 'Live' },
  { value: 'building', label: 'Under development' },
];

const slug = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `item-${Date.now()}`;

const domainOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

// stored shape → form shape (lists become one-per-line text)
const partnerToForm = (p) => ({
  name: p.name || '',
  kind: p.kind || 'Partner Studio',
  url: p.url || '',
  logo: p.logo || '',
  tagline: p.tagline || '',
  description: p.description || '',
  location: p.location || '',
  capabilitiesText: (p.capabilities || []).join('\n'),
});

const productToForm = (p) => ({
  name: p.name || '',
  status: p.status === 'live' ? 'live' : 'building',
  category: p.category || '',
  url: p.url || '',
  logo: p.logo || '',
  accent: p.accent || '#ff7a1a',
  tagline: p.tagline || '',
  description: p.description || '',
  topicsText: (p.topics || []).join('\n'),
  featuresText: (p.features || []).map((f) => (f.text ? `${f.title} | ${f.text}` : f.title)).join('\n'),
});

const toForm = (d) => ({
  partners: (d?.partners || []).map(partnerToForm),
  products: (d?.products || []).map(productToForm),
});

const lines = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);

const emptyPartner = () => partnerToForm({});
const emptyProduct = () => productToForm({ status: 'building' });

function Field({ label, hint, children }) {
  return (
    <div>
      <label style={S.label}>{label}</label>
      {children}
      {hint && <span style={S.hint}>{hint}</span>}
    </div>
  );
}

function ItemHeader({ title, idx, total, onMove, onRemove }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', gap: '10px' }}>
      <strong style={{ fontSize: '14px', color: '#0f172a' }}>{title}</strong>
      <div style={{ display: 'flex', gap: '6px' }}>
        <button type="button" style={S.iconBtn} onClick={() => onMove(-1)} disabled={idx === 0} title="Move up">
          <ArrowUp size={14} />
        </button>
        <button type="button" style={S.iconBtn} onClick={() => onMove(1)} disabled={idx === total - 1} title="Move down">
          <ArrowDown size={14} />
        </button>
        <button type="button" style={{ ...S.iconBtn, color: '#ef4444', borderColor: '#fecaca' }} onClick={onRemove} title="Remove">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

export default function PartnersEditor() {
  const { canEdit } = useAuth();
  const [form, setForm] = useState(() => toForm(cmsService.getPartnersPage()));
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  useEffect(() => {
    const unsub = cmsService.subscribe('partners_page', () => setForm(toForm(cmsService.getPartnersPage())));
    return unsub;
  }, []);

  const setItem = (list, idx, key, value) =>
    setForm((f) => ({ ...f, [list]: f[list].map((it, i) => (i === idx ? { ...it, [key]: value } : it)) }));

  const move = (list, idx, dir) =>
    setForm((f) => {
      const arr = [...f[list]];
      const j = idx + dir;
      if (j < 0 || j >= arr.length) return f;
      [arr[idx], arr[j]] = [arr[j], arr[idx]];
      return { ...f, [list]: arr };
    });

  const remove = (list, idx, name) => {
    if (!window.confirm(`Remove "${name || 'this item'}"? (Nothing is saved until you click Save.)`)) return;
    setForm((f) => ({ ...f, [list]: f[list].filter((_, i) => i !== idx) }));
  };

  const handleSave = async () => {
    if (!canEdit) return;
    const missing = [...form.partners, ...form.products].some((x) => !x.name.trim());
    if (missing) {
      setAlert({ type: 'error', message: 'Every partner and product needs a name.' });
      return;
    }
    setSaving(true);
    setAlert({ type: '', message: '' });
    try {
      const data = {
        partners: form.partners.map((p) => ({
          id: slug(p.name),
          name: p.name.trim(),
          kind: p.kind.trim() || 'Partner',
          url: p.url.trim(),
          domain: domainOf(p.url.trim()),
          logo: p.logo.trim(),
          tagline: p.tagline.trim(),
          description: p.description.trim(),
          location: p.location.trim(),
          capabilities: lines(p.capabilitiesText),
        })),
        products: form.products.map((p) => ({
          id: slug(p.name),
          name: p.name.trim(),
          status: p.status,
          statusLabel: STATUS_OPTIONS.find((o) => o.value === p.status)?.label,
          category: p.category.trim(),
          url: p.url.trim(),
          domain: domainOf(p.url.trim()),
          logo: p.logo.trim(),
          accent: p.accent || '#ff7a1a',
          tagline: p.tagline.trim(),
          description: p.description.trim(),
          topics: lines(p.topicsText),
          features: lines(p.featuresText).map((l) => {
            const [title, ...rest] = l.split('|');
            return { title: title.trim(), text: rest.join('|').trim() };
          }),
        })),
      };
      await cmsService.updatePartnersPage(data);
      setAlert({ type: 'success', message: 'Partners & products saved and live on /partners.' });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to save' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-editor-card" style={S.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>Partners &amp; Products</h3>
            <p style={{ fontSize: '13.5px', color: '#64748b', margin: 0, maxWidth: '640px' }}>
              Everything on the /partners page: partner studios, live products and products under development. The first
              partner and first two products also float in the page hero.
            </p>
          </div>
          <a href="/partners" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ExternalLink size={14} />
            <span>View page</span>
          </a>
        </div>

        {alert.message && (
          <div style={{ padding: '12px 16px', borderRadius: '8px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px', background: alert.type === 'success' ? '#f0fdf4' : '#fef2f2', border: alert.type === 'success' ? '1px solid #bbf7d0' : '1px solid #fecaca', color: alert.type === 'success' ? '#15803d' : '#b91c1c' }}>
            {alert.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{alert.message}</span>
          </div>
        )}

        <fieldset disabled={!canEdit} style={{ border: 'none', padding: 0, margin: 0 }}>
          {/* ── Partners ───────────────────────────── */}
          <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#123a72', margin: '8px 0 12px' }}>Partners ({form.partners.length})</h4>

          {form.partners.map((p, idx) => (
            <div key={idx} style={S.item}>
              <ItemHeader
                title={p.name || 'New partner'}
                idx={idx}
                total={form.partners.length}
                onMove={(d) => move('partners', idx, d)}
                onRemove={() => remove('partners', idx, p.name)}
              />
              <div style={S.grid}>
                <Field label="Name *">
                  <input type="text" value={p.name} onChange={(e) => setItem('partners', idx, 'name', e.target.value)} style={S.input} />
                </Field>
                <Field label="Type" hint="e.g. Partner Studio, Technology Partner">
                  <input type="text" value={p.kind} onChange={(e) => setItem('partners', idx, 'kind', e.target.value)} style={S.input} />
                </Field>
                <Field label="Website URL" hint="https://…">
                  <input type="url" value={p.url} onChange={(e) => setItem('partners', idx, 'url', e.target.value)} style={S.input} />
                </Field>
              </div>
              <div style={S.grid}>
                <Field label="Tagline">
                  <input type="text" value={p.tagline} onChange={(e) => setItem('partners', idx, 'tagline', e.target.value)} style={S.input} />
                </Field>
                <Field label="Location line" hint="e.g. Remote studio · Working with clients worldwide">
                  <input type="text" value={p.location} onChange={(e) => setItem('partners', idx, 'location', e.target.value)} style={S.input} />
                </Field>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <Field label="Description">
                  <textarea rows={3} value={p.description} onChange={(e) => setItem('partners', idx, 'description', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                </Field>
              </div>
              <div style={S.grid}>
                <Field label="What they do" hint="One per line">
                  <textarea rows={6} value={p.capabilitiesText} onChange={(e) => setItem('partners', idx, 'capabilitiesText', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                </Field>
                <ImageUploadField
                  label="Logo (square)"
                  hint="Square logo, shown as an icon"
                  folder="murtihub/partners"
                  value={p.logo}
                  onChange={(url) => setItem('partners', idx, 'logo', url)}
                />
              </div>
            </div>
          ))}

          <button type="button" className="btn btn-sm" onClick={() => setForm((f) => ({ ...f, partners: [...f.partners, emptyPartner()] }))} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '28px' }}>
            <Plus size={14} />
            <span>Add Partner</span>
          </button>

          {/* ── Products ───────────────────────────── */}
          <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#123a72', margin: '8px 0 12px' }}>Products ({form.products.length})</h4>

          {form.products.map((p, idx) => (
            <div key={idx} style={S.item}>
              <ItemHeader
                title={p.name || 'New product'}
                idx={idx}
                total={form.products.length}
                onMove={(d) => move('products', idx, d)}
                onRemove={() => remove('products', idx, p.name)}
              />
              <div style={S.grid}>
                <Field label="Name *">
                  <input type="text" value={p.name} onChange={(e) => setItem('products', idx, 'name', e.target.value)} style={S.input} />
                </Field>
                <Field label="Status" hint="Live products get the large showcase card">
                  <select value={p.status} onChange={(e) => setItem('products', idx, 'status', e.target.value)} style={S.input}>
                    {STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Category" hint="e.g. AI Learning Platform, Education">
                  <input type="text" value={p.category} onChange={(e) => setItem('products', idx, 'category', e.target.value)} style={S.input} />
                </Field>
              </div>
              <div style={S.grid}>
                <Field label="Website URL" hint="Leave empty if not launched">
                  <input type="url" value={p.url} onChange={(e) => setItem('products', idx, 'url', e.target.value)} style={S.input} />
                </Field>
                <Field label="Tagline">
                  <input type="text" value={p.tagline} onChange={(e) => setItem('products', idx, 'tagline', e.target.value)} style={S.input} />
                </Field>
                <Field label="Brand colour" hint="Glow & button colour on the showcase card">
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input type="color" value={p.accent} onChange={(e) => setItem('products', idx, 'accent', e.target.value)} style={{ width: '44px', height: '36px', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '2px', background: '#fff' }} />
                    <input type="text" value={p.accent} onChange={(e) => setItem('products', idx, 'accent', e.target.value)} style={S.input} />
                  </div>
                </Field>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <Field label="Description">
                  <textarea rows={3} value={p.description} onChange={(e) => setItem('products', idx, 'description', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                </Field>
              </div>
              {p.status === 'live' && (
                <div style={S.grid}>
                  <Field label="Features" hint="One per line: Title | short text">
                    <textarea rows={5} value={p.featuresText} onChange={(e) => setItem('products', idx, 'featuresText', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                  </Field>
                  <Field label="Topics / tags" hint="One per line">
                    <textarea rows={5} value={p.topicsText} onChange={(e) => setItem('products', idx, 'topicsText', e.target.value)} style={{ ...S.input, resize: 'vertical' }} />
                  </Field>
                </div>
              )}
              {p.status === 'live' && (
                <ImageUploadField
                  label="Logo (wide, light on transparent)"
                  hint="Shown on a dark card. PNG with transparent background works best."
                  folder="murtihub/partners"
                  value={p.logo}
                  onChange={(url) => setItem('products', idx, 'logo', url)}
                />
              )}
            </div>
          ))}

          <button type="button" className="btn btn-sm" onClick={() => setForm((f) => ({ ...f, products: [...f.products, emptyProduct()] }))} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={14} />
            <span>Add Product</span>
          </button>
        </fieldset>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving || !canEdit}>
            <Save size={15} />
            <span>{saving ? 'Saving…' : 'Save Partners & Products'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
