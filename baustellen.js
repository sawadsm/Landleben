import * as THREE from "three";
import { bauzonen } from "./bauplaetze.js";

// ========================================
// LANDLIFE - BAUSTELLENVERWALTUNG
// ========================================

import {
  berechneFertigstellung,
  berechneFortschritt
} from "./fortschritt.js";

const baustellen = new Map();

// Neue Baustelle starten
export function starteBaustelle(id, dauer) {

  // Doppelten Ausbau verhindern
  if (baustellen.has(id)) return false;

  const start = Date.now();
  const ende = berechneFertigstellung(dauer);

  baustellen.set(id, {
    start,
    ende
  });

  return true;
}

// Pruefen, ob eine Baustelle aktiv ist
export function istBaustelleAktiv(id) {
  return baustellen.has(id);
}

// Fortschritt abfragen
export function baustellenFortschritt(id) {

  const daten = baustellen.get(id);

  if (!daten) return 0;

  return berechneFortschritt(
    daten.start,
    daten.ende
  );
}

// Fertige Baustellen ermitteln
export function fertigeBaustellen() {

  return [...baustellen.entries()]
    .filter(([id, daten]) => Date.now() >= daten.ende)
    .map(([id]) => id);
}

// Baustelle abschliessen
export function beendeBaustelle(id) {
  baustellen.delete(id);
}

// Baustellen fuer den Spielstand auslesen
export function alleBaustellen() {
  return Object.fromEntries(baustellen);
}
// ========================================
// GESPEICHERTE BAUSTELLEN LADEN
// ========================================

export function baustellenLaden(daten) {

  baustellen.clear();

  if (!daten || typeof daten !== "object") {
    return;
  }

  for (const [id, eintrag] of Object.entries(daten)) {

    if (
      !eintrag ||
      !Number.isFinite(eintrag.start) ||
      !Number.isFinite(eintrag.ende) ||
      eintrag.ende <= eintrag.start
    ) {
      continue;
    }

    baustellen.set(id, {
      start: eintrag.start,
      ende: eintrag.ende
    });
  }
}
// Daten einer laufenden Baustelle abfragen
export function getBaustelle(id) {
  return baustellen.get(id) || null;
}

// ========================================
// SICHTBARE BAUSTELLEN
// ========================================

const baustellenObjekte = new Map();

// Einfache Baustellengrafik erstellen
export function zeigeBaustelle(id, scene, position) {

  const zone = bauzonen[id];

  if (!zone) {
    console.error("Unbekannte Bauzone:", id);
    return null;
  }

  // Keine doppelte Baustellengrafik
// Bereits vorhandene Baustelle zurueckgeben
if (baustellenObjekte.has(id)) {
  return baustellenObjekte.get(id);
}

  const gruppe = new THREE.Group();

  const zaunMaterial = new THREE.MeshStandardMaterial({
    color: 0xe8a23a
  });

  const materialMaterial = new THREE.MeshStandardMaterial({
    color: 0x9b7653
  });

  // Vier Baustellenmarkierungen
// Abmessungen der jeweiligen Bauzone
const halbeBreite = zone.groesse.breite / 2;
const halbeTiefe = zone.groesse.tiefe / 2;


// Pfosten leicht innerhalb der Bauzone
const rand = 0.5;

const ecken = [
  [-halbeBreite + rand, -halbeTiefe + rand],
  [halbeBreite - rand, -halbeTiefe + rand],
  [-halbeBreite + rand, halbeTiefe - rand],
  [halbeBreite - rand, halbeTiefe - rand]
];

  for (const [x, z] of ecken) {

    const pfosten = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 1.2, 0.15),
      zaunMaterial
    );

    pfosten.position.set(x, 0.6, z);
    gruppe.add(pfosten);
  }

  // Baumaterial
  const material = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.5, 1),
    materialMaterial
  );

  material.position.set(2, 0.25, 2);
  gruppe.add(material);

 gruppe.position.set(
  zone.position.x,
  0,
  zone.position.z
);

  scene.add(gruppe);
  baustellenObjekte.set(id, gruppe);

  // Baustellenobjekt fuer die Kollisionsverwaltung bereitstellen
return gruppe;
}

// Baustellengrafik entfernen
export function entferneBaustelleGrafik(id, scene) {

  const gruppe = baustellenObjekte.get(id);

  if (!gruppe) return;

  scene.remove(gruppe);
  baustellenObjekte.delete(id);
}