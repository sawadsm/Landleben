import * as THREE from "three";

// ========================================
// LANDLEBEN - ZEITVERWALTUNG
// ========================================

export const vorgangsZeiten = {
  gebaeudeBauen: 60000,
  gebaeudeVerbessern: 45000,
  hofVerbessern: 45000,
  traktorVerbessern: 45000,

  automatischeErnte: {
    1: 30000,
    2: 20000,
    3: 15000
  },

  eierProduzieren: 60000,
  milchProduzieren: 90000,
  produkteEinsammeln: 5000
};

// Zeitpunkt der Fertigstellung berechnen
export function berechneFertigstellung(dauer) {
  return Date.now() + dauer;
}

// Fortschritt zwischen 0 und 1 berechnen
export function berechneFortschritt(start, ende) {

  if (ende <= start) return 1;

  return Math.max(
    0,
    Math.min(
      1,
      (Date.now() - start) / (ende - start)
    )
  );
}
// ========================================
// EINHEITLICHE FORTSCHRITTSANZEIGE
// ========================================

let fortschrittTimer = null;

export function zeigeFortschritt(titel, start, ende) {

  const fenster = document.getElementById("globalProgress");
  const titelElement = document.getElementById("globalProgressTitle");
  const balken = document.getElementById("globalProgressFill");

  // Vorherigen Anzeigetimer beenden
  if (fortschrittTimer !== null) {
    clearInterval(fortschrittTimer);
    fortschrittTimer = null;
  }

  titelElement.textContent = titel;
  fenster.style.display = "flex";

  function aktualisieren() {

    const fortschritt = berechneFortschritt(start, ende);

    balken.style.width = `${fortschritt * 100}%`;

    if (fortschritt >= 1) {
      clearInterval(fortschrittTimer);
      fortschrittTimer = null;
    }
  }

  aktualisieren();

  if (Date.now() < ende) {
    fortschrittTimer = setInterval(aktualisieren, 100);
  }
}

// Fortschrittsfenster schliessen
export function initFortschrittsAnzeige() {

  document.getElementById("closeGlobalProgress")
    .addEventListener("click", () => {

      document.getElementById("globalProgress").style.display = "none";

      if (fortschrittTimer !== null) {
        clearInterval(fortschrittTimer);
        fortschrittTimer = null;
      }
    });
}
// ========================================
// FORTSCHRITT UEBER GEBAEUDEN
// ========================================

const gebaeudeFortschritte = new Map();

// Fortschritt fuer ein Gebaeude registrieren
export function registriereGebaeudeFortschritt(
  id,
  objekt,
  start,
  ende
) {

gebaeudeFortschritte.set(id, {
  objekt,
  start,
  ende
});
}

// Fortschritt entfernen
export function entferneGebaeudeFortschritt(id) {
  gebaeudeFortschritte.delete(id);
}

// Aktuelle Gebaeudefortschritte abfragen
export function alleGebaeudeFortschritte() {
  return gebaeudeFortschritte;
}
// ========================================
// FORTSCHRITTSBALKEN IN DER SPIELWELT
// ========================================

const balkenElemente = new Map();

export function aktualisiereGebaeudeBalken(camera) {

  const layer = document.getElementById(
    "buildingProgressLayer"
  );

  if (!layer) return;

  const jetzt = Date.now();

  for (const [id, daten] of alleGebaeudeFortschritte()) {

    // Abgeschlossene Vorgaenge entfernen
    if (jetzt >= daten.ende) {

      const alterBalken = balkenElemente.get(id);

      if (alterBalken) {
        alterBalken.remove();
        balkenElemente.delete(id);
      }

      entferneGebaeudeFortschritt(id);
      continue;
    }

    // Balken bei Bedarf erstellen
    let balken = balkenElemente.get(id);

    if (!balken) {

      balken = document.createElement("div");
      balken.className = "buildingProgress";

      const fuellung = document.createElement("div");
      fuellung.className = "buildingProgressFill";

      balken.appendChild(fuellung);
      layer.appendChild(balken);

      balkenElemente.set(id, balken);
    }

    // Fortschritt berechnen
    const fortschritt = berechneFortschritt(
      daten.start,
      daten.ende
    );

    balken.firstElementChild.style.width =
      `${fortschritt * 100}%`;


// Aktuelles Objekt ermitteln
const objekt = typeof daten.objekt === "function"
  ? daten.objekt()
  : daten.objekt;

if (!objekt || !objekt.parent) {
  balken.style.display = "none";
  continue;
}

const bounds = new THREE.Box3().setFromObject(objekt);

    const position = bounds.getCenter(
      new THREE.Vector3()
    );

    position.y = bounds.max.y + 0.8;

    // 3D-Position in Bildschirmposition umrechnen
    position.project(camera);

    const x = (position.x * 0.5 + 0.5) *
      window.innerWidth;

    const y = (-position.y * 0.5 + 0.5) *
      window.innerHeight;

    balken.style.left = `${x}px`;
    balken.style.top = `${y}px`;

    balken.style.display =
      position.z >= -1 && position.z <= 1
        ? "block"
        : "none";
  }
}