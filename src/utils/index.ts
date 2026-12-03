import { FormData, Colors, Layout, BulkUser } from '../types';
import { PATTERNS, SOCIALS } from '../constants';

export const hexToRgba = (hex: string, alpha: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

/** Escapes text for HTML, so names like "O'Brien & Co" can't break the signature. */
const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Adds https:// to bare domains like www.example.com. */
export const toUrl = (s: string): string => (/^(https?:|mailto:|tel:)/i.test(s) ? s : `https://${s}`);

/** wa.me needs digits only, with the country code. */
export const whatsappUrl = (number: string): string => `https://wa.me/${number.replace(/\D/g, '')}`;

export const parseCSV = (text: string): BulkUser[] => {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  return lines.slice(1).filter((line) => line.trim()).map((line) => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;
    for (const char of line) {
      if (char === '"') inQuotes = !inQuotes;
      else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else current += char;
    }
    values.push(current.trim());
    const user: Record<string, string> = {};
    headers.forEach((h, i) => { user[h] = values[i] || ''; });
    return user as BulkUser;
  });
};

/**
 * The signature as email-safe HTML: tables and inline styles only, images by link.
 * Prefer hosted (https) image links: Gmail and Outlook block uploaded (embedded) images.
 */
export const generateSignatureHTML = (d: FormData, colors: Colors, layout: Layout): string => {
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const c = colors.textColor;
  const cardBg = hexToRgba(colors.cardBg, colors.cardOpacity);
  const pattern = layout.showPattern && layout.patternType !== 'none' ? PATTERNS[layout.patternType as keyof typeof PATTERNS] : '';
  // Contact items never wrap internally, so a number like +27 83 782 4119 stays on one line.
  const link = (href: string, text: string, extra = '') =>
    `<a href="${esc(href)}" style="color:${c};text-decoration:none;white-space:nowrap;${extra}">${text}</a>`;
  // Hosted (https) images work everywhere; uploaded ones (data:) work in Apple Mail but Gmail and Outlook block them.
  const httpsOnly = (u: string) => (/^(https:\/\/|data:image\/)/i.test(u) ? u : '');
  const photo = layout.showPhoto ? httpsOnly(d.photoUrl) : '';
  const logo = httpsOnly(d.logoUrl);

  // The name card and brand sit side by side when there's room and stack on narrow screens
  // (inline-blocks wrap without media queries, which many email apps ignore).
  const nameCardWidthGap = 20;
  const nameCard = d.name || d.title
    ? `<div style="display:inline-block;vertical-align:middle;width:100%;max-width:${Math.round(560 * layout.cardWidth / 100)}px;margin:0 0 12px 0;"><table cellpadding="0" cellspacing="0" border="0" style="width:100%;background:${cardBg};border-radius:${layout.cardRadius}px;"><tr>
        ${photo ? `<td style="padding:18px 0 18px 22px;width:72px;vertical-align:middle;"><img src="${esc(photo)}" width="72" height="72" alt="" style="display:block;width:72px;height:72px;border-radius:50%;border:2px solid ${colors.accent};object-fit:cover;"></td>` : ''}
        <td style="padding:18px 24px;vertical-align:middle;">
          ${d.name ? `<div style="font-size:24px;font-weight:700;color:${c};line-height:1.2;">${esc(d.name)}</div>` : ''}
          ${d.title ? `<div style="font-size:14px;font-weight:600;color:${colors.accent};margin-top:4px;letter-spacing:0.3px;">${esc(d.title)}</div>` : ''}
        </td></tr></table></div>`
    : '';

  const brand = logo || d.companyName || d.tagline
    ? `<div style="display:inline-block;vertical-align:middle;margin:0 0 12px 0;padding-left:${nameCardWidthGap}px;"><table cellpadding="0" cellspacing="0" border="0"><tr>
        ${logo ? `<td style="vertical-align:middle;padding-right:14px;"><img src="${esc(logo)}" width="56" height="56" alt="${esc(d.companyName || 'Logo')}" style="display:block;width:56px;height:56px;border-radius:12px;"></td>` : ''}
        <td style="vertical-align:middle;max-width:180px;">
          ${d.companyName ? `<div style="font-size:20px;font-weight:700;color:${c};line-height:1.15;">${esc(d.companyName).replace(/\n/g, '<br>')}</div>` : ''}
          ${d.tagline ? `<div style="max-width:180px;font-size:12px;font-style:italic;color:${c};opacity:0.85;margin-top:6px;">${esc(d.tagline)}</div>` : ''}
        </td></tr></table></div>`
    : '';

  const contacts = [
    d.email && link(`mailto:${d.email}`, `✉&nbsp;${esc(d.email)}`),
    d.phone && link(`tel:${d.phone.replace(/\s/g, '')}`, `☎&nbsp;${esc(d.phone)}`),
    d.phone2 && link(`tel:${d.phone2.replace(/\s/g, '')}`, `☎&nbsp;${esc(d.phone2)}`),
    d.whatsapp && link(whatsappUrl(d.whatsapp), 'WhatsApp'),
    d.website && link(toUrl(d.website), esc(d.website), 'font-weight:600;'),
    d.address && `<span style="color:${c};opacity:0.85;white-space:nowrap;">${esc(d.address)}</span>`,
  ].filter(Boolean);

  const socials = SOCIALS.filter((s) => d[s.key]).map((s) =>
    link(toUrl(d[s.key]), s.label, `display:inline-block;padding:4px 10px;margin:0 6px 6px 0;border:1px solid ${hexToRgba(colors.accent, 0.6)};border-radius:999px;font-size:12px;font-weight:600;`));

  const cta = d.ctaText && d.ctaUrl
    ? `<a href="${esc(toUrl(d.ctaUrl))}" style="display:inline-block;padding:8px 16px;background:${colors.accent};color:${colors.mainBg};border-radius:8px;font-size:13px;font-weight:700;text-decoration:none;">${esc(d.ctaText)}</a>`
    : '';

  return `<table cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:640px;background-color:${colors.mainBg};${pattern ? `background-image:${pattern.replace(/"/g, "'")};background-size:${layout.patternSize}px;` : ''}font-family:${font};border-radius:10px;">
<tr><td style="padding:20px 20px 0 20px;">${nameCard}${brand}</td></tr>
${contacts.length ? `<tr><td style="padding:10px 20px 4px 20px;font-size:13px;line-height:1.9;color:${c};">${contacts.join(` <span style="color:${colors.accent};padding:0 4px;">·</span> `)}</td></tr>` : ''}
${socials.length || cta ? `<tr><td style="padding:8px 20px 14px 20px;"><table cellpadding="0" cellspacing="0" border="0" style="width:100%;"><tr><td style="vertical-align:middle;">${socials.join('')}</td>${cta ? `<td style="vertical-align:middle;text-align:right;white-space:nowrap;">${cta}</td>` : ''}</tr></table></td></tr>` : ''}
${d.disclaimer ? `<tr><td style="padding:8px 20px 14px 20px;font-size:10px;line-height:1.5;color:${c};opacity:0.6;border-top:1px solid ${hexToRgba(c, 0.15)};">${esc(d.disclaimer)}</td></tr>` : ''}
</table>`;
};

/**
 * Copies the signature so it pastes as a signature (not as code) into Gmail, Outlook and Apple Mail.
 * Falls back to copying the HTML text when the browser can't write rich content.
 */
export const copyRichSignature = async (html: string): Promise<'rich' | 'text'> => {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([plain], { type: 'text/plain' }),
      }),
    ]);
    return 'rich';
  }
  await navigator.clipboard.writeText(html);
  return 'text';
};

export const CSV_COLUMNS = ['name', 'title', 'email', 'phone', 'phone2', 'whatsapp', 'photourl', 'linkedin', 'github', 'x', 'instagram', 'facebook', 'tiktok', 'youtube'];

/** CSV headers are lower-case; map them back onto the form's field names. */
export const csvUserToForm = (u: BulkUser): Partial<FormData> => {
  const raw = u as Record<string, string>;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) out[k === 'photourl' ? 'photoUrl' : k] = v;
  return out as Partial<FormData>;
};

export const downloadCSVTemplate = () => {
  const example1 = ['Thandi Dlamini', 'Office Manager', 'thandi@example.com', '+27 11 000 0001', '', '+27 82 000 0001', '', 'https://linkedin.com/in/example', '', '', '', '', '', ''];
  const example2 = ['Sipho Ndlovu', 'Technician', 'sipho@example.com', '+27 11 000 0002', '', '', '', '', '', '', '', '', '', ''];
  const csv = [CSV_COLUMNS.join(','), example1.join(','), example2.join(',')].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'signature_template.csv';
  a.click();
  URL.revokeObjectURL(url);
};

export const downloadHTML = (html: string, filename: string) => {
  const fullHTML = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Email Signature</title></head><body>${html}</body></html>`;
  const blob = new Blob([fullHTML], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
