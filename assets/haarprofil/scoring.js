// Haarprofil – aus neun Antworten wird ein Profilcode: Kopfhaut × Haarzustand.
// Läuft im Browser (nur Vorschau) und auf dem Server (maßgeblich).
//
// Die Reihenfolge der Prüfungen IST die Logik: Schuppen schlagen alles,
// gefärbtes Haar schlägt die Haarstärke. Änderungen daran sind eine fachliche
// Entscheidung (Meike), kein Refactoring.

function scalpOf(a) {
  const issues = a.q2 ?? [];
  if (issues.includes('schuppen')) return 'schuppen';
  if (a.q1 === 'empfindlich' || a.q1 === 'gereizt') return 'empfindlich';
  if (a.q1 === 'fettig' || a.q1 === 'misch') return 'fettig';
  if (a.q1 === 'trocken') return 'trocken';
  return 'normal';
}

function hairOf(a) {
  const treated = a.q7 ?? [];
  if (treated.includes('blondiert') || treated.includes('gefaerbt')) return 'gefaerbt';
  if (a.q4 === 'sehr_fein' || a.q4 === 'fein') return 'fein';
  return 'kraeftig';
}

export function profileOf(a) {
  const scalp = scalpOf(a);
  const hair = hairOf(a);

  const addons = [];
  if (a.q8 === 'mehrmals' || a.q8 === 'taeglich') addons.push('hitzeschutz');
  if ((a.q7 ?? []).includes('blondiert')) addons.push('leave_in');
  if (a.q5 === 'lang' || a.q5 === 'sehr_lang') addons.push('grosse_gebinde');

  return { code: `${scalp}:${hair}`, scalp, hair, addons };
}
