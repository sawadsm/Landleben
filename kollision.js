// ========================================
// LANDLEBEN - KOLLISIONSVERWALTUNG
// ========================================

import * as THREE from "three";

// Alle Hindernisse
const hindernisse = new Map();

// ========================================
// FESTE SPERRFLAECHEN FUER BAUSTELLEN
// ========================================

const sperrflaechen = new Map();

// Rechteckigen Baubereich sperren
export function sperrflaecheHinzufuegen(
  id,
  position,
  groesse,
  abstand = 0.3
) {

  sperrflaechen.set(id, {
    position: { ...position },
    groesse: { ...groesse },
    abstand
  });
}

// Baubereich wieder freigeben
export function sperrflaecheEntfernen(id) {
  sperrflaechen.delete(id);
}

// Gebäude registrieren
export function hindernisHinzufuegen(id, objekt, abstand = 0.3) {

  hindernisse.set(id, {
    objekt,
    abstand
  });
}

// Gebäude entfernen
export function hindernisEntfernen(id) {
  hindernisse.delete(id);
}

export function positionIstFrei(x, z, traktorRadius = 0.5) {

  // ========================================
// FESTE BAUSTELLENFLAECHEN PRUEFEN
// ========================================

for (const flaeche of sperrflaechen.values()) {

  const { position, groesse, abstand } = flaeche;

  const sicherheit = abstand + traktorRadius;

  const halbeBreite = groesse.breite / 2;
  const halbeTiefe = groesse.tiefe / 2;

  if (
    x >= position.x - halbeBreite - sicherheit &&
    x <= position.x + halbeBreite + sicherheit &&
    z >= position.z - halbeTiefe - sicherheit &&
    z <= position.z + halbeTiefe + sicherheit
  ) {
    return false;
  }
}

  for (const [id, eintrag] of hindernisse) {

    const objekt = eintrag.objekt;

    // Entfernte oder unsichtbare Objekte ignorieren
    if (!objekt.parent || !objekt.visible) continue;

    // Baeume: Nur Stammnaehe blockieren
    if (id.startsWith("baum-")) {

      const position = new THREE.Vector3();
      objekt.getWorldPosition(position);

      const radius = 0.45 + traktorRadius;

      if (
        Math.hypot(x - position.x, z - position.z) < radius
      ) {
        return false;
      }

      continue;
    }

    // Gebaeude: Aktuelle Groesse und Position verwenden
    const bounds = new THREE.Box3().setFromObject(objekt);

    const abstand = eintrag.abstand + traktorRadius;

    if (
      x >= bounds.min.x - abstand &&
      x <= bounds.max.x + abstand &&
      z >= bounds.min.z - abstand &&
      z <= bounds.max.z + abstand
    ) {
      return false;
    }
  }

  return true;
}

