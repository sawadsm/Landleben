// ========================================
// LANDLEBEN - ERFOLGSVERWALTUNG
// ========================================

// Abgeschlossene Ernte- und Einsammelvorgaenge
const erfolge = {
  wheat: 0,
  potato: 0,
  corn: 0,
  egg: 0,
  fruit: 0
};

// Erfolgreichen Vorgang zaehlen
export function erfolgHinzufuegen(produkt) {

  if (!Object.hasOwn(erfolge, produkt)) {
    erfolge[produkt] = 0;
  }

  erfolge[produkt] += 1;
}

// Anzahl erfolgreicher Vorgaenge abfragen
export function erfolgAnzahl(produkt) {
  return erfolge[produkt] || 0;
}

// Alle Erfolge fuer den Spielstand auslesen
export function alleErfolge() {
  return { ...erfolge };
}

// Gespeicherte Erfolge wiederherstellen
export function erfolgeLaden(daten) {

  if (!daten || typeof daten !== "object") return;

  for (const produkt of Object.keys(erfolge)) {

    const wert = daten[produkt];

    if (
      Number.isInteger(wert) &&
      wert >= 0
    ) {
      erfolge[produkt] = wert;
    }
  }
}