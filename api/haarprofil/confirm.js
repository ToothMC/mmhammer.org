// POST /api/haarprofil/confirm  { token }
// Bestätigt die Werbe-Einwilligung (Double-Opt-in). Erst danach geht die
// Adresse ins Marketing-Tool.
//
// Bewusst POST statt GET: Mail-Scanner rufen Links in Mails automatisch auf.
// Ein GET-Link würde so ohne Zutun der Person bestätigen. Der Link in der Mail
// öffnet deshalb die Seite /haarprofil-bestaetigung, deren Skript hier per POST
// bestätigt – ohne weiteren Klick, aber nicht durch bloßes Abrufen des Links.

import { configured, sb, q, sinceIso, hashToken, DOI_DAYS, addToMarketingList } from '../_lib/haarprofil.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method' });
  }
  const token = req.body && typeof req.body.token === 'string' ? req.body.token : '';
  if (!/^[0-9a-f-]{36}$/i.test(token)) return res.status(400).json({ error: 'invalid' });
  if (configured().length) return res.status(500).json({ error: 'config' });

  try {
    // Nur unbestätigt und nur innerhalb der Frist – ein zweiter Klick löst nichts doppelt aus.
    const rows = await sb(
      `consents?doi_token=eq.${hashToken(token)}&kind=eq.marketing&confirmed_at=is.null` +
      `&granted_at=gte.${q(sinceIso(DOI_DAYS * 864e5))}&select=lead_id`,
      { method: 'PATCH', prefer: 'return=representation', body: { confirmed_at: new Date().toISOString() } },
    );
    if (!rows || rows.length === 0) {
      // Schon bestätigt? Dann ist das kein Fehler für die Person.
      const done = await sb(`consents?doi_token=eq.${hashToken(token)}&confirmed_at=not.is.null&select=id`);
      return done?.length
        ? res.status(200).json({ ok: true, already: true })
        : res.status(410).json({ error: 'expired' });
    }
    const leadId = rows[0].lead_id;
    const [lead] = await sb(`leads?id=eq.${leadId}&select=email,profile_code`);
    if (lead) {
      try {
        await addToMarketingList(leadId, lead.email, lead.profile_code);
      } catch (err) {
        // Einwilligung ist protokolliert; Übertragung kann nachgeholt werden.
        console.error(`haarprofil marketing lead ${leadId}:`, err.message);
      }
    }
    console.log(`haarprofil: doi bestätigt lead ${leadId}`);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('haarprofil confirm:', err.message);
    return res.status(500).json({ error: 'storage' });
  }
}
