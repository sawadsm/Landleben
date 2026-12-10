// ========================================
// LANDLEBEN - KOLLISIONSVERWALTUNG
// ========================================

import * as THREE from "three";

// Alle Hindernisse
const hindernisse = new Map();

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

