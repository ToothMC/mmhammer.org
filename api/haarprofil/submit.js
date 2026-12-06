// POST /api/haarprofil/submit
// Validieren → Lead speichern → Service-Einwilligung protokollieren →
// Mail 0 senden → bei Häkchen: Marketing-Einwilligung (unbestätigt) + Bestätigungsmail.

import { randomUUID } from 'node:crypto';
import { validateAnswers } from '../../assets/haarprofil/questions.js';
import { profileOf } from '../../assets/haarprofil/scoring.js';
import { serviceTexts, marketingTexts } from '../../assets/haarprofil/consent.js';
import {
  configured, sb, sbCount, q, sinceIso, hashToken, clientIp,
  sendResultMail, sendConfirmMail, sendLeadNotification,
} from '../_lib/haarprofil.js';

const HOUR = 3600e3;
const MAX_PER_IP_HOUR = 5;
const MAX_PER_EMAIL_DAY = 3;
const EMAIL_RE = /^[^\s@<>()",;]+@[^\s@<>()",;]+\.[^\s@<>()",;]{2,}$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method' });
  }
  const b = req.body && typeof req.body === 'object' ? req.body : {};

  // Honeypot: Bots füllen "website" aus. Freundlich antworten, nichts tun.
  if (b.website) return res.status(200).json({ ok: true });

  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  const firstName = typeof b.firstName === 'string' ? b.firstName.trim().slice(0, 60) : '';
  const marketing = b.marketing === true;
  const source = typeof b.source === 'string' && /^[a-z0-9_-]{1,40}$/i.test(b.source) ? b.source : null;

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'email' });
  const v = validateAnswers(b.answers);
  if (!v.ok) return res.status(400).json({ error: 'answers', field: v.error });
  if (!serviceTexts.includes(b.serviceText)) return res.status(400).json({ error: 'consent' });
  if (marketing && !marketingTexts.includes(b.marketingText)) return res.status(400).json({ error: 'consent' });

  const missing = configured();
  if (missing.length) {
    console.error('haarprofil: Umgebungsvariablen fehlen:', missing.join(', '));
    return res.status(500).json({ error: 'config' });
  }

  const ip = clientIp(req);
  const ua = String(req.headers['user-agent'] || '').slice(0, 300) || null;
  const profile = profileOf(v.answers); // serverseitig neu – der Browser schlägt nur vor

  let leadId;
  try {
    // Ratenbegrenzung über die eigenen Tabellen – keine Zusatz-Infrastruktur.
    if (ip) {
      const n = await sbCount(`consents?select=id&kind=eq.service&ip=eq.${q(ip)}&granted_at=gte.${q(sinceIso(HOUR))}`);
      if (n >= MAX_PER_IP_HOUR) return res.status(429).json({ error: 'rate' });
    }
    const m = await sbCount(`leads?select=id&email=eq.${q(email)}&created_at=gte.${q(sinceIso(24 * HOUR))}`);
    if (m >= MAX_PER_EMAIL_DAY) return res.status(429).json({ error: 'rate' });

    const [lead] = await sb('leads?select=id', {
      method: 'POST',
      prefer: 'return=representation',
      body: { email, first_name: firstName || null, answers: v.answers, profile_code: profile.code, source },
    });
    leadId = lead.id;

    await sb('consents', {
      method: 'POST',
      body: {
        lead_id: leadId, kind: 'service', consent_text: b.serviceText,
        ip, user_agent: ua, confirmed_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('haarprofil storage:', err.message);
    return res.status(500).json({ error: 'storage' });
  }

  try {
    await sendResultMail(email, firstName, profile);
    await sb(`leads?id=eq.${leadId}`, { method: 'PATCH', body: { result_sent_at: new Date().toISOString() } });
  } catch (err) {
    console.error(`haarprofil mail0 lead ${leadId}:`, err.message);
    return res.status(502).json({ error: 'mail' });
  }

  let confirmSent = false;
  if (marketing) {
    try {
      const token = randomUUID();
      await sb('consents', {
        method: 'POST',
        body: {
          lead_id: leadId, kind: 'marketing', consent_text: b.marketingText,
          ip, user_agent: ua, doi_token: hashToken(token),
        },
      });
      await sendConfirmMail(email, token);
      confirmSent = true;
    } catch (err) {
      // Auswertung ist raus – das ist die bestellte Leistung. DOI-Fehler nur loggen.
      console.error(`haarprofil doi lead ${leadId}:`, err.message);
    }
  }

  // Benachrichtigung an euch. Schlägt sie fehl, hat die Kundin ihre Auswertung trotzdem.
  try {
    await sendLeadNotification({ leadId, email, firstName, profile, answers: v.answers, marketing, source });
  } catch (err) {
    console.error(`haarprofil notify lead ${leadId}:`, err.message);
  }

  console.log(`haarprofil: lead ${leadId} profil ${profile.code} marketing=${marketing} doi=${confirmSent}`);
  return res.status(200).json({ ok: true, profile: profile.code, confirmSent });
}
