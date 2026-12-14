// ========================================
// LANDLEBEN - ZENTRALE BAUPLAETZE
// ========================================

// Grundstück: 40 x 40 Einheiten
// X und Z sind die Koordinaten der Spielwelt.

// Sechs feste Entwicklungsbereiche
export const bauzonen = {

  kuhstall: {
    id: 1,
    name: "Kuhstall",
    freigeschaltetAb: 3,
    position: { x: -14, z: 10 },
    groesse: { breite: 10, tiefe: 12 },
    maxStufe: 3
  },

  hof: {
    id: 2,
    name: "Hof",
    freigeschaltetAb: 1,
    position: { x: -7, z: -9 },
    groesse: { breite: 14, tiefe: 12 },
    maxStufe: 3
  },

  huehnerstall: {
    id: 3,
    name: "Hühnerstall",
    freigeschaltetAb: 1,
    position: { x: 5, z: -9 },
    groesse: { breite: 6, tiefe: 9 },
    maxStufe: 3
  },

  acker: {
    id: 4,
    name: "Acker",
    freigeschaltetAb: 1,
    position: { x: 1.5, z: 8 },
    groesse: { breite: 12, tiefe: 19 },
    maxStufe: 3
  },

obstgarten: {
  id: 5,
  name: "Obstgarten",
  freigeschaltetAb: 2,
  position: { x: 14, z: 12 },
  groesse: { breite: 10, tiefe: 12 },
  maxStufe: 3
},

  lager: {
    id: 6,
    name: "Lager",
    freigeschaltetAb: 1,
    position: { x: 15, z: -15 },
    groesse: { breite: 8, tiefe: 8 },
    maxStufe: 3
  }
};


// ========================================
// ACKERFELDER
// ========================================

// Zwei Felder sind bereits vorhanden.
// Vier weitere werden später freigeschaltet.

export const ackerPositionen = [
  { id: 1, x: -1, z: 1, abAckerstufe: 1 },
  { id: 2, x: 4, z: 1, abAckerstufe: 1 },

  { id: 3, x: -1, z: 6, abAckerstufe: 2 },
  { id: 4, x: 4, z: 6, abAckerstufe: 2 },

  { id: 5, x: -1, z: 11, abAckerstufe: 3 },
  { id: 6, x: 4, z: 11, abAckerstufe: 3 }
];


// ========================================
// BAUZONEN ABFRAGEN
// ========================================

export function getBauzone(name) {
  return bauzonen[name] || null;
}

export function getFreigeschalteteZonen(hofstufe) {
  return Object.values(bauzonen).filter(
    zone => hofstufe >= zone.freigeschaltetAb
  );
}

export function getVerfuegbareAcker(hofstufe) {
  return ackerPositionen.filter(
    feld => hofstufe >= feld.abHofstufe
  );
}