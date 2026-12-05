// POST /api/haarprofil/delete  { email }
// Löschanfrage (Art. 17 DSGVO): entfernt alle Leads einer Adresse samt
// Einwilligungen (on delete cascade). Nur mit Admin-Token, nicht öffentlich.
//
//   curl -X POST https://…/api/haarprofil/delete \
//     -H "Authorization: Bearer $HAARPROFIL_ADMIN_TOKEN" \
//     -H "Content-Type: application/json" -d '{"email":"…"}'
//
// Die Adresse im Marketing-Tool muss zusätzlich dort gelöscht werden,
// solange removeFromMarketingList nicht implementiert ist.

import { configured, sb, q, removeFromMarketingList } from '../_lib/haarprofil.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method' });
  }
  const admin = process.env.HAARPROFIL_ADMIN_TOKEN;
  if (!admin || admin.length < 24 || req.headers.authorization !== `Bearer ${admin}`) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  if (configured().length) return res.status(500).json({ error: 'config' });

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email || email.length > 254) return res.status(400).json({ error: 'email' });

  try {
    const removed = await sb(`leads?email=eq.${q(email)}&select=id`, { method: 'DELETE', prefer: 'return=representation' });
    for (const r of removed ?? []) {
      await removeFromMarketingList(r.id).catch((err) => console.error(`haarprofil delete marketing lead ${r.id}:`, err.message));
    }
    console.log(`haarprofil delete: ${removed?.length ?? 0} Leads gelöscht`);
    return res.status(200).json({ ok: true, removed: removed?.length ?? 0 });
  } catch (err) {
    console.error('haarprofil delete:', err.message);
    return res.status(500).json({ error: 'storage' });
  }
}
