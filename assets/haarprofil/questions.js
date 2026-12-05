// Haarprofil – die neun Fragen als Daten.
// Wird im Browser (Fragebogen) und auf dem Server (Validierung) verwendet.
//
// Regeln beim Ändern:
// - Werte (value) sind technische Schlüssel und werden NIE umbenannt –
//   sonst werden alte Datensätze unlesbar. Labels dürfen sich ändern.
// - Jede Frage braucht eine Option, die passt, wenn nichts passt.
// - Keine Fragen zu Krankheit, Medikamenten, Schwangerschaft, Wechseljahren
//   (Gesundheitsdaten nach Art. 9 DSGVO).

export const questions = [
  {
    id: 'q1',
    text: 'Wie fühlt sich deine Kopfhaut an?',
    options: [
      { value: 'normal',      label: 'Normal und ausgeglichen' },
      { value: 'trocken',     label: 'Eher trocken' },
      { value: 'fettig',      label: 'Fettig' },
      { value: 'misch',       label: 'Mischhaut' },
      { value: 'empfindlich', label: 'Empfindlich' },
      { value: 'gereizt',     label: 'Gereizt oder gerötet' },
    ],
  },
  {
    id: 'q2',
    text: 'Kennst du eines davon?',
    hint: 'Mehrfachauswahl möglich.',
    multiple: true,
    exclusive: 'keine',
    options: [
      { value: 'juckreiz',   label: 'Juckreiz' },
      { value: 'schuppen',   label: 'Schuppen' },
      { value: 'spannen',    label: 'Spannungsgefühl' },
      { value: 'nachfetten', label: 'Schnelles Nachfetten' },
      { value: 'keine',      label: 'Nichts davon' },
    ],
  },
  {
    id: 'q3',
    text: 'Wie oft wäschst du deine Haare?',
    options: [
      { value: 'taeglich',      label: 'Täglich' },
      { value: 'alle_2_3',      label: 'Alle zwei bis drei Tage' },
      { value: 'zweimal_woche', label: 'Ein- bis zweimal pro Woche' },
      { value: 'seltener',      label: 'Seltener' },
    ],
  },
  {
    id: 'q4',
    text: 'Wie würdest du dein Haar beschreiben?',
    hint: 'Gemeint ist das einzelne Haar und die Fülle insgesamt.',
    options: [
      { value: 'sehr_fein', label: 'Sehr fein, wenig Fülle' },
      { value: 'fein',      label: 'Eher fein' },
      { value: 'mittel',    label: 'Mittel' },
      { value: 'kraeftig',  label: 'Kräftig und dicht' },
    ],
  },
  {
    id: 'q5',
    text: 'Wie lang sind deine Haare?',
    options: [
      { value: 'kurz',      label: 'Kurz' },
      { value: 'kinn',      label: 'Kinn- bis schulterlang' },
      { value: 'lang',      label: 'Lang' },
      { value: 'sehr_lang', label: 'Sehr lang' },
    ],
  },
  {
    id: 'q6',
    text: 'Welche Struktur hat dein Haar?',
    options: [
      { value: 'glatt',  label: 'Glatt' },
      { value: 'wellig', label: 'Wellig' },
      { value: 'lockig', label: 'Lockig' },
      { value: 'kraus',  label: 'Kraus' },
    ],
  },
  {
    id: 'q7',
    text: 'Ist dein Haar behandelt?',
    hint: 'Mehrfachauswahl möglich.',
    multiple: true,
    exclusive: 'keine',
    options: [
      { value: 'gefaerbt',  label: 'Gefärbt oder getönt' },
      { value: 'blondiert', label: 'Blondiert oder Strähnchen' },
      { value: 'chemisch',  label: 'Dauerwelle oder chemisch geglättet' },
      { value: 'keine',     label: 'Nichts davon, naturbelassen' },
    ],
  },
  {
    id: 'q8',
    text: 'Wie oft nutzt du Föhn, Glätteisen oder Lockenstab?',
    options: [
      { value: 'nie',      label: 'So gut wie nie' },
      { value: 'selten',   label: 'Ab und zu' },
      { value: 'mehrmals', label: 'Mehrmals pro Woche' },
      { value: 'taeglich', label: 'Täglich' },
    ],
  },
  {
    id: 'q9',
    text: 'Was wünschst du dir am meisten für dein Haar?',
    hint: 'Wähle bis zu zwei.',
    multiple: true,
    maxChoices: 2,
    options: [
      { value: 'volumen',      label: 'Mehr Volumen' },
      { value: 'feuchtigkeit', label: 'Mehr Feuchtigkeit und Geschmeidigkeit' },
      { value: 'farbschutz',   label: 'Länger schöne Farbe' },
      { value: 'glanz',        label: 'Mehr Glanz' },
      { value: 'frizz',        label: 'Weniger Frizz' },
      { value: 'ruhe',         label: 'Eine ruhigere Kopfhaut' },
      { value: 'staerke',      label: 'Widerstandsfähigeres Haar' },
    ],
  },
];

// Prüft Antworten streng gegen die Fragen. Liefert { ok, answers } mit
// bereinigten Antworten oder { ok: false, error }.
export function validateAnswers(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, error: 'answers' };
  }
  const clean = {};
  for (const q of questions) {
    const raw = input[q.id];
    const allowed = new Set(q.options.map((o) => o.value));
    if (q.multiple) {
      if (!Array.isArray(raw) || raw.length === 0) return { ok: false, error: q.id };
      const vals = [...new Set(raw)];
      if (!vals.every((v) => typeof v === 'string' && allowed.has(v))) return { ok: false, error: q.id };
      if (q.maxChoices && vals.length > q.maxChoices) return { ok: false, error: q.id };
      if (q.exclusive && vals.includes(q.exclusive) && vals.length > 1) return { ok: false, error: q.id };
      clean[q.id] = vals;
    } else {
      if (typeof raw !== 'string' || !allowed.has(raw)) return { ok: false, error: q.id };
      clean[q.id] = raw;
    }
  }
  const extra = Object.keys(input).filter((k) => !questions.some((q) => q.id === k));
  if (extra.length) return { ok: false, error: 'unknown' };
  return { ok: true, answers: clean };
}
