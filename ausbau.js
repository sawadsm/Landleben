// Zentrale Ausbauverwaltung fuer Landleben

export const ausbauDaten = {
    acker: {
    name: "Acker",
    maxStufe: 3,

    stufen: {
      1: {
        preis: 0,
        felder: 2,
        hofstufe: 1
      },

      2: {
        preis: 1000,
        felder: 4,
        hofstufe: 2
      },

      3: {
        preis: 3000,
        felder: 6,
        hofstufe: 3
      }
    }
  },
  hof: {
  name: "Hof",
  maxStufe: 3,

  stufen: {
    1: {
      preis: 0,
      voraussetzungen: {},
      modell: "grafik/gebaeude/farmhouse-light.glb",
      groesse: 8,
      position: { x: -5, z: -6 }
    },

    2: {
      preis: 3000,
      voraussetzungen: {
        wheat: 10,
        potato: 10,
        corn: 10,
        egg: 10
      },
      modell: "grafik/gebaeude/farmhouse-light.glb",
      groesse: 9,
      position: { x: -6, z: -7 }
    },

    3: {
      preis: 8000,
      voraussetzungen: {
        wheat: 30,
        potato: 30,
        corn: 30,
        egg: 30,
        // fruit: 30,
        // huehnerstallStufe: 2,
        // obstgartenStufe: 1
      },
      modell: "grafik/gebaeude/farmhouse-light.glb",
      groesse: 10,
      position: { x: -7, z: -8 }
    }
  }
},

  traktor: {
    name: "Traktor",
    maxStufe: 3,

    stufen: {
      1: {
        preis: 0,
        modell: "grafik/fahrzeuge/vintage-farm-tractor.glb",
        groesse: 2.5,
        geschwindigkeit: 10,
        arbeitsbreite: 1.5
      },

      2: {
        preis: 2000,
        modell: "grafik/fahrzeuge/red-farm-tractor.glb",
        groesse: 3.2,
        geschwindigkeit: 12,
        arbeitsbreite: 2.5
      },

      3: {
        preis: 5000,
        modell: "grafik/fahrzeuge/green-farm-tractor (1).glb",
        groesse: 4.0,
        geschwindigkeit: 14,
        arbeitsbreite: 3.5
      }
    }
 },

 huehnerstall: {
   name: "Hühnerstall",
   maxStufe: 3,

 stufen: {
  1: {
    preis: 500,
    hofstufe: 1,
    modell: "grafik/gebaeude/chicken-coop.glb",
    groesse: 5,
    drehung: 0
  },

  2: {
    preis: 1000,
    hofstufe: 2,
    modell: "grafik/gebaeude/chicken-coop.glb",
    groesse: 7,
    drehung: 90
  },

  3: {
    preis: 1500,
    hofstufe: 3,
    modell: "grafik/gebaeude/chicken-coop.glb",
    groesse: 9,
        drehung: 90
  }
 }
 }
};

// ========================================
// HOFSTUFE VERWALTEN
// ========================================

let aktuelleHofstufe = 1;

// Aktuelle Hofstufe abfragen
export function getHofstufe() {
  return aktuelleHofstufe;
}

// Hofstufe nach erfolgreichem Ausbau setzen
export function setHofstufe(stufe) {

  if (
    !Number.isInteger(stufe) ||
    stufe < 1 ||
    stufe > ausbauDaten.hof.maxStufe
  ) {
    return false;
  }

  aktuelleHofstufe = stufe;
  return true;
}
// ========================================
// GEBAEUDESTUFEN VERWALTEN
// ========================================

const gebaeudeStufen = {
  huehnerstall: 0,
  obstgarten: 0,
  lager: 1,
  kuhstall: 0,
  acker: 1
};

// ========================================
// PRODUKTIONSREGELN DER GEBAEUDE
// ========================================
export const gebaeudeProduktion = {

  huehnerstall: {
    futterProdukt: "wheat",
    futterMenge: 10,
    ertragProdukt: "egg",

    ertragProStufe: {
      1: 5,
      2: 10,
      3: 15
    }
  }

};

// Aktuelle Gebaeudestufe abfragen
export function getGebaeudeStufe(name) {
  return gebaeudeStufen[name] ?? 0;
}

// Gebaeudestufe nach Ausbau setzen
export function setGebaeudeStufe(name, stufe) {

  if (!Object.hasOwn(gebaeudeStufen, name)) {
    return false;
  }

  if (
    !Number.isInteger(stufe) ||
    stufe < 0 ||
    stufe > 3
  ) {
    return false;
  }

  gebaeudeStufen[name] = stufe;
  return true;
}

// Alle Gebaeudestufen fuer den Spielstand
export function alleGebaeudeStufen() {
  return { ...gebaeudeStufen };
}

// Gespeicherte Gebaeudestufen wiederherstellen
export function gebaeudeStufenLaden(daten) {

  if (!daten || typeof daten !== "object") return;

  for (const name of Object.keys(gebaeudeStufen)) {

    const stufe = daten[name];

    if (
      Number.isInteger(stufe) &&
      stufe >= 0 &&
      stufe <= 3
    ) {
      gebaeudeStufen[name] = stufe;
    }
  }
}