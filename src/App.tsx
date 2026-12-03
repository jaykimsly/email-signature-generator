import React, { useEffect, useRef, useState } from 'react';
import { FormData, Colors, Layout, BulkUser, TabType, PanelType } from './types';
import { DEFAULT_FORM_DATA, DEFAULT_COLORS, DEFAULT_LAYOUT, PATTERNS, PATTERN_NAMES, SOCIALS, STORAGE_KEY, THEMES } from './constants';
import { parseCSV, generateSignatureHTML, downloadCSVTemplate, downloadHTML, copyRichSignature, csvUserToForm, CSV_COLUMNS } from './utils';
import { SignaturePreview } from './components/SignaturePreview';
import { InputField } from './components/InputField';
import { ColorPicker } from './components/ColorPicker';

const ACCENT = '#f5a524';

const sectionTitle: React.CSSProperties = { fontSize: '10px', fontWeight: 700, color: '#94a3b8', margin: '4px 0 10px', textTransform: 'uppercase', letterSpacing: '0.5px' };
const divider: React.CSSProperties = { ...sectionTitle, margin: '20px 0 10px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' };
const note: React.CSSProperties = { fontSize: '11px', color: '#64748b', margin: '-6px 0 14px', lineHeight: 1.45 };
const warn: React.CSSProperties = { fontSize: '11px', color: '#92400e', background: '#fffbeb', borderRadius: 8, padding: '8px 10px', margin: '0 0 14px', lineHeight: 1.45 };

/** Restores the last session; uploads are not stored (too large for the browser's storage). */
function loadSaved(): { formData: FormData; colors: Colors; layout: Layout } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return { formData: { ...DEFAULT_FORM_DATA, ...s.formData }, colors: { ...DEFAULT_COLORS, ...s.colors }, layout: { ...DEFAULT_LAYOUT, ...s.layout } };
  } catch {
    return null;
  }
}

const App: React.FC = () => {
  const saved = useRef(loadSaved()).current;
  const [formData, setFormData] = useState<FormData>(saved?.formData ?? DEFAULT_FORM_DATA);
  const [colors, setColors] = useState<Colors>(saved?.colors ?? DEFAULT_COLORS);
  const [layout, setLayout] = useState<Layout>(saved?.layout ?? DEFAULT_LAYOUT);
  const [activeTab, setActiveTab] = useState<TabType>('desktop');
  const [activePanel, setActivePanel] = useState<PanelType>('guide');
  const [bulkUsers, setBulkUsers] = useState<BulkUser[]>([]);
  const [selectedUserIdx, setSelectedUserIdx] = useState<number | null>(null);
  const [status, setStatus] = useState('');

  const logoInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  // Save as you go, so a refresh doesn't lose your work. Uploaded images are skipped.
  useEffect(() => {
    try {
      const toSave = { ...formData, logoUrl: formData.logoUrl.startsWith('data:') ? '' : formData.logoUrl, photoUrl: formData.photoUrl.startsWith('data:') ? '' : formData.photoUrl };
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ formData: toSave, colors, layout }));
    } catch { /* storage full or blocked: keep working without saving */ }
  }, [formData, colors, layout]);

  const flash = (message: string) => { setStatus(message); setTimeout(() => setStatus(''), 3500); };
  const handleInputChange = (field: string, value: string) => setFormData((p) => ({ ...p, [field]: value }));
  const handleColorChange = (field: keyof Colors, value: string | number) => setColors((p) => ({ ...p, [field]: value }));
  const handleLayoutChange = (field: keyof Layout, value: string | number | boolean) => setLayout((p) => ({ ...p, [field]: value }));

  const readImage = (field: 'logoUrl' | 'photoUrl') => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => handleInputChange(field, ev.target?.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const users = parseCSV(ev.target?.result as string);
      setBulkUsers(users);
      if (users.length > 0) selectUser(0, users[0]);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const selectUser = (idx: number, user: BulkUser) => {
    setSelectedUserIdx(idx);
    setFormData((p) => ({ ...p, ...csvUserToForm(user) }));
  };

  const html = generateSignatureHTML(formData, colors, layout);

  const copySignature = async () => {
    try {
      const how = await copyRichSignature(html);
      flash(how === 'rich' ? '✓ Copied. Paste it into your email app\'s signature box.' : '✓ Copied as HTML code (your browser can\'t copy formatted content).');
    } catch {
      flash('Copy was blocked by the browser. Use Download instead.');
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(html);
      flash('✓ HTML code copied.');
    } catch {
      flash('Copy was blocked by the browser. Use Download instead.');
    }
  };

  const downloadSingleHTML = () => downloadHTML(html, `signature-${(formData.name || 'signature').replace(/[^a-z0-9]/gi, '-').toLowerCase()}.html`);

  const downloadAllSignatures = () => {
    if (bulkUsers.length === 0) return;
    const all = bulkUsers.map((user, idx) => `<div style="margin:40px 0;border-bottom:2px solid #eee;padding-bottom:20px;"><h3>${idx + 1}. ${user.name ?? ''}</h3>${generateSignatureHTML({ ...formData, ...csvUserToForm(user) }, colors, layout)}</div>`).join('');
    downloadHTML(all, 'all-signatures.html');
  };

  const resetAll = () => {
    if (!window.confirm('Reset every field, colour and layout setting to the starting signature?')) return;
    setFormData(DEFAULT_FORM_DATA);
    setColors(DEFAULT_COLORS);
    setLayout(DEFAULT_LAYOUT);
    setBulkUsers([]);
    setSelectedUserIdx(null);
    flash('Reset to the starting signature.');
  };

  const clearPersonal = () => {
    const empty = Object.fromEntries(Object.keys(DEFAULT_FORM_DATA).map((k) => [k, ''])) as unknown as FormData;
    setFormData(empty);
    flash('All fields cleared. Fill in your own details.');
  };

  const tabs: { id: PanelType; label: string }[] = [
    { id: 'guide', label: 'Guide' },
    { id: 'content', label: 'Details' },
    { id: 'contact', label: 'Contact' },
    { id: 'social', label: 'Social' },
    { id: 'colors', label: 'Colours' },
    { id: 'layout', label: 'Layout' },
    { id: 'pattern', label: 'Pattern' },
    { id: 'bulk', label: 'Team' },
  ];

  const imageField = (field: 'logoUrl' | 'photoUrl', label: string, ref: React.RefObject<HTMLInputElement | null>) => (
    <div style={{ marginBottom: 14 }}>
      <InputField label={`${label} (image link)`} field={field} value={formData[field].startsWith('data:') ? '' : formData[field]} onChange={handleInputChange} placeholder="https://… .png or .jpg" />
      <input type="file" ref={ref} onChange={readImage(field)} accept="image/png,image/jpeg,image/gif" style={{ display: 'none' }} />
      <div style={{ display: 'flex', gap: 8, marginTop: -6 }}>
        <button onClick={() => ref.current?.click()} style={smallBtn('#f8fafc', '#64748b', '2px dashed #cbd5e1')}>Upload instead</button>
        {formData[field] && <button onClick={() => handleInputChange(field, '')} style={smallBtn('#fef2f2', '#dc2626')}>Remove</button>}
      </div>
      {formData[field].startsWith('data:') && <p style={{ ...warn, marginTop: 8 }}>Uploaded images show in Apple Mail, but Gmail and Outlook block them. For every email app, paste a link to the image hosted online.</p>}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '24px' }}>
      <div style={{ maxWidth: '1240px', margin: '0 auto' }}>
        <header style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <img src="https://www.jaykimsly.co.za/brand/icon-192.png" alt="" width={44} height={44} style={{ borderRadius: 10 }} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 style={{ fontSize: '26px', fontWeight: 700, color: '#0f172a', margin: 0 }}>Email Signature Generator</h1>
            <p style={{ fontSize: '14px', color: '#64748b', margin: '2px 0 0' }}>
              Free tool by <a href="https://www.jaykimsly.co.za" style={{ color: '#b45309', fontWeight: 600 }}>Joachim N Mhlongo</a>. Design a signature, then copy it into Gmail, Outlook or Apple Mail.
            </p>
          </div>
          <button onClick={resetAll} style={{ ...smallBtn('#fff', '#475569', '1px solid #e2e8f0'), flex: 'none' }}>Reset</button>
        </header>

        <div className="layout-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 360px) 1fr', gap: '24px', alignItems: 'start' }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div role="tablist" style={{ display: 'flex', gap: '3px', marginBottom: '20px', background: '#f1f5f9', padding: '4px', borderRadius: '10px', flexWrap: 'wrap' }}>
              {tabs.map((tab) => (
                <button key={tab.id} role="tab" aria-selected={activePanel === tab.id} onClick={() => setActivePanel(tab.id)}
                  style={{ flex: '1 1 auto', padding: '8px 6px', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                    background: activePanel === tab.id ? '#fff' : 'transparent', color: activePanel === tab.id ? '#0f172a' : '#64748b', boxShadow: activePanel === tab.id ? '0 1px 2px rgba(0,0,0,0.08)' : 'none' }}>
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ maxHeight: '620px', overflowY: 'auto', paddingRight: '4px' }}>
              {activePanel === 'guide' && (
                <div style={{ fontSize: 13, color: '#334155', lineHeight: 1.55 }}>
                  <div style={sectionTitle}>What you can do</div>
                  <ul style={{ paddingLeft: 18, margin: '0 0 14px' }}>
                    <li><b>Details</b>: name, job title, company or brand name, tagline, your photo and logo.</li>
                    <li><b>Contact</b>: email, two phone numbers, a WhatsApp chat link, website, address, a call-to-action button (e.g. “Book a call”) and a disclaimer line.</li>
                    <li><b>Social</b>: LinkedIn, GitHub, X, Instagram, Facebook, TikTok and YouTube. Leave any blank to hide it.</li>
                    <li><b>Colours</b>: one-click themes, or set every colour yourself.</li>
                    <li><b>Layout</b> and <b>Pattern</b>: card width and rounding, photo on or off, background pattern.</li>
                    <li><b>Team</b>: upload a CSV to make matching signatures for a whole team, then download them all.</li>
                    <li>Preview on <b>desktop, tablet and phone</b> widths. Your work is <b>saved in this browser</b> automatically.</li>
                  </ul>
                  <div style={divider}>Getting it into your email</div>
                  <ol style={{ paddingLeft: 18, margin: '0 0 14px' }}>
                    <li>Click <b>Copy signature</b> above the preview.</li>
                    <li><b>Gmail</b>: Settings (⚙) → See all settings → Signature → Create new → paste → Save changes.</li>
                    <li><b>Outlook (web)</b>: Settings → Mail → Compose and reply → paste in the signature box → Save.</li>
                    <li><b>Outlook (Windows)</b>: File → Options → Mail → Signatures → New → paste → OK.</li>
                    <li><b>Apple Mail</b>: Mail → Settings → Signatures → + → paste. Untick “Always match my default message font”.</li>
                    <li><b>Phone</b>: most phone mail apps only keep plain text. Set it up on a computer and it syncs to Gmail and Outlook on your phone.</li>
                  </ol>
                  <div style={divider}>Tips</div>
                  <ul style={{ paddingLeft: 18, margin: 0 }}>
                    <li>Use <b>image links</b> (https://…) for your photo and logo. Uploaded images are blocked by Gmail and Outlook.</li>
                    <li>Need the raw code for another app? Use <b>Copy HTML code</b> or <b>Download</b>.</li>
                    <li>Send yourself a test email after setting it up.</li>
                  </ul>
                  <button onClick={clearPersonal} style={{ ...smallBtn('#f1f5f9', '#0f172a'), marginTop: 16, width: '100%' }}>Start from a blank signature</button>
                </div>
              )}

              {activePanel === 'content' && (
                <>
                  <div style={sectionTitle}>You</div>
                  <InputField label="Full name" field="name" value={formData.name} onChange={handleInputChange} placeholder="Your full name" />
                  <InputField label="Job title" field="title" value={formData.title} onChange={handleInputChange} placeholder="e.g. Software Developer" />
                  {imageField('photoUrl', 'Photo', photoInputRef)}
                  <div style={divider}>Company or brand</div>
                  <InputField label="Company or brand name" field="companyName" value={formData.companyName} onChange={handleInputChange} type="textarea" placeholder="Leave blank to hide" />
                  <InputField label="Tagline" field="tagline" value={formData.tagline} onChange={handleInputChange} placeholder="A short line about what you do" />
                  {imageField('logoUrl', 'Logo', logoInputRef)}
                </>
              )}

              {activePanel === 'contact' && (
                <>
                  <p style={note}>Leave any field blank to hide it.</p>
                  <InputField label="Email" field="email" value={formData.email} onChange={handleInputChange} type="email" placeholder="you@example.com" />
                  <InputField label="Phone" field="phone" value={formData.phone} onChange={handleInputChange} placeholder="+27 00 000 0000" />
                  <InputField label="Second phone" field="phone2" value={formData.phone2} onChange={handleInputChange} placeholder="Optional" />
                  <InputField label="WhatsApp number" field="whatsapp" value={formData.whatsapp} onChange={handleInputChange} placeholder="+27 00 000 0000" />
                  <p style={note}>Adds a “WhatsApp” link that opens a chat with this number.</p>
                  <InputField label="Website" field="website" value={formData.website} onChange={handleInputChange} placeholder="www.example.com" />
                  <InputField label="Address or city" field="address" value={formData.address} onChange={handleInputChange} placeholder="e.g. Johannesburg, South Africa" />
                  <div style={divider}>Call to action</div>
                  <InputField label="Button text" field="ctaText" value={formData.ctaText} onChange={handleInputChange} placeholder="e.g. Book a call" />
                  <InputField label="Button link" field="ctaUrl" value={formData.ctaUrl} onChange={handleInputChange} placeholder="https://calendly.com/you" />
                  <div style={divider}>Disclaimer</div>
                  <InputField label="Small print" field="disclaimer" value={formData.disclaimer} onChange={handleInputChange} type="textarea" placeholder="Optional, e.g. a confidentiality notice" />
                </>
              )}

              {activePanel === 'social' && (
                <>
                  <p style={note}>Paste your profile links. Leave any blank to hide it.</p>
                  {SOCIALS.map((s) => (
                    <InputField key={s.key} label={s.label} field={s.key} value={formData[s.key]} onChange={handleInputChange} placeholder={s.placeholder} />
                  ))}
                </>
              )}

              {activePanel === 'colors' && (
                <>
                  <div style={sectionTitle}>Themes</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 18 }}>
                    {THEMES.map((t) => (
                      <button key={t.name} onClick={() => setColors(t.colors)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, border: '1px solid #e2e8f0', borderRadius: 8, background: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: '#0f172a' }}>
                        <span style={{ width: 22, height: 22, borderRadius: 6, background: t.colors.mainBg, border: `3px solid ${t.colors.accent}`, flex: 'none' }} />
                        {t.name}
                      </button>
                    ))}
                  </div>
                  <div style={sectionTitle}>Your own colours</div>
                  <ColorPicker label="Background" field="mainBg" value={colors.mainBg} onChange={handleColorChange} />
                  <ColorPicker label="Name card" field="cardBg" value={colors.cardBg} onChange={handleColorChange} showOpacity opacityField="cardOpacity" opacityValue={colors.cardOpacity} mainBg={colors.mainBg} />
                  <ColorPicker label="Text" field="textColor" value={colors.textColor} onChange={handleColorChange} />
                  <ColorPicker label="Accent (job title, button, outlines)" field="accent" value={colors.accent} onChange={handleColorChange} />
                </>
              )}

              {activePanel === 'layout' && (
                <>
                  <label style={checkRow}>
                    <input type="checkbox" checked={layout.showPhoto} onChange={(e) => handleLayoutChange('showPhoto', e.target.checked)} style={{ width: 16, height: 16, accentColor: ACCENT }} />
                    Show my photo
                  </label>
                  <Range label={`Name card width: ${layout.cardWidth}%`} min={35} max={75} value={layout.cardWidth} onChange={(v) => handleLayoutChange('cardWidth', v)} />
                  <Range label={`Corner rounding: ${layout.cardRadius}px`} min={0} max={24} value={layout.cardRadius} onChange={(v) => handleLayoutChange('cardRadius', v)} />
                </>
              )}

              {activePanel === 'pattern' && (
                <>
                  <label style={checkRow}>
                    <input type="checkbox" checked={layout.showPattern} onChange={(e) => handleLayoutChange('showPattern', e.target.checked)} style={{ width: 16, height: 16, accentColor: ACCENT }} />
                    Show a background pattern
                  </label>
                  <p style={warn}>Apple Mail and some Outlook versions show patterns. Gmail doesn't, so keep the colours readable without one.</p>
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px', color: '#374151' }}>Pattern style</label>
                    <select value={layout.patternType} onChange={(e) => handleLayoutChange('patternType', e.target.value)} style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', background: '#fff' }}>
                      {Object.keys(PATTERNS).map((key) => <option key={key} value={key}>{PATTERN_NAMES[key]}</option>)}
                    </select>
                  </div>
                  <Range label={`Pattern size: ${layout.patternSize}px`} min={20} max={100} value={layout.patternSize} onChange={(v) => handleLayoutChange('patternSize', v)} />
                </>
              )}

              {activePanel === 'bulk' && (
                <>
                  <div style={{ ...warn, background: '#eff6ff', color: '#1e3a8a' }}>
                    <b>Signatures for a whole team.</b> Download the template, fill in one row per person, then upload it. Everyone gets the same colours, logo and company details; each row sets that person's own details.
                    <div style={{ marginTop: 6, opacity: 0.85 }}>Columns: {CSV_COLUMNS.join(', ')}</div>
                  </div>
                  <button onClick={downloadCSVTemplate} style={{ ...bigBtn('#10b981'), marginBottom: 10 }}>Download CSV template</button>
                  <input type="file" ref={csvInputRef} onChange={handleBulkUpload} accept=".csv" style={{ display: 'none' }} />
                  <button onClick={() => csvInputRef.current?.click()} style={bigBtn('#3b82f6')}>Upload CSV file</button>
                  {bulkUsers.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>{bulkUsers.length} people loaded. Click one to preview.</div>
                      <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                        {bulkUsers.map((user, idx) => (
                          <button key={idx} onClick={() => selectUser(idx, user)}
                            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', border: 'none', borderBottom: idx < bulkUsers.length - 1 ? '1px solid #e2e8f0' : 'none', background: selectedUserIdx === idx ? '#eff6ff' : '#fff', cursor: 'pointer' }}>
                            <div style={{ fontWeight: 600, fontSize: '12px', color: '#0f172a' }}>{user.name || 'Unnamed'}</div>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>{user.title || 'No title'}</div>
                          </button>
                        ))}
                      </div>
                      <button onClick={() => { setBulkUsers([]); setSelectedUserIdx(null); }} style={{ ...smallBtn('#fef2f2', '#dc2626'), width: '100%', marginTop: 10 }}>Clear the team list</button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '12px' }}>
              <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#0f172a', margin: 0 }}>Preview</h2>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button onClick={copySignature} style={actionBtn(ACCENT, '#141416')}>📋 Copy signature</button>
                <button onClick={copyCode} style={actionBtn('#0f172a', '#fff')}>&lt;/&gt; Copy HTML code</button>
                <button onClick={downloadSingleHTML} style={actionBtn('#3b82f6', '#fff')}>💾 Download</button>
                {bulkUsers.length > 0 && <button onClick={downloadAllSignatures} style={actionBtn('#8b5cf6', '#fff')}>📦 All ({bulkUsers.length})</button>}
              </div>
            </div>
            <p role="status" aria-live="polite" style={{ minHeight: 18, fontSize: 12, fontWeight: 600, color: status.startsWith('✓') ? '#15803d' : '#b45309', margin: '0 0 10px' }}>{status}</p>

            <div style={{ display: 'flex', gap: '4px', background: '#f1f5f9', padding: '4px', borderRadius: '8px', marginBottom: '16px', width: 'fit-content' }}>
              {(['desktop', 'tablet', 'mobile'] as TabType[]).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  style={{ padding: '6px 14px', border: 'none', borderRadius: '5px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', textTransform: 'capitalize',
                    background: activeTab === tab ? '#fff' : 'transparent', color: activeTab === tab ? '#0f172a' : '#64748b', boxShadow: activeTab === tab ? '0 1px 2px rgba(0,0,0,0.08)' : 'none' }}>
                  {tab}
                </button>
              ))}
            </div>

            <div style={{ background: '#e2e8f0', borderRadius: '10px', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '220px' }}>
              <SignaturePreview data={formData} colors={colors} layout={layout} activeTab={activeTab} />
            </div>

            {bulkUsers.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', marginBottom: '12px' }}>Whole team ({bulkUsers.length})</h3>
                <div style={{ maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {bulkUsers.map((user, idx) => (
                    <button key={idx} onClick={() => selectUser(idx, user)} style={{ textAlign: 'left', padding: '14px', background: '#f8fafc', borderRadius: '10px', border: selectedUserIdx === idx ? '2px solid #3b82f6' : '1px solid #e2e8f0', cursor: 'pointer' }}>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginBottom: '10px' }}>#{idx + 1} · {user.name}</div>
                      <SignaturePreview data={{ ...formData, ...csvUserToForm(user) }} colors={colors} layout={layout} activeTab={activeTab} compact />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <footer style={{ marginTop: 28, fontSize: 12, color: '#94a3b8', textAlign: 'center' }}>
          © {new Date().getFullYear()} Joachim N Mhlongo · <a href="https://www.jaykimsly.co.za" style={{ color: '#64748b' }}>www.jaykimsly.co.za</a>
        </footer>
      </div>
    </div>
  );
};

const checkRow: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 600, color: '#374151', cursor: 'pointer', padding: '12px', background: '#f8fafc', borderRadius: '8px', marginBottom: '14px' };
const smallBtn = (bg: string, fg: string, border = 'none'): React.CSSProperties => ({ flex: 1, padding: '9px 12px', background: bg, color: fg, border, borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 });
const bigBtn = (bg: string): React.CSSProperties => ({ width: '100%', padding: '12px', background: bg, color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 });
const actionBtn = (bg: string, fg: string): React.CSSProperties => ({ padding: '9px 14px', background: bg, color: fg, border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 700 });

const Range: React.FC<{ label: string; min: number; max: number; value: number; onChange: (v: number) => void }> = ({ label, min, max, value, onChange }) => (
  <div style={{ marginBottom: '14px' }}>
    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px', color: '#374151' }}>{label}</label>
    <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(parseInt(e.target.value, 10))} style={{ width: '100%', accentColor: ACCENT }} />
  </div>
);

export default App;
