// Haarprofil – Texte und Produktzuordnung. Pflegt Meike, nicht der Code.
//
// STATUS: PLATZHALTER. Die Produktzuordnung wartet auf MONATs Freigabe.
// Bis dahin stehen überall "[PRODUKT]". Nicht live schalten, solange das so ist.
//
// Aufbau:
// - scalp / hair: Bausteine für Titel und Beschreibung des Profils
// - products: Empfehlung je Profilcode "kopfhaut:haar"; fehlt ein Code,
//   greift "default" – niemand sieht eine leere Seite.
// - addons: Zusatzhinweise aus dem Scoring

export const scalp = {
  normal:      { title: 'Ausgeglichene Kopfhaut', text: 'Deine Kopfhaut ist im Gleichgewicht. Hier geht es vor allem darum, diesen Zustand mit milder Pflege zu halten.' },
  trocken:     { title: 'Trockene Kopfhaut',      text: 'Deine Kopfhaut wünscht sich Feuchtigkeit und eine sanfte Reinigung, die sie nicht weiter austrocknet.' },
  fettig:      { title: 'Schnell fettende Kopfhaut', text: 'Deine Kopfhaut produziert viel Talg. Eine gründliche, aber milde Reinigung hilft, länger frisch zu bleiben.' },
  empfindlich: { title: 'Empfindliche Kopfhaut',  text: 'Deine Kopfhaut reagiert schnell. Milde Formeln ohne unnötige Zusätze sind hier die erste Wahl.' },
  schuppen:    { title: 'Kopfhaut mit Schuppen',  text: 'Schuppen bestimmen deine Pflege am stärksten. Eine Routine, die die Kopfhaut beruhigt und klärt, steht an erster Stelle.' },
};

export const hair = {
  fein:     { title: 'feines Haar',    text: 'Feines Haar braucht Pflege, die nicht beschwert und Fülle schenkt.' },
  kraeftig: { title: 'kräftiges Haar', text: 'Kräftiges Haar verträgt reichhaltige Pflege und dankt es mit Geschmeidigkeit.' },
  gefaerbt: { title: 'coloriertes Haar', text: 'Bei coloriertem Haar steht der Schutz von Farbe und Struktur im Vordergrund.' },
};

export const addons = {
  hitzeschutz:    'Du stylst oft mit Hitze – ein Hitzeschutz gehört in deine Routine.',
  leave_in:       'Blondiertes Haar profitiert von einer Pflege, die im Haar bleibt.',
  grosse_gebinde: 'Bei deiner Haarlänge lohnen sich die größeren Größen.',
};

const placeholder = {
  haupt:   { name: '[PRODUKT]', use: 'Anwendung folgt.' },
  partner: { name: '[PRODUKT]', use: 'Anwendung folgt.' },
  extra:   { name: '[PRODUKT]', use: 'Anwendung folgt.' },
};

export const products = {
  default: placeholder,
  // Beispiel, sobald freigegeben:
  // 'empfindlich:gefaerbt': {
  //   haupt:   { name: '…', use: '…' },
  //   partner: { name: '…', use: '…' },
  //   extra:   { name: '…', use: '…' },
  // },
};

// Link für alle Produkte in Mail 0 – Kauf und Registrierung nur dort.
export const shopUrl = 'https://meikehammer.mymonat.com/';

export function describe(profile) {
  const s = scalp[profile.scalp] ?? scalp.normal;
  const h = hair[profile.hair] ?? hair.kraeftig;
  return {
    title: `${s.title}, ${h.title}`,
    text: `${s.text} ${h.text}`,
    products: products[profile.code] ?? products.default,
    addons: profile.addons.map((k) => addons[k]).filter(Boolean),
  };
}
