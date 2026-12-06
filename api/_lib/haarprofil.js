// Gemeinsame Server-Helfer für das Haarprofil.
// Ordner mit "_" werden von Vercel nicht als eigene Funktion veröffentlicht.
//
// Datenbank: Supabase über die REST-Schnittstelle (PostgREST) mit dem
// Service-Role- bzw. Secret-Key. Der Key liegt nur hier auf dem Server.
// RLS ist an, ohne Policy – aus dem Browser geht nichts.

import { createHash } from 'node:crypto';
import { Resend } from 'resend';
import { describe, shopUrl } from '../../assets/haarprofil/profiles.js';
import { questions } from '../../assets/haarprofil/questions.js';

const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const DOI_DAYS = 14;

export function configured() {
  const missing = [];
  if (!SB_URL) missing.push('SUPABASE_URL');
  if (!SB_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (!process.env.RESEND_API_KEY) missing.push('RESEND_API_KEY');
  return missing;
}

function sbHeaders(extra = {}) {
  // Neue Secret-Keys (sb_secret_…) sind keine JWTs und gehören nur in "apikey".
  const h = { apikey: SB_KEY, 'Content-Type': 'application/json', ...extra };
  if (!SB_KEY.startsWith('sb_')) h.Authorization = `Bearer ${SB_KEY}`;
  return h;
}

export async function sb(path, { method = 'GET', body, prefer } = {}) {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    method,
    headers: sbHeaders(prefer ? { Prefer: prefer } : {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    // Pfad ohne Query loggen – dort könnten Adressen stehen.
    throw new Error(`supabase ${method} ${path.split('?')[0]} ${res.status} ${detail.slice(0, 200)}`);
  }
  if (method === 'HEAD') return res;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export async function sbCount(path) {
  const res = await sb(path, { method: 'HEAD', prefer: 'count=exact' });
  const range = res.headers.get('content-range') || '';
  const n = Number(range.split('/')[1]);
  return Number.isFinite(n) ? n : 0;
}

export const q = encodeURIComponent;
export const sinceIso = (ms) => new Date(Date.now() - ms).toISOString();
export const hashToken = (t) => createHash('sha256').update(String(t)).digest('hex');

export function clientIp(req) {
  const xf = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(xf) ? xf[0] : xf || '').split(',')[0].trim();
  return /^[0-9a-f:.]{3,45}$/i.test(ip) ? ip : null;
}

export function baseUrl() {
  if (process.env.HAARPROFIL_BASE_URL) return process.env.HAARPROFIL_BASE_URL.replace(/\/$/, '');
  if (process.env.VERCEL_ENV === 'production' && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  const host = process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
  return host ? `https://${host}` : 'http://localhost:3000';
}

// ---------- Mail ----------

const FROM = process.env.HAARPROFIL_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL || 'Meike Hammer <onboarding@resend.dev>';
const REPLY_TO = process.env.HAARPROFIL_REPLY_TO || process.env.CONTACT_TO_EMAIL || undefined;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function send({ to, subject, html, text, replyTo = REPLY_TO }) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: FROM, to: Array.isArray(to) ? to : [to], subject, html, text,
    ...(replyTo ? { replyTo } : {}),
  });
  if (error) throw new Error(`resend ${error.name}: ${error.message}`);
  return data?.id;
}

const wrap = (inner) => `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#2D2520;max-width:600px;margin:0 auto;line-height:1.6;font-size:16px;">${inner}
  <p style="color:#6B5D52;font-size:13px;margin-top:32px;border-top:1px solid #E5DDD0;padding-top:16px;">Meike Hammer · M+M Hammer Ltd · Akoursos 30A, 8560 Pegeia, Paphos, Cyprus</p></div>`;

// Mail 0 – die Auswertung. Geht immer raus, auch ohne Werbe-Häkchen.
export async function sendResultMail(email, firstName, profile) {
  const d = describe(profile);
  const hi = firstName ? `Hallo ${esc(firstName)},` : 'Hallo,';
  const rows = [['Deine Basis', d.products.haupt], ['Der passende Partner', d.products.partner], ['Das Extra', d.products.extra]];
  const html = wrap(`
    <p>${hi}</p>
    <p>hier ist deine persönliche Haarprofil-Auswertung.</p>
    <h2 style="color:#2B1F15;font-size:22px;margin:24px 0 8px;">${esc(d.title)}</h2>
    <p>${esc(d.text)}</p>
    <h3 style="color:#2B1F15;font-size:17px;margin:28px 0 8px;">Meine Empfehlung für dich</h3>
    ${rows.map(([label, p]) => `<div style="background:#F2EDE5;border-radius:10px;padding:14px 16px;margin:0 0 10px;">
      <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8C7A56;">${esc(label)}</div>
      <div style="font-weight:600;">${p.url ? `<a href="${esc(p.url)}" style="color:#2B1F15;">${esc(p.name)}</a>` : esc(p.name)}</div>
      <div style="color:#6B5D52;font-size:14px;">${esc(p.use)}</div></div>`).join('')}
    ${d.addons.length ? `<ul style="padding-left:20px;color:#6B5D52;">${d.addons.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
    <p style="margin:28px 0;"><a href="${shopUrl}" style="background:#3D2B1F;color:#fff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:600;">Zu meinem MONAT-Shop</a></p>
    <p>Wenn du Fragen hast, antworte einfach auf diese Mail.</p>
    <p>Liebe Grüße<br>Meike</p>`);
  const text = `${firstName ? `Hallo ${firstName},` : 'Hallo,'}

hier ist deine persönliche Haarprofil-Auswertung.

${d.title}
${d.text}

Meine Empfehlung für dich:
${rows.map(([l, p]) => `- ${l}: ${p.name} – ${p.use}${p.url ? `\n  ${p.url}` : ''}`).join('\n')}
${d.addons.map((a) => `- ${a}`).join('\n')}

Zu meinem MONAT-Shop: ${shopUrl}

Liebe Grüße
Meike`;
  return send({ to: email, subject: 'Dein Haarprofil ist da', html, text });
}

// Bestätigungsmail – holt die Werbe-Einwilligung erst ein. Keine Werbung darin.
export async function sendConfirmMail(email, token) {
  const link = `${baseUrl()}/haarprofil-bestaetigung?t=${encodeURIComponent(token)}`;
  const html = wrap(`
    <p>Hallo,</p>
    <p>bitte bestätige, dass du Pflegetipps und Empfehlungen zu deinem Haarprofil per E-Mail bekommen möchtest.</p>
    <p style="margin:28px 0;"><a href="${link}" style="background:#3D2B1F;color:#fff;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:600;">Ja, ich möchte das bestätigen</a></p>
    <p style="color:#6B5D52;font-size:14px;">Der Link gilt ${DOI_DAYS} Tage. Wenn du das nicht angefordert hast, ignoriere diese Mail einfach – dann passiert nichts.</p>`);
  const text = `Hallo,

bitte bestätige, dass du Pflegetipps und Empfehlungen zu deinem Haarprofil per E-Mail bekommen möchtest:

${link}

Der Link gilt ${DOI_DAYS} Tage. Wenn du das nicht angefordert hast, ignoriere diese Mail einfach – dann passiert nichts.`;
  return send({ to: email, subject: 'Bitte bestätige deine Anmeldung', html, text });
}

// ---------- Interne Benachrichtigung ----------

// Empfänger wie beim Kontaktformular; mehrere Adressen kommagetrennt möglich.
function notifyRecipients() {
  const raw = process.env.HAARPROFIL_NOTIFY_TO || process.env.CONTACT_TO_EMAIL || 'info@mmhammer.org';
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

// Antworten mit Fragetext und Klartext-Labels statt technischer Werte.
function readableAnswers(answers) {
  return questions.map((q) => {
    const vals = [].concat(answers?.[q.id] ?? []);
    const labels = vals.map((v) => q.options.find((o) => o.value === v)?.label ?? v);
    return [q.text, labels.join(', ') || '–'];
  });
}

// Eine Mail an euch pro abgeschicktem Haarprofil. "Antworten" geht an die Kundin.
export async function sendLeadNotification({ leadId, email, firstName, profile, answers, marketing, source }) {
  const d = describe(profile);
  const who = firstName || email;
  const when = new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'medium', timeStyle: 'short' });
  const facts = [
    ['Vorname', firstName || '–'],
    ['E-Mail', email],
    ['Profil', `${d.title} (${profile.code})`],
    ['Pflegetipps', marketing ? 'angehakt – Bestätigung per Link ausstehend' : 'nein'],
    ['Quelle', source || '–'],
    ['Zeitpunkt', when],
  ];
  const answerRows = readableAnswers(answers);
  const productRows = [['Basis', d.products.haupt], ['Partner', d.products.partner], ['Extra', d.products.extra]];
  const td = 'padding:6px 12px 6px 0;vertical-align:top;';
  const table = (rows) => `<table style="border-collapse:collapse;width:100%;font-size:15px;">${rows.join('')}</table>`;

  const html = wrap(`
    <h2 style="color:#2B1F15;font-size:20px;margin:0 0 16px;">Neues Haarprofil von ${esc(who)}</h2>
    ${table(facts.map(([k, v]) => `<tr><td style="${td}color:#6B5D52;white-space:nowrap;">${esc(k)}</td><td style="${td}">${
      k === 'E-Mail' ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : `<strong>${esc(v)}</strong>`}</td></tr>`))}
    <h3 style="color:#2B1F15;font-size:16px;margin:24px 0 8px;">Antworten</h3>
    ${table(answerRows.map(([qText, a]) => `<tr><td style="${td}color:#6B5D52;">${esc(qText)}</td><td style="${td}">${esc(a)}</td></tr>`))}
    <h3 style="color:#2B1F15;font-size:16px;margin:24px 0 8px;">Empfohlen in der Auswertung</h3>
    ${table(productRows.map(([k, p]) => `<tr><td style="${td}color:#6B5D52;">${esc(k)}</td><td style="${td}">${esc(p.name)}</td></tr>`))}
    ${d.addons.length ? `<ul style="color:#6B5D52;padding-left:20px;">${d.addons.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
    <p style="color:#6B5D52;font-size:13px;">Auf diese Mail antworten schreibt direkt an ${esc(who)}. Lead-ID: ${esc(leadId)}</p>`);

  const text = `Neues Haarprofil von ${who}

${facts.map(([k, v]) => `${k}: ${v}`).join('\n')}

Antworten:
${answerRows.map(([qText, a]) => `- ${qText} ${a}`).join('\n')}

Empfohlen in der Auswertung:
${productRows.map(([k, p]) => `- ${k}: ${p.name}`).join('\n')}
${d.addons.map((a) => `- ${a}`).join('\n')}

Auf diese Mail antworten schreibt direkt an ${who}. Lead-ID: ${leadId}`;

  return send({
    to: notifyRecipients(),
    subject: `[Haarprofil] ${d.title} – ${who}`,
    html, text,
    replyTo: email,
  });
}

// ---------- Marketing-Tool ----------

// OFFEN: Anbieter noch nicht gewählt (AVV, EU-Serverstandort, DOI-Funktion prüfen).
// Hier nach der aktuellen Doku des gewählten Anbieters implementieren.
// Wird NUR nach bestätigtem Double-Opt-in aufgerufen.
export async function addToMarketingList(leadId, email, profileCode) {
  if (!process.env.MARKETING_API_KEY) {
    console.log(`haarprofil marketing: übersprungen, kein Anbieter konfiguriert (lead ${leadId}, profil ${profileCode})`);
    return false;
  }
  throw new Error('addToMarketingList ist noch nicht implementiert');
}

export async function removeFromMarketingList(leadId) {
  if (!process.env.MARKETING_API_KEY) return false;
  throw new Error(`removeFromMarketingList ist noch nicht implementiert (lead ${leadId})`);
}
