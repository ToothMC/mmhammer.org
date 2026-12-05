// GET /api/haarprofil/cleanup – täglich per Vercel Cron (siehe vercel.json).
// Löscht unbestätigte Marketing-Einwilligungen nach Ablauf der DOI-Frist.
// Eine Einwilligung, die nie bestätigt wurde, ist keine.
//
// Vercel schickt "Authorization: Bearer $CRON_SECRET", wenn CRON_SECRET gesetzt ist.

import { configured, sb, q, sinceIso, DOI_DAYS } from '../_lib/haarprofil.js';

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  if (configured().length) return res.status(500).json({ error: 'config' });

  try {
    const removed = await sb(
      `consents?kind=eq.marketing&confirmed_at=is.null&granted_at=lt.${q(sinceIso(DOI_DAYS * 864e5))}&select=id`,
      { method: 'DELETE', prefer: 'return=representation' },
    );
    console.log(`haarprofil cleanup: ${removed?.length ?? 0} unbestätigte Marketing-Einträge gelöscht`);
    return res.status(200).json({ ok: true, removed: removed?.length ?? 0 });
  } catch (err) {
    console.error('haarprofil cleanup:', err.message);
    return res.status(500).json({ error: 'storage' });
  }
}
