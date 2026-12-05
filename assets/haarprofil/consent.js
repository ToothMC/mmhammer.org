// Haarprofil – Einwilligungstexte. ENTWURF, vor dem Start rechtlich prüfen lassen.
//
// Der Text, den die Person sieht, wird wörtlich in der Datenbank gespeichert.
// Beim Ändern: neuen Text OBEN in die Liste einfügen und die alten stehen lassen,
// damit Absendungen aus noch offenen Browser-Tabs weiter angenommen werden.

export const serviceTexts = [
  'Ich möchte meine persönliche Haarprofil-Auswertung per E-Mail erhalten. Dafür werden meine E-Mail-Adresse und meine Antworten gespeichert.',
];

export const marketingTexts = [
  'Ja, schick mir Pflegetipps und Produktempfehlungen, die genau zu meinem Haarprofil passen – gelegentlich per E-Mail von Meike Hammer. Abmelden geht jederzeit mit einem Klick.',
  'Ja, ich möchte außerdem gelegentlich Pflegetipps und Produktempfehlungen von Meike Hammer per E-Mail bekommen, passend zu meinem Haarprofil. Ich kann mich jederzeit mit einem Klick wieder abmelden.',
];

export const serviceText = serviceTexts[0];
export const marketingText = marketingTexts[0];
