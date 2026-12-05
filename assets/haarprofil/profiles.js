// Haarprofil – Texte und Produktzuordnung. Pflegt Meike, nicht der Code.
//
// STATUS: ENTWURF vom 2026-12-05, erstellt anhand des deutschen MONAT-Shops
// (meikehammer.mymonat.com, Markt Deutschland). Muss von Meike fachlich geprüft
// und von MONAT freigegeben werden, bevor echte Besucher kommen.
//
// Grundgedanke: Die KOPFHAUT bestimmt Shampoo und Kopfhaut-Extra,
// das HAAR (fein / kräftig / coloriert) bestimmt Spülung und Haarpflege.
// Bevorzugt Produkte, die am 2026-12-05 lieferbar waren.
// Anwendungstexte nur aus den Produktseiten bzw. allgemein – keine Heilversprechen.
//
// Aufbau:
// - catalog: jedes Produkt einmal, mit Name und Anwendung
// - products: Empfehlung je Profilcode "kopfhaut:haar" (alle 15 belegt);
//   fehlt ein Code, greift "default"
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
  hitzeschutz:    'Du stylst oft mit Hitze – die MONAT Studio One™ Föhncreme schützt dein Haar beim Föhnen.',
  leave_in:       'Für blondierte Längen: REJUVABEADS® nach dem Waschen in Längen und Spitzen des handtuchtrockenen Haars geben, eine Minute warten, dann wie gewohnt stylen.',
  grosse_gebinde: 'Bei deiner Haarlänge lohnen sich die Pflegesysteme – Shampoo, Spülung und Pflege im Set.',
};

// Meikes eigener Shop. NICHT corp.mymonat.com verlinken – dort fehlt die
// Zuordnung zu Meike als Partnerin.
//
// Bewusst KEINE Links auf einzelne Produkte: Ohne Shop-Cookie landen
// Produktlinks bei Erstbesuchern auf der US-Übersicht (geprüft 2026-12-05).
// Verlässlich ist nur MONATs Länderauswahl: Sie öffnet Meikes Shop direkt im
// Markt Deutschland (market_id=25, language_id=53 = Deutsch).
const SHOP = 'https://meikehammer.mymonat.com';

export const catalog = {
  reviveShampoo: {
    name: 'Volumenverstärkendes Revive™ Shampoo',
    use: 'Schwereloses Shampoo für feines Haar – ins nasse Haar einmassieren, aufschäumen und gut ausspülen.',
  },
  revitalizeSpuelung: {
    name: 'Volumenverstärkende Revitalize™ Spülung',
    use: 'Die leichte Spülung für mehr Fülle – nach dem Shampoo in die Längen geben, kurz einwirken lassen, ausspülen.',
  },
  moxieMousse: {
    name: 'MONAT Studio One™ The Moxie™ Volumen-Mousse',
    use: 'Für mehr Volumen beim Styling – eine kleine Menge am Ansatz ins handtuchtrockene Haar geben, dann föhnen.',
  },
  renewShampoo: {
    name: 'Renew™ Shampoo',
    use: 'Feuchtigkeitsshampoo für mittleres bis kräftiges Haar – ins nasse Haar einmassieren, 2–3 Minuten einwirken lassen, ausspülen.',
  },
  renewSpuelung: {
    name: 'Renew™ Spülung',
    use: 'Nach dem Shampoo vom Ansatz bis in die Spitzen verteilen, 3–5 Minuten einwirken lassen, gut ausspülen.',
  },
  rejuveniqe: {
    name: 'REJUVENIQE®',
    use: 'Pflegeöl als Kur vor der Haarwäsche – großzügig auf Haar und Kopfhaut geben, 15 Minuten einwirken lassen, dann wie gewohnt waschen.',
  },
  bondShampoo: {
    name: 'MONAT Bond IQ™ Stärkendes Shampoo',
    use: 'Mildes, stärkendes Shampoo für die tägliche Wäsche, auch bei coloriertem Haar – ins nasse Haar einmassieren, ausspülen.',
  },
  bondSpuelung: {
    name: 'MONAT Bond IQ™ Stärkende Spülung',
    use: 'Die stärkende Partnerin zum Shampoo – in die Längen geben, kurz einwirken lassen, ausspülen.',
  },
  bondLeaveIn: {
    name: 'MONAT Bond IQ™ Peptid-Therapie Leave-in-Creme',
    use: 'Pflege, die im Haar bleibt – nach dem Waschen in Längen und Spitzen verteilen, nicht ausspülen.',
  },
  feuchtigkeitSpuelung: {
    name: 'Erweiterte Feuchtigkeitsspülung',
    use: 'Feuchtigkeit für trockenes, feines bis mittleres Haar – nach dem Shampoo in die Längen geben, einwirken lassen, ausspülen.',
  },
  scalpComfort: {
    name: 'MONAT Scalp Comfort™ Ausgleichendes Serum',
    use: 'Leichtes, kühlendes Serum für trockene oder empfindliche Kopfhaut – direkt auf die Kopfhaut geben und sanft einmassieren.',
  },
  blackShampoo: {
    name: 'MONAT BLACK™ Shampoo + Spülung',
    use: '2-in-1 für Reinigung und Pflege in einem Schritt, auch für coloriertes Haar – ins nasse Haar einmassieren, 2–3 Minuten einwirken lassen, ausspülen.',
  },
  essigSpuelung: {
    name: 'Reinigende Essigspülung',
    use: 'Befreit Haar und Kopfhaut von Rückständen, ohne auszutrocknen – ideal an Tagen ohne Shampoo.',
  },
  champTrockenshampoo: {
    name: 'MONAT Studio One™ The Champ™ Pflegendes Trockenshampoo',
    use: 'Für frisches Haar zwischen zwei Wäschen – am Ansatz aufsprühen, kurz einwirken lassen, ausbürsten.',
  },
};

const c = catalog;
const set = (haupt, partner, extra) => ({ haupt, partner, extra });

export const products = {
  // Ausgeglichene Kopfhaut: das Haar entscheidet
  'normal:fein':          set(c.reviveShampoo, c.revitalizeSpuelung, c.moxieMousse),
  'normal:kraeftig':      set(c.renewShampoo, c.renewSpuelung, c.rejuveniqe),
  'normal:gefaerbt':      set(c.bondShampoo, c.bondSpuelung, c.bondLeaveIn),

  // Trockene Kopfhaut: Feuchtigkeit + beruhigendes Kopfhautserum
  'trocken:fein':         set(c.bondShampoo, c.feuchtigkeitSpuelung, c.scalpComfort),
  'trocken:kraeftig':     set(c.renewShampoo, c.renewSpuelung, c.scalpComfort),
  'trocken:gefaerbt':     set(c.bondShampoo, c.bondSpuelung, c.scalpComfort),

  // Schnell fettende Kopfhaut: klärend reinigen, Waschtage strecken
  'fettig:fein':          set(c.blackShampoo, c.essigSpuelung, c.champTrockenshampoo),
  'fettig:kraeftig':      set(c.blackShampoo, c.essigSpuelung, c.champTrockenshampoo),
  'fettig:gefaerbt':      set(c.blackShampoo, c.essigSpuelung, c.bondLeaveIn),

  // Empfindliche Kopfhaut: mildes, pH-optimiertes Shampoo + Kopfhautserum
  'empfindlich:fein':     set(c.bondShampoo, c.feuchtigkeitSpuelung, c.scalpComfort),
  'empfindlich:kraeftig': set(c.bondShampoo, c.renewSpuelung, c.scalpComfort),
  'empfindlich:gefaerbt': set(c.bondShampoo, c.bondSpuelung, c.scalpComfort),

  // Schuppen: klären und die Kopfhaut beruhigen – unabhängig vom Haar
  'schuppen:fein':        set(c.blackShampoo, c.essigSpuelung, c.scalpComfort),
  'schuppen:kraeftig':    set(c.blackShampoo, c.essigSpuelung, c.scalpComfort),
  'schuppen:gefaerbt':    set(c.blackShampoo, c.essigSpuelung, c.scalpComfort),
};
products.default = products['normal:kraeftig'];

// Allgemeiner Link (Button in Mail 0) – Kauf und Registrierung nur dort.
export const shopUrl = `${SHOP}/render_site/meikehammer/change_site_market?language_id=53&market_id=25`;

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
