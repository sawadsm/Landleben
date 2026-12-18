import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/loaders/GLTFLoader.js";
import { fruchtDaten } from "./fruechte.js";
import {
 ausbauDaten,
 gebaeudeProduktion,
 getHofstufe,
 setHofstufe,
 getGebaeudeStufe,
 setGebaeudeStufe,
 alleGebaeudeStufen,
 gebaeudeStufenLaden
} from "./ausbau.js";
import {
  initShop,
  getTraktorStufe,
  setTraktorStufe
} from "./shop.js";
import {
  hindernisHinzufuegen,
  hindernisEntfernen,
  positionIstFrei,
  sperrflaecheHinzufuegen,
  sperrflaecheEntfernen
} from "./kollision.js";
import { initEinstellungen } from "./einstellungen.js";
import {
  bauzonen,
  ackerPositionen
} from "./bauplaetze.js";
import {
  erfolgHinzufuegen,
  erfolgAnzahl,
  alleErfolge,
  erfolgeLaden
} from "./erfolge.js";
import {
  spielstandSpeichern,
  spielstandLaden
} from "./spielstand.js";
import {
  lager,
  einlagern,
  bestand,
  entnehmen,
  alleBestaende
} from "./lager.js";
import {
 vorgangsZeiten,
 initFortschrittsAnzeige,
 zeigeFortschritt,
 aktualisiereGebaeudeBalken,
 registriereGebaeudeFortschritt
} from "./fortschritt.js";
import {
  alleBaustellen,
  baustellenLaden,
  fertigeBaustellen,
  beendeBaustelle,
  getBaustelle,
  zeigeBaustelle,
  entferneBaustelleGrafik
} from "./baustellen.js";


// Spielwelt
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd5f4);

// Kamera
const camera = new THREE.OrthographicCamera(
  -12, 12, 12, -12, 0.1, 100
);
camera.position.set(16, 22, 25);
camera.lookAt(0, 0, 0);

// Darstellung
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Beleuchtung
scene.add(new THREE.HemisphereLight(0xffffff, 0x68834e, 2.4));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-5, 15, 10);
scene.add(sun);

// Gebäude und Objekte
function box(x, y, z, w, h, d, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color })
  );

  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

function roof(x, z, width, depth, height) {
  const mesh = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(width, depth) * 0.76, 1.7, 4),
    new THREE.MeshStandardMaterial({ color: 0xb94b2f })
  );

  mesh.rotation.y = Math.PI / 4;
  mesh.position.set(x, height, z);
  scene.add(mesh);
}

// ========================================
// BAUZONEN-VORSCHAU
// ========================================

const bauzonenVorschau = new THREE.Group();

// Einheitliche Farbe fuer alle Bauzonen
const bauzonenFarbe = 0x4f8f45;

for (const [name, zone] of Object.entries(bauzonen)) {

  const material = new THREE.MeshBasicMaterial({
color: bauzonenFarbe,
transparent: true,
opacity: 0.10,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const flaeche = new THREE.Mesh(
    new THREE.PlaneGeometry(
      zone.groesse.breite,
      zone.groesse.tiefe
    ),
    material
  );

  flaeche.rotation.x = -Math.PI / 2;

  flaeche.position.set(
    zone.position.x,
    0.035,
    zone.position.z
  );

  bauzonenVorschau.add(flaeche);
}

scene.add(bauzonenVorschau);

// ========================================
// LANDLIFE - NEUE HOFFLAECHE 40x40
// ========================================

// Bestehender Boden
box(0, -0.25, 0, 40, 0.5, 40, 0x80bd60);

// Neue Grastextur mit 2D-Fahrspuren
const hofTextur = new THREE.TextureLoader().load(
  "grafik/40x40_Flaeche.png"
);

hofTextur.colorSpace = THREE.SRGBColorSpace;

const hofMaterial = new THREE.MeshBasicMaterial({
  map: hofTextur,
  side: THREE.DoubleSide
});

const hofFlaeche = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  hofMaterial
);

hofFlaeche.rotation.x = -Math.PI / 2;
hofFlaeche.position.set(0, 0.01, 0);

scene.add(hofFlaeche);

// ========================================
// LANDLIFE - LANDSCHAFTSHINTERGRUND
// ========================================

const hintergrundTextur = new THREE.TextureLoader().load(
  "grafik/Hintergrund.png"
);

hintergrundTextur.colorSpace = THREE.SRGBColorSpace;

const hintergrundMaterial = new THREE.MeshBasicMaterial({
  map: hintergrundTextur,
  side: THREE.DoubleSide,
  depthWrite: false
});

const hintergrund = new THREE.Mesh(
  new THREE.PlaneGeometry(110, 110),
  hintergrundMaterial
);

hintergrund.rotation.x = -Math.PI / 12;
hintergrund.position.set(0, -0.51, 0);
hintergrund.renderOrder = -1;

scene.add(hintergrund);

// ========================================
// LANDLIFE - 3D-ZAUN
// ========================================

const zaunLoader = new GLTFLoader();

zaunLoader.load(
  "grafik/gebaeude/LandLife_Zaun.glb",

  function (gltf) {

    const zaun = gltf.scene;

    zaun.position.set(0, 0, 0);

    scene.add(zaun);

    console.log("LandLife-Zaun geladen!");

  },

  undefined,

  function (error) {
    console.error("Zaun konnte nicht geladen werden:", error);
  }
);


// Natuerlicher gerader Feldweg
//const weg = new THREE.Group();

// Erdiger Untergrund
//const wegMaterial = new THREE.MeshStandardMaterial({
//  color: 0xb99a70,
//  roughness: 1
//});

//const wegBoden = new THREE.Mesh(
//new THREE.PlaneGeometry(1.8, 24),
//  wegMaterial
//);

//wegBoden.rotation.x = -Math.PI / 2;
//wegBoden.position.y = 0.015;
//weg.add(wegBoden);

// Zwei Fahrspuren
//const spurMaterial = new THREE.MeshStandardMaterial({
//  color: 0x96764e,
//  roughness: 1
//});

//for (const x of [-0.5, 0.5]) {
 // const spur = new THREE.Mesh(
//new THREE.PlaneGeometry(0.3, 24),
//    spurMaterial
//  );

 // spur.rotation.x = -Math.PI / 2;
 // spur.position.set(x, 0.025, 0);
 // weg.add(spur);
//}

// Grasstreifen in der Mitte
//const grasMaterial = new THREE.MeshStandardMaterial({
 // color: 0x719e4d,
//  roughness: 1
//});

//const gras = new THREE.Mesh(
// new THREE.PlaneGeometry(0.25, 24),
//  grasMaterial
//);

//gras.rotation.x = -Math.PI / 2;
//gras.position.y = 0.03;
//weg.add(gras);

// Position auf dem Boden
//weg.position.set(-6.3, 0, 8);

//scene.add(weg);

// Echtes 3D-Bauernhaus laden
// ========================================
// BAUERNHAUS LADEN UND VERBESSERN
// ========================================

// Referenz auf das aktuelle Bauernhaus
let spielBauernhaus = null;
const hausLoader = new GLTFLoader();

let hausLadeNummer = 0;

function ladeBauernhausModell(stufe) {

  const daten = ausbauDaten.hof.stufen[stufe];

  if (!daten || !daten.modell) {
    console.error("Hofmodell fehlt fuer Stufe:", stufe);
    return;
  }

  const ladeNummer = ++hausLadeNummer;

  hausLoader.load(
    daten.modell,

    function (gltf) {

      if (ladeNummer !== hausLadeNummer) return;

      const neuesHaus = gltf.scene;

      // Modellgroesse anpassen
      const bounds = new THREE.Box3().setFromObject(neuesHaus);
      const size = bounds.getSize(new THREE.Vector3());

      const laengsteSeite = Math.max(size.x, size.z);

      if (laengsteSeite <= 0) return;

      neuesHaus.scale.setScalar(
        daten.groesse / laengsteSeite
      );

      // Neue Modellgrenzen bestimmen
      const neueBounds =
        new THREE.Box3().setFromObject(neuesHaus);

      const center =
        neueBounds.getCenter(new THREE.Vector3());

      // Position aus der Ausbauverwaltung
      neuesHaus.position.set(
        daten.position.x - center.x,
        -neueBounds.min.y,
        daten.position.z - center.z
      );

      // Neues Modell einsetzen
      scene.add(neuesHaus);

      // Altes Modell entfernen
      if (spielBauernhaus) {
        scene.remove(spielBauernhaus);
      }

      spielBauernhaus = neuesHaus;

      // Fortschrittsanzeige aktualisieren
      window.testBauernhaus = neuesHaus;

      // Kollisionsbereich aktualisieren
      hindernisHinzufuegen(
        "bauernhaus",
        neuesHaus,
        0.3
      );

      console.log(
        "Bauernhaus geladen, Hofstufe:",
        stufe
      );
    },

    undefined,

    function (error) {
      console.error(
        "Bauernhaus konnte nicht geladen werden:",
        error
      );
    }
  );
}

// Bauernhaus beim Spielstart laden


// Echtes 3D-Huehnerstallmodell laden
let spielHuehnerstall = null;

// ========================================
// SICHTBARE EIER IM HUEHNERSTALL
// ========================================
let huehnerEierGruppe = null;

// ========================================
// EIERPOSITIONEN JE HUEHNERSTALLSTUFE
// ========================================
const huehnerEierPositionen = {
  1: { x: -1.2, y: 0.3, z: 0 },
  2: { x: -1.2, y: 0.3, z: 0 },
  3: { x: -1.2, y: 0.3, z: 0 }
};

// ========================================
// HUEHNERSTALL - PRODUKTION FERTIG
// ========================================
function zeigeHuehnerFertigSymbol() {

  if (!spielHuehnerstall) return;

  const anzeige = document.createElement("div");

  anzeige.textContent = "✓";
anzeige.style.background = "#00FF00";
anzeige.style.color = "#FFFFFF";
anzeige.style.borderRadius = "50%";
anzeige.style.width = "48px";
anzeige.style.height = "48px";
anzeige.style.display = "flex";
anzeige.style.alignItems = "center";
anzeige.style.justifyContent = "center";
anzeige.style.fontSize = "34px";
anzeige.style.fontWeight = "bold";

anzeige.style.cssText = `
    position: fixed;
    pointer-events: none;
    z-index: 1000;

    width: 28px;
height: 28px;
display: flex;
align-items: center;
justify-content: center;

    background: #00FF00;
    color: #FFFFFF;
    border-radius: 50%;

    font-size: 21px;
    font-weight: bold;

    transform: translate(-50%, -50%);
    transform-origin: center;
    opacity: 1;
`;

  document.body.appendChild(anzeige);

  const start = performance.now();

  function animieren(zeit) {

    const vergangen = zeit - start;

    // Position ueber dem Stall berechnen
    const bounds = new THREE.Box3().setFromObject(
      spielHuehnerstall
    );

    const position = bounds.getCenter(new THREE.Vector3());
    position.y = bounds.max.y + 0.8;

    position.project(camera);

    const x = (position.x * 0.5 + 0.5) *
      window.innerWidth;

    const y = (-position.y * 0.5 + 0.5) *
      window.innerHeight;

    anzeige.style.left = `${x}px`;
    anzeige.style.top = `${y}px`;

    // Kurzer Groessenimpuls
    const impuls = vergangen < 300
      ? Math.sin((vergangen / 300) * Math.PI)
      : 0;

    anzeige.style.transform =
      `translate(-50%, -50%) scale(${1 + impuls * 0.3})`;

    // Letzte Sekunde sanft ausblenden
    if (vergangen >= 4000) {

      const fortschritt = Math.min(
        (vergangen - 4000) / 1000,
        1
      );

      const weich = fortschritt * fortschritt *
        (3 - 2 * fortschritt);

      anzeige.style.opacity = 1 - weich;
    }

    if (vergangen < 5000) {
      requestAnimationFrame(animieren);
    } else {
      anzeige.remove();
    }
  }

  requestAnimationFrame(animieren);
}

function zeigeHuehnerEier() {

  if (!spielHuehnerstall) return;

  entferneHuehnerEier();

  const stufe = getGebaeudeStufe("huehnerstall");

  const position =
    huehnerEierPositionen[stufe] ??
    huehnerEierPositionen[1];

  const gruppe = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0xfff1d6,
    roughness: 0.65
  });

  const geometrie = new THREE.SphereGeometry(0.22, 16, 12);

  const positionen = [
    [-0.45, 0, 0],
    [-0.2, 0, 0.2],
    [0.1, 0, -0.15],
    [0.4, 0, 0.1],
    [0, 0, 0.4]
  ];

  positionen.forEach(([x, y, z]) => {

    const ei = new THREE.Mesh(geometrie, material);

    ei.position.set(x, y, z);
    ei.scale.set(0.8, 1.15, 0.8);

    gruppe.add(ei);
  });

  // Position relativ zum Stall in Weltkoordinaten
  gruppe.position.set(
    spielHuehnerstall.position.x + position.x,
    position.y,
    spielHuehnerstall.position.z + position.z
  );

  // Direkt zur Szene hinzufuegen
  scene.add(gruppe);

  huehnerEierGruppe = gruppe;
}

function entferneHuehnerEier() {

  if (!huehnerEierGruppe) return;

  huehnerEierGruppe.parent?.remove(huehnerEierGruppe);

  huehnerEierGruppe.traverse(objekt => {
    if (objekt.isMesh) {
      objekt.geometry.dispose();
      objekt.material.dispose();
    }
  });

  huehnerEierGruppe = null;
}

// ========================================
// HUEHNERSTALL - PRODUKTIONSZUSTAND
// ========================================
let huehnerProduktion = {
  status: "bereit",
  start: null,
  ende: null,
  eierMenge: 0
};

function ladeHuehnerstallModell(stufe) {

  // Modelldaten der jeweiligen Stallstufe
  const daten = ausbauDaten.huehnerstall.stufen[stufe];

  if (!daten || !daten.modell) return;

  const stallLoader = new GLTFLoader();

  stallLoader.load(
    daten.modell,
    function (gltf) {
    const stall = gltf.scene;
    // Altes Stallmodell beim Stufenwechsel entfernen
if (spielHuehnerstall) {

  // Vorhandene Stallkollision entfernen
  hindernisEntfernen("huehnerstall");

  // Altes Modell aus der Szene entfernen
  scene.remove(spielHuehnerstall);

  spielHuehnerstall = null;
}


    // Modell auf passende Groesse bringen
    const bounds = new THREE.Box3().setFromObject(stall);
    const size = bounds.getSize(new THREE.Vector3());

    // Modellgroesse anhand der Ausbaustufe
const scale = daten.groesse / Math.max(size.x, size.z);
stall.scale.setScalar(scale);

// Modell anhand der Ausbaustufe drehen
stall.rotation.y = THREE.MathUtils.degToRad(daten.drehung);

    // Stall auf bisherigem Bauplatz platzieren
    // Abmessungen nach Skalierung und Drehung ermitteln
stall.updateMatrixWorld(true);

const scaledBounds = new THREE.Box3().setFromObject(stall);
const center = scaledBounds.getCenter(new THREE.Vector3());

// Modell auf seinem bisherigen Mittelpunkt platzieren
stall.position.set(
  5 - center.x,
  -scaledBounds.min.y,
  -8 - center.z
);

    scene.add(stall);
    // Huehnerstall fuer Klickerkennung merken
spielHuehnerstall = stall;
// ========================================
// HUEHNERPRODUKTION NACH NEUSTART
// ========================================
if (huehnerProduktion.status === "laeuft") {

  if (
    Number.isFinite(huehnerProduktion.start) &&
    Number.isFinite(huehnerProduktion.ende)
  ) {

    // Laufenden Fortschrittsbalken wiederherstellen
    if (Date.now() < huehnerProduktion.ende) {

      registriereGebaeudeFortschritt(
        "huehner-produktion",
        () => spielHuehnerstall,
        huehnerProduktion.start,
        huehnerProduktion.ende
      );

    } else {

      // Bereits abgeschlossene Produktion
      pruefeHuehnerProduktion();
    }
  }

} else if (huehnerProduktion.status === "fertig") {

  // Fertige Eier nach Neustart wieder anzeigen
  zeigeHuehnerEier();
}

hindernisHinzufuegen("huehnerstall", stall, 0.3);
    console.log("Huehnerstall erfolgreich geladen!");
  },

  undefined,

  function (error) {
    console.error("Huehnerstall konnte nicht geladen werden:", error);
  }
);
}

// Echtes 3D-Verkaufsstandmodell laden
let spielVerkaufsstand = null;

const verkaufLoader = new GLTFLoader();

verkaufLoader.load(
  "grafik/gebaeude/farm-stand-light.glb",

  function (gltf) {
    const stand = gltf.scene;

    // Modell auf passende Groesse bringen
    const bounds = new THREE.Box3().setFromObject(stand);
    const size = bounds.getSize(new THREE.Vector3());

    const scale = 3 / Math.max(size.x, size.z);
    stand.scale.setScalar(scale);

    // Auf dem bisherigen Bauplatz platzieren
    const scaledBounds = new THREE.Box3().setFromObject(stand);
    const center = scaledBounds.getCenter(new THREE.Vector3());

  stand.position.set(
  -2.5 - center.x,
  -scaledBounds.min.y,
  19 - center.z
);

    scene.add(stand);

    // Verkaufsstand fuer Klickerkennung merken
spielVerkaufsstand = stand;

// Verkaufsstand automatisch als Hindernis registrieren
hindernisHinzufuegen("verkaufsstand", stand, 0.3);
    console.log("Verkaufsstand erfolgreich geladen!");
  },

  undefined,

  function (error) {
    console.error("Verkaufsstand konnte nicht geladen werden:", error);
  }
);

let spielTraktor = null;
/// ========================================
// TRAKTORMODELLE LADEN UND WECHSELN
// ========================================

const traktorLoader = new GLTFLoader();

let traktorLadeNummer = 0;

function ladeTraktorModell(stufe) {

  const daten = ausbauDaten.traktor.stufen[stufe];

  if (!daten || !daten.modell) {
    console.error("Traktormodell fehlt fuer Stufe:", stufe);
    return;
  }

  const ladeNummer = ++traktorLadeNummer;

  traktorLoader.load(
    daten.modell,

    function (gltf) {

      // Veraltete Ladevorgaenge ignorieren
      if (ladeNummer !== traktorLadeNummer) return;

      const neuerTraktor = gltf.scene;

      // Modellgroesse anpassen
      const bounds = new THREE.Box3().setFromObject(neuerTraktor);
      const size = bounds.getSize(new THREE.Vector3());

      const laengsteSeite = Math.max(
        size.x,
        size.y,
        size.z
      );

      if (laengsteSeite <= 0) {
        console.error("Ungueltige Traktorgroesse");
        return;
      }

      // Groesse der jeweiligen Ausbaustufe
      const zielGroesse = daten.groesse;

      neuerTraktor.scale.setScalar(
        zielGroesse / laengsteSeite
      );

      // Mittelpunkt und Bodenhoehe bestimmen
      const neueBounds =
        new THREE.Box3().setFromObject(neuerTraktor);

      const neuerMittelpunkt =
        neueBounds.getCenter(new THREE.Vector3());

      let zielX = -7;
      let zielZ = 3;
      let zielRotation = 0;

      // Position und Fahrtrichtung uebernehmen
      if (spielTraktor) {

        const alteBounds =
          new THREE.Box3().setFromObject(spielTraktor);

        const alterMittelpunkt =
          alteBounds.getCenter(new THREE.Vector3());

        zielX = alterMittelpunkt.x;
        zielZ = alterMittelpunkt.z;
        zielRotation = spielTraktor.rotation.y;
      }

      neuerTraktor.position.set(
        zielX - neuerMittelpunkt.x,
        -neueBounds.min.y,
        zielZ - neuerMittelpunkt.z
      );

      neuerTraktor.rotation.y = zielRotation;

      // Neues Modell zuerst hinzufuegen
      scene.add(neuerTraktor);

      // Altes Modell entfernen
      if (spielTraktor) {
        scene.remove(spielTraktor);
      }

      spielTraktor = neuerTraktor;

      console.log(
        "Traktormodell geladen, Stufe:",
        stufe
      );
    },

    undefined,

    function (error) {
      console.error(
        "Traktormodell konnte nicht geladen werden:",
        error
      );
    }
  );
}

// Beim Spielstart Stufe 1 laden
// Gespeicherte Traktorstufe verwenden

// Sichtbare Ackerfurchen
function createFurrows(x, z) {
  const furrows = new THREE.Group();

  for (let i = 0; i < 8; i++) {
    const furrow = new THREE.Mesh(
      new THREE.BoxGeometry(3.85, 0.08, 0.22),
      new THREE.MeshStandardMaterial({
        color: 0x98613a,
        roughness: 1
      })
    );

    furrow.position.set(0, 0.15, -1.65 + i * 0.47);
    furrows.add(furrow);
  }

  furrows.position.set(x, 0, z);
  scene.add(furrows);

  return furrows;
}
// Baeume laden und platzieren
function ladeBaeume(datei, positionen, hoehe) {
  const loader = new GLTFLoader();

  loader.load(
    datei,
    function (gltf) {
      const vorlage = gltf.scene;

      const bounds = new THREE.Box3().setFromObject(vorlage);
      const size = bounds.getSize(new THREE.Vector3());

      const scale = hoehe / size.y;
      vorlage.scale.setScalar(scale);

      const scaledBounds = new THREE.Box3().setFromObject(vorlage);
      const center = scaledBounds.getCenter(new THREE.Vector3());

      positionen.forEach(([x, z], index) => {
        const baum = vorlage.clone(true);

        baum.position.set(
          x - center.x,
          -scaledBounds.min.y,
          z - center.z
        );

        baum.rotation.y = index * 1.2;

        scene.add(baum);
        // Baumstamm als Hindernis registrieren
hindernisHinzufuegen(
  "baum-" + datei + "-" + index,
  baum,
  0.2
);
      });

      console.log("Baeume erfolgreich geladen:", datei);
    },
    undefined,
    function (error) {
      console.error("Baum konnte nicht geladen werden:", error);
    }
  );
}

// Drei Apfelbaeume
ladeBaeume(
  "grafik/baeume/low-poly-apple-tree.glb",
  [
    [-12, -9],
    [-11, -4],
    [9, 9]
  ],
  3.5
);

// Vier Eichen
ladeBaeume(
  "grafik/baeume/low-poly-oak-tree.glb",
  [
    [-15, 10],
    [14, -12],
    [16, -5],
    [13, 13]
  ],
  5
);

// Felder und Pflanzen
const fields = [];

// ========================================
// PFLANZENMODELLE
// ========================================

const pflanzenMaterialien = {
  halm: new THREE.MeshStandardMaterial({ color: 0x6c9e35 }),
  weizen: new THREE.MeshStandardMaterial({ color: 0xe8bb45 }),
  blatt: new THREE.MeshStandardMaterial({ color: 0x367c32 }),
  maisblatt: new THREE.MeshStandardMaterial({ color: 0x438d35 }),
  maiskolben: new THREE.MeshStandardMaterial({ color: 0xf2c94c })
};

function erstellePflanze(frucht) {

  const crop = new THREE.Group();

  if (frucht === "wheat") {

    // Weizenhalm
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.045, 0.8, 5),
      pflanzenMaterialien.halm
    );

    stem.position.y = 0.4;
    crop.add(stem);

    // Goldene Weizenaehre
    for (let k = 0; k < 6; k++) {

      const grain = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 6, 5),
        pflanzenMaterialien.weizen
      );

      grain.scale.set(1, 1.5, 0.8);

      grain.position.set(
        k % 2 === 0 ? -0.055 : 0.055,
        0.73 + k * 0.075,
        0
      );

      crop.add(grain);
    }

    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.025, 0.2, 4),
      pflanzenMaterialien.weizen
    );

    tip.position.y = 1.25;
    crop.add(tip);

  } else if (frucht === "potato") {

    // Kartoffelpflanze mit buschigem Blattwerk
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.07, 0.45, 6),
      pflanzenMaterialien.halm
    );

    stem.position.y = 0.23;
    crop.add(stem);

    for (let k = 0; k < 6; k++) {

      const angle = k * Math.PI / 3;

      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 8, 6),
        pflanzenMaterialien.blatt
      );

      leaf.scale.set(1, 0.35, 0.65);

      leaf.position.set(
        Math.cos(angle) * 0.2,
        0.35 + (k % 2) * 0.12,
        Math.sin(angle) * 0.2
      );

      leaf.rotation.y = angle;

      crop.add(leaf);
    }

  } else if (frucht === "corn") {

    // Hoher Maisstängel
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 1.7, 6),
      pflanzenMaterialien.halm
    );

    stem.position.y = 0.85;
    crop.add(stem);

    // Lange Maisblaetter
    for (let k = 0; k < 4; k++) {

      const angle = k * Math.PI / 2;

      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 1.0, 4),
        pflanzenMaterialien.maisblatt
      );

      leaf.position.y = 0.65 + k * 0.2;
      leaf.rotation.z = 0.8;
      leaf.rotation.y = angle;

      crop.add(leaf);
    }

    // Gelber Maiskolben
    const cob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.09, 0.5, 8),
      pflanzenMaterialien.maiskolben
    );

    cob.position.set(0.15, 1.15, 0);
    crop.add(cob);
  }

  return crop;
}


// ========================================
// FELDER ERSTELLEN
// ========================================
let gespeicherteFelder = [];

function createField(x, z) {

  const soil = box(
    x, 0.05, z,
    4, 0.12, 4,
    0x70452b
  );

  createFurrows(x, z);

const id = fields.length + 1;

const gespeichert = gespeicherteFelder.find(
 f => f.id === id
);

const field = {
 id,
 soil,
 crops: [],
 state: gespeichert?.state ?? 0,
 cropType: gespeichert?.cropType ?? null,
growthStart: gespeichert?.growthStart ?? null,
growthEnd: gespeichert?.growthEnd ?? null,
harvestCompleted: gespeichert?.harvestCompleted ?? false,

// Automatische Ernte wiederherstellen
autoHarvestStart: gespeichert?.autoHarvestStart ?? null,
autoHarvestEnd: gespeichert?.autoHarvestEnd ?? null
};

  soil.userData.field = field;
  fields.push(field);
}

// ========================================
// ERNTEREIFE ANZEIGEN
// ========================================
function aktualisiereErnteAnzeige(field) {

 if (!field.ernteAnzeige) {

   const canvas = document.createElement("canvas");
   canvas.width = 128;
   canvas.height = 128;

   const ctx = canvas.getContext("2d");

   // Gruener Kreis
   ctx.fillStyle = "#00FF00";
   ctx.beginPath();
   ctx.arc(64, 64, 48, 0, Math.PI * 2);
   ctx.fill();

   // Weisses Haekchen
   ctx.strokeStyle = "#ffffff";
   ctx.lineWidth = 12;
   ctx.lineCap = "round";
   ctx.lineJoin = "round";

   ctx.beginPath();
   ctx.moveTo(38, 65);
   ctx.lineTo(56, 82);
   ctx.lineTo(91, 45);
   ctx.stroke();

   const texture = new THREE.CanvasTexture(canvas);

   const material = new THREE.SpriteMaterial({
     map: texture,
     transparent: true,
     depthTest: false
   });

   const sprite = new THREE.Sprite(material);

   sprite.position.set(
     field.soil.position.x,
     2.8,
     field.soil.position.z
   );

   sprite.scale.set(0.65, 0.65, 1);

   scene.add(sprite);

   field.ernteAnzeige = sprite;
 }

// Nur bei Erntereife anzeigen
field.ernteAnzeige.visible = field.state === 2;

// Nach insgesamt 5 Sekunden sanft ausblenden
if (field.ernteAnzeige.visible) {

  clearTimeout(field.ernteAnzeigeTimer);

  field.ernteAnzeige.material.opacity = 1;
  // ========================================
// KURZES AUFLEUCHTEN BEIM ERSCHEINEN
// ========================================
const anzeige = field.ernteAnzeige;
const startLeuchten = performance.now();

function aufleuchten(zeit) {

  if (!anzeige.visible) return;

  const fortschritt = Math.min(
    (zeit - startLeuchten) / 300,
    1
  );

  // Kurzer Groessenimpuls
  const impuls = Math.sin(fortschritt * Math.PI);

  const groesse = 0.65 + impuls * 0.3;

  anzeige.scale.set(groesse, groesse, 1);

  if (fortschritt < 1) {
    requestAnimationFrame(aufleuchten);
  } else {
    anzeige.scale.set(0.65, 0.65, 1);
  }
}

requestAnimationFrame(aufleuchten);

  field.ernteAnzeigeTimer = setTimeout(() => {

    const start = performance.now();
    const dauer = 1000;

    function ausblenden(zeit) {

      const fortschritt = Math.min(
        (zeit - start) / dauer,
        1
      );

      // Sanfter Uebergang
      const weich = fortschritt * fortschritt *
        (3 - 2 * fortschritt);

      field.ernteAnzeige.material.opacity = 1 - weich;

      if (fortschritt < 1) {
        requestAnimationFrame(ausblenden);
      } else {
        field.ernteAnzeige.visible = false;
      }
    }

    requestAnimationFrame(ausblenden);

  }, 4000);
}
}

// ========================================
// ERNTEERFOLG ANZEIGEN
// ========================================
// ========================================
// ERNTEERFOLG ANZEIGEN - HTML
// ========================================
// ========================================
// EINHEITLICHE PRODUKTANZEIGE
// ========================================
function zeigeProduktAnzeige(produkt, menge, position) {

const daten = produkt === "coins"
  ? { symbol: "🪙" }
  : fruchtDaten[produkt];

if (!daten || !position) return;

  const anzeige = document.createElement("div");

  anzeige.style.cssText = `
    position: fixed;
    pointer-events: none;
    z-index: 1000;
    background: rgba(255, 255, 255, 0.65);
    color: #000000;
    padding: 10px 18px;
    border-radius: 14px;
    font: bold 24px Arial, sans-serif;
    white-space: nowrap;
    transform: translate(-50%, -50%);
    transform-origin: center;
    opacity: 1;
  `;

  const zahl = document.createElement("span");
  zahl.textContent = `${menge > 0 ? "+" : ""}${menge} `;

  const symbol = document.createElement("span");
  symbol.textContent = daten.symbol;
  symbol.style.fontFamily =
    '"Segoe UI Emoji", "Apple Color Emoji", sans-serif';

  anzeige.append(zahl, symbol);
  document.body.appendChild(anzeige);

  const start = performance.now();

  function animieren(zeit) {
    const vergangen = zeit - start;

    // Position in Bildschirmkoordinaten umrechnen
    const bildPosition = position.clone().project(camera);

    const x = (bildPosition.x * 0.5 + 0.5) *
      window.innerWidth;

    const y = (-bildPosition.y * 0.5 + 0.5) *
      window.innerHeight;

    anzeige.style.left = `${x}px`;
    anzeige.style.top = `${y}px`;

    // Kurzer Groessenimpuls
    const impuls = vergangen < 300
      ? Math.sin((vergangen / 300) * Math.PI)
      : 0;

    anzeige.style.transform =
      `translate(-50%, -50%) scale(${1 + impuls * 0.25})`;

    // Letzte Sekunde sanft ausblenden
    if (vergangen >= 4000) {
      const fortschritt = Math.min(
        (vergangen - 4000) / 1000,
        1
      );

      const weich = fortschritt * fortschritt *
        (3 - 2 * fortschritt);

      anzeige.style.opacity = 1 - weich;
    }

    if (vergangen < 5000) {
      requestAnimationFrame(animieren);
    } else {
      anzeige.remove();
    }
  }

  requestAnimationFrame(animieren);
}

// ========================================
// ACKERERNTE - BESTEHENDE ANZEIGE
// ========================================
function zeigeErnteErfolg(field) {

  const daten = fruchtDaten[field.cropType];
  if (!daten) return;

  const position = new THREE.Vector3(
    field.soil.position.x,
    2.8,
    field.soil.position.z
  );

  zeigeProduktAnzeige(
    field.cropType,
    daten.reward,
    position
  );
}

// Pflanzen fuer ein Feld vorbereiten
function setzeFeldpflanzen(field, frucht) {

  // Bisherige Pflanzen entfernen
  field.crops.forEach(crop => {
    scene.remove(crop);
  });

  field.crops = [];

  const x = field.soil.position.x;
  const z = field.soil.position.z;

  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {

      const crop = erstellePflanze(frucht);

      crop.position.set(
        x - 1.7 + i * 0.425,
        0.12,
        z - 1.7 + j * 0.425
      );

      crop.userData.heightVariation =
        0.9 + Math.random() * 0.2;

      crop.visible = false;
      crop.scale.setScalar(0.1);

      scene.add(crop);
      field.crops.push(crop);
    }
  }
}

// ========================================
// ACKERFELDER NACH AUSBAUSTUFE ERSTELLEN
// ========================================

function aktualisiereAckerfelder() {

  const stufe = getGebaeudeStufe("acker");
  const anzahlFelder = ausbauDaten.acker.stufen[stufe].felder;

  // Nur noch nicht vorhandene Felder erstellen
  for (const position of ackerPositionen.slice(0, anzahlFelder)) {

    const bereitsVorhanden = fields.some(
      field => field.id === position.id
    );

    if (bereitsVorhanden) continue;

    createField(position.x, position.z);
  }
}


// ========================================
// ACKERFELDER NACH AUSBAUSTUFE ERSTELLEN
// ========================================

// Spielwerte
let coins = 250;
let wheat = 0;
let potatoes = 0;
let corn = 0;

const message = document.getElementById("message");
// Infofenster nach 5 Sekunden ausblenden
let messageTimer = null;

const messageObserver = new MutationObserver(() => {

  // Bei jeder neuen Meldung wieder anzeigen
  message.style.display = "block";

  // Vorherigen Timer stoppen
  clearTimeout(messageTimer);

  // Nach 5 Sekunden ausblenden
  messageTimer = setTimeout(() => {
    message.style.display = "none";
  }, 5000);

});

// Textaenderungen ueberwachen
messageObserver.observe(message, {
  childList: true,
  characterData: true,
  subtree: true
});

// Auch die Startmeldung ausblenden
messageTimer = setTimeout(() => {
  message.style.display = "none";
}, 5000);

function updateHUD() {
  document.getElementById("coins").textContent = coins;

  document.getElementById("wheat").textContent =
    bestand("wheat");

  document.getElementById("potatoes").textContent =
    bestand("potato");

  document.getElementById("corn").textContent =
    bestand("corn");
    // Weitere Hofprodukte
document.getElementById("eggs").textContent =
  bestand("egg");

document.getElementById("milk").textContent =
  bestand("milk");

document.getElementById("fruit").textContent =
  bestand("fruit");
}

// ========================================
// SPIELSTAND SPEICHERN
// ========================================

// ========================================
// FERTIGE BAUSTELLEN ABSCHLIESSEN
// ========================================

function pruefeFertigeBaustellen() {

  for (const id of fertigeBaustellen()) {
// Traktorausbau abschliessen
if (id === "traktor") {

  const naechsteStufe = getTraktorStufe() + 1;

  if (setTraktorStufe(naechsteStufe)) {

// Neues Modell nur im laufenden Spiel direkt laden
// Beim Spielstart uebernimmt das der normale Traktorstart
if (spielTraktor) {
  ladeTraktorModell(naechsteStufe);
}

    console.log(
      "Traktor auf Stufe",
      naechsteStufe,
      "verbessert"
    );
  }
}
    // Hofausbau abschliessen
if (id === "hof") {
  // Hofbauzone nach Fertigstellung wieder freigeben
sperrflaecheEntfernen("hof-baustelle");

  const naechsteStufe = getHofstufe() + 1;

  // Baustellengrafik nach Fertigstellung entfernen
entferneBaustelleGrafik("hof", scene);
// Baustellenkollision ebenfalls entfernen
hindernisEntfernen("baustelle-hof");

  if (setHofstufe(naechsteStufe)) {

    // Neues Hofmodell nur im laufenden Spiel laden
    if (spielBauernhaus) {
      ladeBauernhausModell(naechsteStufe);
    }

    console.log(
      "Hofausbau abgeschlossen. Stufe:",
      naechsteStufe
    );
  }
}

// ========================================
// ACKERAUSBAU ABSCHLIESSEN
// ========================================

if (id === "acker") {

  // Ackerbaustelle nach Fertigstellung entfernen
entferneBaustelleGrafik("acker", scene);

  // Baustellensperren der neuen Felder entfernen
for (const feld of ackerPositionen) {
  sperrflaecheEntfernen(
    `acker-baustelle-${feld.id}`
  );
}

  const aktuelleStufe = getGebaeudeStufe("acker");
  const naechsteStufe = aktuelleStufe + 1;

  // Maximale Ackerstufe beachten
  if (naechsteStufe <= ausbauDaten.acker.maxStufe) {

    // Neue Ackerstufe aktivieren
    if (setGebaeudeStufe("acker", naechsteStufe)) {

      // Neue Felder erstellen
      aktualisiereAckerfelder();

      console.log(
        "Ackerausbau abgeschlossen. Stufe:",
        naechsteStufe
      );
    }
  }
}

// ========================================
// HUEHNERSTALLBAU ABSCHLIESSEN
// ========================================
if (id === "huehnerstall") {

  // Baustellengrafik entfernen
  entferneBaustelleGrafik("huehnerstall", scene);

  // Baustellenkollision entfernen
  hindernisEntfernen("baustelle-huehnerstall");

  // Bauzone wieder freigeben
  sperrflaecheEntfernen("huehnerstall-baustelle");

  const aktuelleStufe =
    getGebaeudeStufe("huehnerstall");

  const naechsteStufe = aktuelleStufe + 1;

  if (
    naechsteStufe <=
    ausbauDaten.huehnerstall.maxStufe
  ) {

    if (
      setGebaeudeStufe(
        "huehnerstall",
        naechsteStufe
      )
    ) {

      // Stallmodell nach jedem Ausbau aktualisieren
ladeHuehnerstallModell(naechsteStufe);

      console.log(
        "Hühnerstall fertig. Stufe:",
        naechsteStufe
      );
    }
  }
}

    // Abgeschlossene Baustelle entfernen
    beendeBaustelle(id);

    // Neuen Zustand sofort speichern
    speichereSpiel();
  }
}

// Fertige Baustellen jede Sekunde pruefen
setInterval(pruefeFertigeBaustellen, 1000);

function speichereSpiel() {

const daten = {
  // Zustaende aller Ackerfelder
felder: fields.map(field => ({
  id: field.id,
  state: field.state,
  cropType: field.cropType,
  growthStart: field.growthStart ?? null,
  growthEnd: field.growthEnd ?? null,
  harvestCompleted: field.harvestCompleted,
autoHarvestStart: field.autoHarvestStart ?? null,
autoHarvestEnd: field.autoHarvestEnd ?? null

  
})),
  coins: coins,
  lager: alleBestaende(),
  erfolge: alleErfolge(),
  hofstufe: getHofstufe(),
  traktorStufe: getTraktorStufe(),
  gebaeudeStufen: alleGebaeudeStufen(),
baustellen: alleBaustellen(),

// Huehnerproduktion speichern
huehnerProduktion: { ...huehnerProduktion }
};
  spielstandSpeichern(daten);
}
// ========================================
// SPIELSTAND BEI WICHTIGEN AKTIONEN SICHERN
// ========================================

// ========================================
// AUSBAUFORTSCHRITT UND SPEICHERUNG
// ========================================

// ========================================
// AUSBAUFORTSCHRITT UND SPEICHERUNG
// ========================================

window.addEventListener("landlife:speichern", () => {

  // =====================================
  // TRAKTORAUSBAU
  // =====================================

  const traktorBaustelle = getBaustelle("traktor");

  if (traktorBaustelle) {

    registriereGebaeudeFortschritt(
      "traktor",
      () => spielTraktor,
      traktorBaustelle.start,
      traktorBaustelle.ende
    );
  }

  // =====================================
  // HOFAUSBAU
  // =====================================

  const hofBaustelle = getBaustelle("hof");

  if (hofBaustelle) {

    // Gesamte Hofbauzone waehrend des Ausbaus sperren
sperrflaecheHinzufuegen(
  "hof-baustelle",
  bauzonen.hof.position,
  bauzonen.hof.groesse,
  0.3
);

    // Baustellengrafik anzeigen
    const baustellenObjekt = zeigeBaustelle(
      "hof",
      scene,
      ausbauDaten.hof.stufen[getHofstufe()].position
    );

    // Baustelle als Hindernis registrieren
    if (baustellenObjekt) {

      hindernisHinzufuegen(
        "baustelle-hof",
        baustellenObjekt,
        0.5
      );
    }

    // Fortschrittsbalken ueber dem Bauernhaus
    registriereGebaeudeFortschritt(
      "hof",
      () => spielBauernhaus,
      hofBaustelle.start,
      hofBaustelle.ende
    );
  }

  // =====================================
// ACKERAUSBAU
// =====================================

const ackerBaustelle = getBaustelle("acker");

if (ackerBaustelle) {
  // Nur die zwei neuen Felder waehrend des Ausbaus sperren
const aktuelleAckerstufe = getGebaeudeStufe("acker");

const neueFelder = ackerPositionen.slice(
  aktuelleAckerstufe * 2,
  aktuelleAckerstufe * 2 + 2
);

for (const feld of neueFelder) {
  sperrflaecheHinzufuegen(
    `acker-baustelle-${feld.id}`,
    { x: feld.x, z: feld.z },
    { breite: 4, tiefe: 4 },
    0.3
  );
}

  // Ackerzone als Fortschrittsziel verwenden
  // Baustellengrafik fuer den Acker anzeigen
const ackerBaustellenObjekt = zeigeBaustelle(
  "acker",
  scene,
  bauzonen.acker.position
);

  registriereGebaeudeFortschritt(
    "acker",
    () => bauzonenVorschau.children.find(
      objekt =>
        objekt.position.x === bauzonen.acker.position.x &&
        objekt.position.z === bauzonen.acker.position.z
    ),
    ackerBaustelle.start,
    ackerBaustelle.ende
  );
}

// =====================================
// HUEHNERSTALLBAUSTELLE
// =====================================
const huehnerBaustelle = getBaustelle("huehnerstall");

if (huehnerBaustelle) {

  // Bauzone waehrend des Baus sperren
  sperrflaecheHinzufuegen(
    "huehnerstall-baustelle",
    bauzonen.huehnerstall.position,
    bauzonen.huehnerstall.groesse,
    0.3
  );

  // Baustellengrafik anzeigen
  const baustellenObjekt = zeigeBaustelle(
    "huehnerstall",
    scene,
    bauzonen.huehnerstall.position
  );

  // Baustelle als Hindernis registrieren
  if (baustellenObjekt) {
    hindernisHinzufuegen(
      "baustelle-huehnerstall",
      baustellenObjekt,
      0.5
    );
  }

  // Fortschrittsbalken ueber der Baustelle
  registriereGebaeudeFortschritt(
    "huehnerstall",
    () => baustellenObjekt,
    huehnerBaustelle.start,
    huehnerBaustelle.ende
  );
}

  // =====================================
  // SPIELSTAND SOFORT SPEICHERN
  // =====================================

  speichereSpiel();
});

// ========================================
// SPIELSTAND AUTOMATISCH LADEN
// ========================================

// Gespeicherte Feldzustaende


function ladeSpiel() {

  const daten = spielstandLaden();

  if (!daten) {
    console.log("Neues Spiel gestartet");
    updateHUD();
    return;
  }

  // Muenzen wiederherstellen
  if (
    typeof daten.coins === "number" &&
    Number.isFinite(daten.coins) &&
    daten.coins >= 0
  ) {
    coins = daten.coins;
  }

  // Lagerbestaende wiederherstellen
  if (daten.lager && typeof daten.lager === "object") {

    // Aktuelle Bestaende zuerst leeren
    for (const produkt of Object.keys(alleBestaende())) {
      const menge = bestand(produkt);

      if (menge > 0) {
        entnehmen(produkt, menge);
      }
    }

    // Gespeicherte Produkte einlagern
    for (const [produkt, menge] of Object.entries(daten.lager)) {

      if (
        typeof menge === "number" &&
        Number.isFinite(menge) &&
        menge > 0
      ) {
        einlagern(produkt, menge);
      }
    }
  }
// Gespeicherte Erfolge wiederherstellen
if (daten.erfolge) {
  erfolgeLaden(daten.erfolge);
}

// Gespeicherte Traktorstufe wiederherstellen
if (Number.isInteger(daten.traktorStufe)) {
  setTraktorStufe(daten.traktorStufe);
}

// Hofstufe wiederherstellen
if (Number.isInteger(daten.hofstufe)) {
  setHofstufe(daten.hofstufe);
}

// Gebaeudestufen wiederherstellen
if (daten.gebaeudeStufen) {
  gebaeudeStufenLaden(daten.gebaeudeStufen);
}

// Laufende Baustellen wiederherstellen
if (daten.baustellen) {
  baustellenLaden(daten.baustellen);
}
// ========================================
// HUEHNERPRODUKTION WIEDERHERSTELLEN
// ========================================
if (daten.huehnerProduktion) {

  const gespeichert = daten.huehnerProduktion;

  if (
    ["bereit", "laeuft", "fertig"].includes(gespeichert.status) &&
    (gespeichert.start === null ||
      Number.isFinite(gespeichert.start)) &&
    (gespeichert.ende === null ||
      Number.isFinite(gespeichert.ende)) &&
    Number.isInteger(gespeichert.eierMenge) &&
    gespeichert.eierMenge >= 0
  ) {
    huehnerProduktion = {
      status: gespeichert.status,
      start: gespeichert.start,
      ende: gespeichert.ende,
      eierMenge: gespeichert.eierMenge
    };
  }
}

// Feldzustaende fuer die Wiederherstellung merken
gespeicherteFelder = Array.isArray(daten.felder)
  ? daten.felder
  : [];

updateHUD();
console.log("Spielstand erfolgreich geladen!");
}

// Beim Spielstart gespeicherte Daten laden
// Spielstand wiederherstellen

ladeSpiel();
// Hühnerstall nur laden, wenn bereits gebaut
const gespeicherteHuehnerstallStufe =
  getGebaeudeStufe("huehnerstall");

if (gespeicherteHuehnerstallStufe > 0) {
  ladeHuehnerstallModell(gespeicherteHuehnerstallStufe);
}

// Freigeschaltete Ackerfelder wiederherstellen
aktualisiereAckerfelder();
// ========================================
// GESPEICHERTE PFLANZEN WIEDERHERSTELLEN
// ========================================
fields.forEach(field => {

 if (!field.cropType || field.state === 0) return;

 // Pflanzen erneut erstellen
 setzeFeldpflanzen(field, field.cropType);

 if (field.state === 1) {

   // Wachstum an gespeicherter Stelle fortsetzen
   starteFeldwachstum(field);

 } else if (field.state === 2 || field.state === 3) {

   // Erntereife Pflanzen vollständig anzeigen
   field.crops.forEach(crop => {
     crop.visible = true;
     crop.scale.setScalar(
       crop.userData.heightVariation || 1
     );
   });

 }

});
// ========================================
// AUTOMATISCHE ERNTEN WIEDERHERSTELLEN
// ========================================
fields.forEach(field => {

  if (field.state !== 3) return;

  if (
    !Number.isFinite(field.autoHarvestStart) ||
    !Number.isFinite(field.autoHarvestEnd)
  ) return;

  // Laufenden Fortschrittsbalken wiederherstellen
  if (Date.now() < field.autoHarvestEnd) {

    registriereGebaeudeFortschritt(
      `auto-ernte-${field.id}`,
      () => field.soil,
      field.autoHarvestStart,
      field.autoHarvestEnd
    );
  }

});

// Bereits abgelaufene Ernten abschliessen
pruefeAutomatischeErnten();

// Bereits fertige Bauarbeiten abschliessen
pruefeFertigeBaustellen();
// Laufenden Traktorausbau nach Neustart wieder anzeigen
const gespeicherteTraktorBaustelle = getBaustelle("traktor");

if (gespeicherteTraktorBaustelle) {

  registriereGebaeudeFortschritt(
    "traktor",
    () => spielTraktor,
    gespeicherteTraktorBaustelle.start,
    gespeicherteTraktorBaustelle.ende
  );
}

// Laufende Hofbaustelle nach Neustart wieder anzeigen
const gespeicherteHofBaustelle = getBaustelle("hof");

if (gespeicherteHofBaustelle) {

  // Hofbauzone nach Neustart erneut sperren
sperrflaecheHinzufuegen(
  "hof-baustelle",
  bauzonen.hof.position,
  bauzonen.hof.groesse,
  0.3
);

const baustellenObjekt = zeigeBaustelle(
  "hof",
  scene,
  ausbauDaten.hof.stufen[getHofstufe()].position
);

// Baustelle nach Neustart als Hindernis registrieren
if (baustellenObjekt) {
  hindernisHinzufuegen(
    "baustelle-hof",
    baustellenObjekt,
    0.5
  );
}

  // Fortschrittsbalken ueber dem Bauernhaus wiederherstellen
  registriereGebaeudeFortschritt(
    "hof",
    () => spielBauernhaus,
    gespeicherteHofBaustelle.start,
    gespeicherteHofBaustelle.ende
  );
}

// ========================================
// ACKERBAUSTELLE NACH NEUSTART
// ========================================

const gespeicherteAckerBaustelle = getBaustelle("acker");

if (gespeicherteAckerBaustelle) {

  const ackerStufe = getGebaeudeStufe("acker");

  // Nur die zwei neuen Feldpositionen sperren
  const neueFelder = ackerPositionen.slice(
    ackerStufe * 2,
    ackerStufe * 2 + 2
  );

  for (const feld of neueFelder) {
    sperrflaecheHinzufuegen(
      `acker-baustelle-${feld.id}`,
      { x: feld.x, z: feld.z },
      { breite: 4, tiefe: 4 },
      0.3
    );
  }

  // Baustellengrafik wiederherstellen
  zeigeBaustelle(
    "acker",
    scene,
    bauzonen.acker.position
  );

  // Kleinen Fortschrittsbalken wiederherstellen
  registriereGebaeudeFortschritt(
    "acker",
    () => bauzonenVorschau.children.find(
      objekt =>
        objekt.position.x === bauzonen.acker.position.x &&
        objekt.position.z === bauzonen.acker.position.z
    ),
    gespeicherteAckerBaustelle.start,
    gespeicherteAckerBaustelle.ende
  );
}

// ========================================
// HUEHNERSTALLBAUSTELLE NACH NEUSTART
// ========================================
const gespeicherteHuehnerBaustelle =
  getBaustelle("huehnerstall");

if (gespeicherteHuehnerBaustelle) {

  // Bauzone sperren
  sperrflaecheHinzufuegen(
    "huehnerstall-baustelle",
    bauzonen.huehnerstall.position,
    bauzonen.huehnerstall.groesse,
    0.3
  );

  // Baustellengrafik wiederherstellen
  const baustellenObjekt = zeigeBaustelle(
    "huehnerstall",
    scene,
    bauzonen.huehnerstall.position
  );

  // Baustelle als Hindernis registrieren
  if (baustellenObjekt) {
    hindernisHinzufuegen(
      "baustelle-huehnerstall",
      baustellenObjekt,
      0.5
    );
  }

  // Fortschrittsbalken wiederherstellen
  registriereGebaeudeFortschritt(
    "huehnerstall",
    () => baustellenObjekt,
    gespeicherteHuehnerBaustelle.start,
    gespeicherteHuehnerBaustelle.ende
  );
}

// Bauernhaus passend zur Hofstufe laden
ladeBauernhausModell(getHofstufe());

// Traktor passend zur Traktorstufe laden
ladeTraktorModell(getTraktorStufe());

// ========================================
// HUEHNERPRODUKTION PRUEFEN
// ========================================
function pruefeHuehnerProduktion() {

  if (huehnerProduktion.status !== "laeuft") return;

  if (!Number.isFinite(huehnerProduktion.ende)) return;

  if (Date.now() < huehnerProduktion.ende) return;

  // Produktion abschliessen
huehnerProduktion.status = "fertig";

// Fertige Eier im Huehnerstall sichtbar machen
zeigeHuehnerEier();
// Fertig-Symbol fuer 5 Sekunden anzeigen
zeigeHuehnerFertigSymbol();
// Fertigen Produktionszustand speichern
speichereSpiel();

  message.textContent =
    "🥚 Die Eier sind fertig!";
}

// ========================================
// AUTOMATISCHE ERNTEN PRUEFEN
// ========================================
setInterval(() => {
  pruefeAutomatischeErnten();
}, 500);

// ========================================
// HUEHNERPRODUKTION AUTOMATISCH PRUEFEN
// ========================================
setInterval(() => {
  pruefeHuehnerProduktion();
}, 500);

// ========================================
// FELDER ANTIPPEN UND FRUCHT AUSWAEHLEN
// ========================================

let ausgewaehltesFeld = null;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();


// Leeres Feld antippen
renderer.domElement.addEventListener("pointerup", (event) => {

// Keine normale Feldauswahl waehrend der Eierernte
if (moved || ernteModus || eierSammelModus) return;

  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x =
    ((event.clientX - rect.left) / rect.width) * 2 - 1;

  pointer.y =
    -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  // ========================================
// BAUERNHAUS ANKLICKEN
// ========================================
if (spielBauernhaus) {

  const hausTreffer = raycaster.intersectObject(
    spielBauernhaus,
    true
  );

  if (hausTreffer.length > 0) {

    // Vorhandenes Kaufmenue oeffnen
    window.build();

    return;
  }
}

// ========================================
// VERKAUFSSTAND ANKLICKEN
// ========================================
if (spielVerkaufsstand) {
  const standTreffer = raycaster.intersectObject(
    spielVerkaufsstand,
    true
  );

if (standTreffer.length > 0) {

  // Aktuelle Produkte und Lagerbestaende anzeigen
  aktualisiereVerkaufsmenue();

  // Verkaufsfenster oeffnen
  document.getElementById("sellDialog").style.display = "flex";

  return;
}

}

// ========================================
// HUEHNERSTALL ANKLICKEN
// ========================================
if (spielHuehnerstall) {

  const stallTreffer = raycaster.intersectObject(
    spielHuehnerstall,
    true
  );

if (stallTreffer.length > 0) {

  // Falls die Produktionszeit abgelaufen ist,
  // zuerst den aktuellen Zustand aktualisieren
  pruefeHuehnerProduktion();

  if (huehnerProduktion.status === "bereit") {

    // Huehner fuettern
    document.getElementById("chickenDialog").style.display = "flex";

  } else if (huehnerProduktion.status === "laeuft") {

    // Produktion laeuft noch
    message.textContent =
      "🐔 Die Hühner produzieren gerade Eier!";

  } else if (huehnerProduktion.status === "fertig") {

    // Fertige Eier einsammeln
    document.getElementById("eggDialog").style.display = "flex";

  }

  return;
}
}

  const hits = raycaster.intersectObjects(
    fields.map(field => field.soil)
  );

  if (!hits.length) return;

  const field = hits[0].object.userData.field;
// Feld waehrend automatischer Ernte nicht anklickbar
if (field.state === 3) {
  return;
}
  if (field.state === 0) {

    ausgewaehltesFeld = field;

    document.getElementById("cropDialog").style.display = "flex";

  } else if (field.state === 1) {

    message.textContent = "Die Pflanzen wachsen noch.";

} else {

  // Erntereifes Feld fuer die Ernteauswahl merken
  ausgewaehltesFeld = field;

  // Auswahlfenster anzeigen
  document.getElementById("harvestChoice").style.display = "flex";

}
});


// ========================================
// FRUCHT AUSSAEEN
// ========================================

// ========================================
// FELDWACHSTUM FORTSETZEN
// ========================================

function starteFeldwachstum(field) {

  const daten = fruchtDaten[field.cropType];

  if (!daten || !field.growthStart) return;

  function grow() {

    if (field.state !== 1) return;

    const progress = Math.max(0, Math.min(
      (Date.now() - field.growthStart) / daten.duration,
      1
    ));

    field.crops.forEach(crop => {

      const variation =
        crop.userData.heightVariation || 1;

      crop.visible = true;

      crop.scale.setScalar(
        (0.15 + progress * 0.85) * variation
      );
    });

    if (progress < 1) {
      requestAnimationFrame(grow);
} else {
 field.state = 2;

 // Gruenes Haekchen anzeigen
 aktualisiereErnteAnzeige(field);

 message.textContent =
 daten.symbol + " " + daten.name +
 " ist erntereif!";

 // Erntereife sofort speichern
 speichereSpiel();
}
  }

  requestAnimationFrame(grow);
}

function saeFrucht(field, frucht) {

  const daten = fruchtDaten[frucht];

  if (!field || !daten || field.state !== 0) return;

  if (coins < daten.cost) {
    message.textContent = "Nicht genug Münzen!";
    return;
  }

  coins -= daten.cost;

  // Saatkosten ueber dem Feld anzeigen
const muenzPosition = new THREE.Vector3(
  field.soil.position.x,
  2.8,
  field.soil.position.z
);

zeigeProduktAnzeige(
  "coins",
  -daten.cost,
  muenzPosition
);

  field.cropType = frucht;
  field.state = 1;
  field.harvestCompleted = false;
  setzeFeldpflanzen(field, frucht);

  field.crops.forEach(crop => {
    crop.visible = true;
    crop.scale.setScalar(0.15);
  });

  updateHUD();

  message.textContent =
    daten.symbol + " " + daten.name + " wächst ...";

// Wachstumszeiten fuer den Spielstand merken
field.growthStart = Date.now();
field.growthEnd = field.growthStart + daten.duration;

// Gemeinsame Wachstumsfunktion starten
starteFeldwachstum(field);

// Aussaat und Wachstumsbeginn sofort speichern
speichereSpiel();
}

// ========================================
// AUSWAHLFENSTER BEDIENEN
// ========================================

document.querySelectorAll("[data-crop]").forEach(button => {

  button.addEventListener("click", () => {

    if (!ausgewaehltesFeld) return;

    const frucht = button.dataset.crop;

    saeFrucht(ausgewaehltesFeld, frucht);

    document.getElementById("cropDialog").style.display = "none";
    ausgewaehltesFeld = null;
  });
});

// Fruchtauswahl abbrechen
document.getElementById("cancelCrop").addEventListener(
  "click",
  () => {
    document.getElementById("cropDialog").style.display = "none";
    ausgewaehltesFeld = null;
  }
);
 

// Traktor durch Anklicken auswaehlen
let traktorAktiv = false;

const traktorRaycaster = new THREE.Raycaster();
const traktorPointer = new THREE.Vector2();

renderer.domElement.addEventListener("pointerup", (event) => {

  // Traktorauswahl waehrend der Eierernte sperren
if (traktorAktiv || !spielTraktor || moved || eierSammelModus) return;


  const rect = renderer.domElement.getBoundingClientRect();

  traktorPointer.x =
    ((event.clientX - rect.left) / rect.width) * 2 - 1;

  traktorPointer.y =
    -((event.clientY - rect.top) / rect.height) * 2 + 1;

  traktorRaycaster.setFromCamera(traktorPointer, camera);

  const treffer = traktorRaycaster.intersectObject(
    spielTraktor,
    true
  );

  if (treffer.length === 0) return;

  traktorAktiv = true;

  document.getElementById("tractorControls").style.display = "flex";

  message.textContent = "Traktorsteuerung aktiviert!";
});

// Traktorsteuerung verlassen
document.getElementById("exitTractor").addEventListener(
  "click",
  () => {
    traktorAktiv = false;

    document.getElementById("tractorControls").style.display = "none";

    message.textContent = "Traktor abgestellt.";
  }
);

// ========================================
// VERKAUFSMENUE MIT PRODUKTEN FUELLEN
// ========================================
// ========================================
// KINDGERECHTES VERKAUFSMENUE
// ========================================

// ========================================
// HUEHNER FUETTERN
// ========================================
document.getElementById("feedChickens").addEventListener(
  "click",
  () => {

    // Nur fuettern, wenn keine Produktion laeuft
    // und keine Eier auf das Einsammeln warten
    if (huehnerProduktion.status !== "bereit") {
      message.textContent =
        "🐔 Die Hühner sind noch beschäftigt!";
      return;
    }

    const regeln = gebaeudeProduktion.huehnerstall;

    // Futtervorrat pruefen
    if (bestand(regeln.futterProdukt) < regeln.futterMenge) {
      message.textContent =
        "🌾 Nicht genug Weizen zum Füttern!";
      return;
    }

    // Weizen entnehmen
    if (!entnehmen(regeln.futterProdukt, regeln.futterMenge)) {
      return;
    }

    // Futterverbrauch ueber dem Huehnerstall anzeigen
if (spielHuehnerstall) {

  const bounds = new THREE.Box3().setFromObject(
    spielHuehnerstall
  );

  const position = bounds.getCenter(new THREE.Vector3());
  position.y = bounds.max.y + 0.8;

  zeigeProduktAnzeige(
    regeln.futterProdukt,
    -regeln.futterMenge,
    position
  );
}

    // Eiermenge anhand der Stallstufe
    const stufe = getGebaeudeStufe("huehnerstall");

    const eierMenge = regeln.ertragProStufe[stufe] ?? 0;

    // Produktion starten
    const start = Date.now();

    huehnerProduktion = {
      status: "laeuft",
      start,
      ende: start + vorgangsZeiten.eierProduzieren,
      eierMenge
    };
    // Produktionsbalken beim Fuettern starten
registriereGebaeudeFortschritt(
  "huehner-produktion",
  () => spielHuehnerstall,
  huehnerProduktion.start,
  huehnerProduktion.ende
);


    // Fenster schliessen
    document.getElementById("chickenDialog").style.display = "none";

    updateHUD();
    speichereSpiel();

    message.textContent =
      "🐔 Hühner gefüttert! Eierproduktion gestartet.";
  }
);

// ========================================
// HUEHNEREIER EINSAMMELN
// ========================================
function sammleHuehnerEier() {

  // Nur fertige Eier einsammeln
  if (huehnerProduktion.status !== "fertig") return false;

  const menge = huehnerProduktion.eierMenge;

  if (!Number.isInteger(menge) || menge <= 0) return false;

  // Tatsaechliche Eiermenge anzeigen
if (spielHuehnerstall) {
  const bounds = new THREE.Box3().setFromObject(
    spielHuehnerstall
  );

  const position = bounds.getCenter(new THREE.Vector3());
  position.y = bounds.max.y + 0.8;

  zeigeProduktAnzeige("egg", menge, position);
}

  // Eier ins Lager legen
  einlagern("egg", menge);
  // Erfolgreiche Eierernte fuer Hofausbau zaehlen
erfolgHinzufuegen("egg");

  // Produktion zuruecksetzen
  huehnerProduktion = {
    status: "bereit",
    start: null,
    ende: null,
    eierMenge: 0
  };

  // Sichtbare Eier entfernen
  entferneHuehnerEier();

  // Spielstand sichern
  updateHUD();
  speichereSpiel();

  // Einsammelfenster schliessen
  document.getElementById("eggDialog").style.display = "none";

  message.textContent =
    `🥚 ${menge} Eier eingesammelt!`;

  return true;
}

// ========================================
// EIER VON HAND EINSAMMELN
// ========================================
// ========================================
// INTERAKTIVE EIERERNTE STARTEN
// ========================================
document.getElementById("manualCollectEggs").addEventListener(
  "click",
  () => {

    if (huehnerProduktion.status !== "fertig") return;
    if (eierSammelModus) return;

    // Einsammelfenster schliessen
    document.getElementById("eggDialog").style.display = "none";

    // Interaktive Eier vorbereiten
    erstelleInteraktiveEier();

    // Eier-Gehege sichtbar machen
eierBereich.visible = true;

// Interaktiven Sammelmodus aktivieren
eierSammelModus = true;

// Kamera zum Eier-Gehege bewegen
starteEierKamera();
// Abbrechen-Button anzeigen
document.getElementById("cancelEggCollection").style.display = "block";

    message.textContent =
      "🥚 Tippe auf die Eier, um sie einzusammeln!";
  }
);

// ========================================
// EIER AUTOMATISCH EINSAMMELN
// ========================================
document.getElementById("autoCollectEggs").addEventListener(
  "click",
  () => {

    if (huehnerProduktion.status !== "fertig") return;

    // Einsammelfenster schliessen
    document.getElementById("eggDialog").style.display = "none";

    // Automatisches Einsammeln starten
    const start = Date.now();
    const ende = start + vorgangsZeiten.produkteEinsammeln;

    registriereGebaeudeFortschritt(
      "huehner-einsammeln",
      () => spielHuehnerstall,
      start,
      ende
    );

    message.textContent =
      "🥚 Eier werden eingesammelt ...";

    setTimeout(() => {
      sammleHuehnerEier();
    }, vorgangsZeiten.produkteEinsammeln);
  }
);

// ========================================
// EIER EINSAMMELN ABBRECHEN
// ========================================
document.getElementById("closeEggDialog").addEventListener(
  "click",
  () => {
    document.getElementById("eggDialog").style.display = "none";
  }
);

// ========================================
// HUEHNERSTALL-MENUE SCHLIESSEN
// ========================================
document.getElementById("closeChickenDialog").addEventListener(
  "click",
  () => {
    document.getElementById("chickenDialog").style.display = "none";
  }
);

function aktualisiereVerkaufsmenue() {

  const container = document.getElementById("sellProducts");
  container.innerHTML = "";

  // Tabellenueberschrift
  const kopf = document.createElement("div");

  kopf.style.cssText = `
    display: grid;
    grid-template-columns: 1.2fr 0.7fr 0.9fr 1.1fr;
    gap: 6px;
    padding: 10px 6px;
    font-weight: bold;
    font-size: 14px;
    text-align: center;
    color: #365b35;
  `;

  kopf.innerHTML = `
    <span>🌱</span>
    <span>📦</span>
    <span>🪙</span>
    <span>🏪</span>
  `;

  container.appendChild(kopf);

  for (const [frucht, daten] of Object.entries(fruchtDaten)) {

const menge = bestand(frucht);

// Nur Produkte mit gueltigem Verkaufspreis
const verkaufbar =
  typeof daten.price === "number" &&
  Number.isFinite(daten.price) &&
  daten.price > 0;

const erloes = verkaufbar
  ? menge * daten.price
  : 0;

    const zeile = document.createElement("div");

    zeile.style.cssText = `
      display: grid;
      grid-template-columns: 1.2fr 0.7fr 0.9fr 1.1fr;
      align-items: center;
      gap: 6px;
      padding: 12px 6px;
      margin-bottom: 8px;
      background: #e8f5df;
      border: 2px solid #b7d8a8;
      border-radius: 14px;
      text-align: center;
    `;

    const produkt = document.createElement("div");

    produkt.innerHTML = `
      <div style="font-size:32px">${daten.symbol}</div>
      <div style="font-size:12px;font-weight:bold">
        ${daten.name}
      </div>
    `;

    const lager = document.createElement("div");
    lager.textContent = menge;
    lager.style.cssText = `
      font-size: 22px;
      font-weight: bold;
    `;

    const geld = document.createElement("div");
    geld.textContent = erloes;
    geld.style.cssText = `
      font-size: 20px;
      font-weight: bold;
      color: #a66b00;
    `;

    const button = document.createElement("button");

    button.textContent = "Verkaufen";
    button.disabled = menge <= 0 || !verkaufbar;

    button.style.cssText = `
      padding: 10px 5px;
      border-radius: 12px;
      border: none;
      background: ${menge > 0 && verkaufbar ? "#65c653" : "#cccccc"};
color: ${menge > 0 && verkaufbar ? "#ffffff" : "#666666"};
      font-weight: bold;
      cursor: ${menge > 0 ? "pointer" : "default"};
      font-size: 12px;
    `;

    button.addEventListener("click", () => {

      const aktuelleMenge = bestand(frucht);

if (!verkaufbar || aktuelleMenge <= 0) return;

      const gesamtErloes = aktuelleMenge * daten.price;

      entnehmen(frucht, aktuelleMenge);
      coins += gesamtErloes;

      updateHUD();
      speichereSpiel();

      message.textContent =
        `${daten.symbol} Verkauft! +${gesamtErloes} Coins`;

      aktualisiereVerkaufsmenue();
    });

    zeile.append(produkt, lager, geld, button);
    container.appendChild(zeile);
  }
}


// Verkaufsfenster schliessen
document.getElementById("closeSellDialog").addEventListener(
  "click",
  () => {
    document.getElementById("sellDialog").style.display = "none";
  }
);

// Universeller Verkauf
window.sell = function() {

  let erloes = 0;

  // Alle bekannten Fruechte berechnen
  for (const [frucht, daten] of Object.entries(fruchtDaten)) {
    erloes += bestand(frucht) * daten.price;
  }

  if (erloes === 0) {
    message.textContent = "Dein Lager ist leer!";
    return;
  }

  // Lagerbestaende verkaufen
  for (const frucht of Object.keys(fruchtDaten)) {
    const menge = bestand(frucht);

    if (menge > 0) {
      entnehmen(frucht, menge);
    }
  }

  // Einnahmen gutschreiben
  coins += erloes;

  updateHUD();

  message.textContent =
    "💰 Ernte verkauft! +" + erloes + " Münzen";
};

// Weitere Schaltflächen
// Kaufmenue oeffnen
window.build = function() {
  document.getElementById("shopDialog").style.display = "flex";
};

// Kaufmenue schliessen
document.getElementById("closeShop").addEventListener(
  "click",
  () => {
    document.getElementById("shopDialog").style.display = "none";
  }
);

window.resetView = function() {
  message.textContent = "Willkommen auf deinem Bauernhof!";
};


// Kamerasteuerung fuer PC und Smartphone

let ernteModus = false;
let aktuellesErntefeld = null;

const startPosition = camera.position.clone();
const startTarget = new THREE.Vector3(0, 0, 0);

let cameraTarget = startTarget.clone();
let zoomSize = 18;

const minZoom = 7;
const maxZoom = 26;

const pointers = new Map();
let lastPinchDistance = 0;
let moved = false;

function updateCamera() {

  // Erntemodus nur abfragen, wenn bereits initialisiert
  if (
    typeof ernteModus !== "undefined" &&
    ernteModus
  ) {
    cameraTarget.set(
      ernteBereich.position.x,
      0,
      ernteBereich.position.z
    );
  }

  camera.position.copy(startPosition).add(cameraTarget);
  camera.lookAt(cameraTarget);
  resize();
}

function resize() {
  const aspect = window.innerWidth / window.innerHeight;

  camera.left = -zoomSize * aspect;
  camera.right = zoomSize * aspect;
  camera.top = zoomSize;
  camera.bottom = -zoomSize;

  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// Zoom mit Mausrad
renderer.domElement.addEventListener("wheel", (event) => {
  event.preventDefault();

  zoomSize *= event.deltaY > 0 ? 1.1 : 0.9;
  zoomSize = THREE.MathUtils.clamp(
    zoomSize,
    minZoom,
    maxZoom
  );

  updateCamera();
}, { passive: false });

// Abstand zwischen zwei Fingern
function pointerDistance() {
  const points = [...pointers.values()];

  if (points.length < 2) return 0;

  return Math.hypot(
    points[0].x - points[1].x,
    points[0].y - points[1].y
  );
}

// Finger oder Maus aufsetzen
renderer.domElement.addEventListener("pointerdown", (event) => {
 if (pointers.size === 0) moved = false;

 pointers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY
  });

 if (pointers.size === 2) {
 moved = true;
 lastPinchDistance = pointerDistance();
}

});

// Kamera verschieben und zoomen
renderer.domElement.addEventListener("pointermove", (event) => {
  if (!pointers.has(event.pointerId)) return;

  const previous = pointers.get(event.pointerId);

  const dx = event.clientX - previous.x;
  const dy = event.clientY - previous.y;

  pointers.set(event.pointerId, {
    x: event.clientX,
    y: event.clientY
  });

  if (Math.abs(dx) + Math.abs(dy) > 2) {
    moved = true;
  }

  // Zwei Finger: Zoom
  if (pointers.size === 2) {
    const distance = pointerDistance();

    if (lastPinchDistance > 0 && distance > 0) {
      zoomSize *= lastPinchDistance / distance;

      zoomSize = THREE.MathUtils.clamp(
        zoomSize,
        minZoom,
        maxZoom
      );

      updateCamera();
    }

    lastPinchDistance = distance;
    return;
  }

  // Ein Finger oder Maus: Kamera verschieben
  if (pointers.size === 1) {
    const speed = zoomSize * 0.002;

    const right = new THREE.Vector3();
    right.setFromMatrixColumn(camera.matrixWorld, 0);

    const forward = new THREE.Vector3();
    forward.setFromMatrixColumn(camera.matrixWorld, 1);

    right.y = 0;
    forward.y = 0;

    right.normalize();
    forward.normalize();

    cameraTarget.addScaledVector(right, -dx * speed);
    cameraTarget.addScaledVector(forward, dy * speed);

    cameraTarget.x = THREE.MathUtils.clamp(
      cameraTarget.x, -12, 12
    );

    cameraTarget.z = THREE.MathUtils.clamp(
      cameraTarget.z, -12, 12
    );

    updateCamera();
  }
});

// Finger oder Maus loslassen
function releasePointer(event) {
  pointers.delete(event.pointerId);
  lastPinchDistance = 0;
}

renderer.domElement.addEventListener("pointerup", releasePointer);
renderer.domElement.addEventListener("pointercancel", releasePointer);

// Hof-Button: Ausgangsansicht wiederherstellen
window.resetView = function() {
  cameraTarget.set(0, 0, 0);
  zoomSize = 18;

  updateCamera();

  document.getElementById("message").textContent =
    "Willkommen auf deinem Bauernhof!";
};

// Bildschirmgroesse
window.addEventListener("resize", resize);

updateCamera();

// Spiel starten
renderer.setAnimationLoop(() => {

  const delta = Math.min(tractorClock.getDelta(), 0.05);

  // Traktor bewegen und Kollisionen pruefen
  updateTractor(delta);
  pruefeFeldnaehe();
  ernteWeizen();


  // Spielwelt darstellen
  renderer.render(scene, camera);
  // Fortschrittsbalken ueber Gebaeuden aktualisieren
aktualisiereGebaeudeBalken(camera);

});

// ========================================
// VIRTUELLER JOYSTICK
// ========================================

const joystick = document.getElementById("joystick");
const joystickKnob = document.getElementById("joystickKnob");

const joystickInput = {
  x: 0,
  y: 0
};

let joystickPointerId = null;

function updateJoystick(event) {
  const rect = joystick.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const maxDistance = 35;

  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;

  const distance = Math.hypot(dx, dy);

  if (distance > maxDistance) {
    dx = dx / distance * maxDistance;
    dy = dy / distance * maxDistance;
  }

  joystickInput.x = dx / maxDistance;
  joystickInput.y = -dy / maxDistance;

  joystickKnob.style.transform =
    `translate(${dx}px, ${dy}px)`;
}

joystick.addEventListener("pointerdown", event => {
  event.preventDefault();

  if (joystickPointerId !== null) return;

  joystickPointerId = event.pointerId;
  joystick.setPointerCapture(event.pointerId);

  updateJoystick(event);
});

joystick.addEventListener("pointermove", event => {
  if (event.pointerId !== joystickPointerId) return;

  updateJoystick(event);
});

function resetJoystick(event) {
  if (event.pointerId !== joystickPointerId) return;

  joystickPointerId = null;

  joystickInput.x = 0;
  joystickInput.y = 0;

  joystickKnob.style.transform = "translate(0px, 0px)";
}

joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);

// ========================================
// TRAKTORBEWEGUNG MIT KOLLISIONEN
// ========================================

const tractorClock = new THREE.Clock();

let tractorHeading = 0;

// Geschwindigkeit der gekauften Traktorstufe
function getTractorSpeed() {
  const stufe = getTraktorStufe();
  return ausbauDaten.traktor.stufen[stufe].geschwindigkeit;
}
const tractorTurnSpeed = 1.8;

// Hindernisse auf dem Bauernhof
const obstacles = [
  { x: -5, z: -6, radius: 4.2 }, // Bauernhaus
  { x: 5, z: -6, radius: 3.0 },  // Hühnerstall
  { x: 5, z: 5, radius: 1.8 },   // Verkaufsstand

  // Apfelbaeume
  { x: -12, z: -9, radius: 1.2 },
  { x: -11, z: -4, radius: 1.2 },
  { x: 9, z: 9, radius: 1.2 },

  // Eichen
  { x: -15, z: 10, radius: 1.8 },
  { x: 14, z: -12, radius: 1.8 },
  { x: 16, z: -5, radius: 1.8 },
  { x: 13, z: 13, radius: 1.8 }
];

function canDriveTo(x, z) {

  // Grosser Erntemodus
  if (ernteModus) {

    const feldX = ernteBereich.position.x;
    const feldZ = ernteBereich.position.z;

    const grenze = 12;

    return (
      x >= feldX - grenze &&
      x <= feldX + grenze &&
      z >= feldZ - grenze &&
      z <= feldZ + grenze
    );
  }

  // Grundstuecksgrenzen
  if (x < -18 || x > 18 || z < -18 || z > 18) {
    return false;
  }

  // Dynamische Kollision mit Gebaeuden und Baeumen
  return positionIstFrei(x, z, 0.5);
}

// ========================================
// TRAKTORSTEUERUNG
// ========================================

function updateTractor(delta) {
 if (!traktorAktiv || !spielTraktor) return;

 // Traktor stoppen, solange die Erntefrage offen ist
 if (document.getElementById("fieldDialog").style.display === "flex") {
   joystickInput.x = 0;
   joystickInput.y = 0;

   document.getElementById("joystickKnob").style.transform =
     "translate(0px, 0px)";

   return;
 }

  const inputX = joystickInput.x;
  const inputY = joystickInput.y;

  const strength = Math.min(
    Math.hypot(inputX, inputY),
    1
  );

  if (strength < 0.1) return;

  // Fahrtrichtung relativ zur Kamera
  const forward = new THREE.Vector3();

  camera.getWorldDirection(forward);

  forward.y = 0;
  forward.normalize();

  const cameraRight = new THREE.Vector3(
    -forward.z,
    0,
    forward.x
  );

  const direction = new THREE.Vector3();

  direction.addScaledVector(cameraRight, inputX);
  direction.addScaledVector(forward, inputY);
  direction.normalize();

  // Automatisch in Fahrtrichtung drehen
  const targetHeading = Math.atan2(
    direction.x,
    direction.z
  );

  let angleDifference = targetHeading - tractorHeading;

  angleDifference = Math.atan2(
    Math.sin(angleDifference),
    Math.cos(angleDifference)
  );

  const turnAmount = Math.min(
    Math.abs(angleDifference),
    tractorTurnSpeed * delta * 2
  );

  tractorHeading +=
    Math.sign(angleDifference) * turnAmount;

  spielTraktor.rotation.y = tractorHeading;

  // Erst fahren, wenn die Richtung stimmt
  if (Math.abs(angleDifference) > 0.35) return;

const distance = getTractorSpeed() * strength * delta;

  const nextX =
    spielTraktor.position.x +
    Math.sin(tractorHeading) * distance;

  const nextZ =
    spielTraktor.position.z +
    Math.cos(tractorHeading) * distance;

  // Kollisionspruefung
  if (canDriveTo(nextX, nextZ)) {
    spielTraktor.position.x = nextX;
    spielTraktor.position.z = nextZ;
  }
}

// ========================================
// FELDERKENNUNG FUER DEN TRAKTOR
// ========================================

let erkanntesFeld = null;

// ========================================
// ========================================
// GROSSES UNIVERSELLES ERNTEFELD
// ========================================

const ernteBereich = new THREE.Group();

// Feldboden
const ernteBoden = new THREE.Mesh(
  new THREE.BoxGeometry(20, 0.15, 20),
  new THREE.MeshStandardMaterial({
    color: 0x70452b,
    roughness: 1
  })
);

ernteBereich.add(ernteBoden);

// Alle Pflanzen des aktuellen Erntefeldes
const erntePflanzen = [];

// Pflanzen passend zur Frucht erzeugen
function erstelleErntePflanzen(frucht) {

  // Alte Pflanzen entfernen
  erntePflanzen.forEach(pflanze => {
    ernteBereich.remove(pflanze);
  });

  erntePflanzen.length = 0;

  // 225 Pflanzen auf dem grossen Feld
  for (let x = 0; x < 15; x++) {
    for (let z = 0; z < 15; z++) {

      // Universelles Pflanzenmodell verwenden
      const pflanze = erstellePflanze(frucht);

      pflanze.position.set(
        -9 + x * 1.25,
        0.1,
        -9 + z * 1.25
      );

      // Leichte Hoehenunterschiede
      const variation = 0.9 + Math.random() * 0.2;
      pflanze.scale.setScalar(variation);

      pflanze.visible = true;

      ernteBereich.add(pflanze);
      erntePflanzen.push(pflanze);
    }
  }
}

// Separater Arbeitsbereich
ernteBereich.position.set(60, 0, 0);
ernteBereich.visible = false;

scene.add(ernteBereich);

// ========================================
// INTERAKTIVES EIER-GEHEGE
// ========================================
const eierBereich = new THREE.Group();

// Gruener Boden
const eierBoden = new THREE.Mesh(
  new THREE.BoxGeometry(16, 0.15, 16),
  new THREE.MeshStandardMaterial({
    color: 0x74b85a,
    roughness: 1
  })
);

eierBereich.add(eierBoden);

// Holzzaun
const zaunMaterial = new THREE.MeshStandardMaterial({
  color: 0xa87945,
  roughness: 0.9
});

// Vier Zaunseiten
const zaunPositionen = [
  { x: 0, z: -8, rotation: 0 },
  { x: 0, z: 8, rotation: 0 },
  { x: -8, z: 0, rotation: Math.PI / 2 },
  { x: 8, z: 0, rotation: Math.PI / 2 }
];

zaunPositionen.forEach(position => {

  const zaun = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.7, 0.15),
    zaunMaterial
  );

  zaun.position.set(
    position.x,
    0.5,
    position.z
  );

  zaun.rotation.y = position.rotation;

  eierBereich.add(zaun);
});

// Separater Bereich neben der Grossen Ackerernte
eierBereich.position.set(100, 0, 0);
eierBereich.visible = false;

scene.add(eierBereich);

// ========================================
// INTERAKTIVE EIER - VERWALTUNG
// ========================================
const interaktiveEier = [];

let eierSammelModus = false;
let eingesammelteEier = new Set();

// ========================================
// INTERAKTIVE EIER ANKLICKEN
// ========================================
const eierRaycaster = new THREE.Raycaster();
const eierPointer = new THREE.Vector2();

renderer.domElement.addEventListener("pointerup", (event) => {

  if (!eierSammelModus || moved) return;

  const rect = renderer.domElement.getBoundingClientRect();

  eierPointer.x =
    ((event.clientX - rect.left) / rect.width) * 2 - 1;

  eierPointer.y =
    -((event.clientY - rect.top) / rect.height) * 2 + 1;

  eierRaycaster.setFromCamera(eierPointer, camera);

  // Nur noch sichtbare Eier pruefen
  const sichtbareEier = interaktiveEier.filter(
    ei => ei.visible
  );

  const treffer = eierRaycaster.intersectObjects(
    sichtbareEier,
    false
  );

  if (treffer.length === 0) return;

  const ei = treffer[0].object;
  const id = ei.userData.eierId;

  if (eingesammelteEier.has(id)) return;

  // Ei einsammeln
  eingesammelteEier.add(id);
  ei.visible = false;

  const gesamt = huehnerProduktion.eierMenge;
  const gesammelt = eingesammelteEier.size;

  message.textContent =
    `🥚 Eier eingesammelt: ${gesammelt}/${gesamt}`;

  // Alle Eier eingesammelt
if (gesammelt === gesamt) {

  // Lagergutschrift erst bei vollstaendiger Sammlung
  const erfolgreich = sammleHuehnerEier();

  if (erfolgreich) {

    // Zurueck zur vorherigen Hofansicht
    beendeInteraktiveEierernte();

    message.textContent =
      `🥚 Alle ${gesamt} Eier erfolgreich eingesammelt!`;
  }
}

});

// ========================================
// KAMERA FUER INTERAKTIVE EIERERNTE
// ========================================
let gespeichertesEierKameraZiel = null;
let gespeicherterEierZoom = null;

function starteEierKamera() {

  // Bisherige Kameraeinstellungen merken
  gespeichertesEierKameraZiel = cameraTarget.clone();
  gespeicherterEierZoom = zoomSize;

  // Kamera auf das Eier-Gehege richten
  cameraTarget.set(
    eierBereich.position.x,
    0,
    eierBereich.position.z
  );

  zoomSize = 12;

  updateCamera();
}

// ========================================
// EIERERNTE BEENDEN
// ========================================
function beendeInteraktiveEierernte() {

 // Sammelmodus beenden

  eierSammelModus = false;

  // Eier-Gehege ausblenden
  eierBereich.visible = false;
// Abbrechen-Button ausblenden
document.getElementById("cancelEggCollection").style.display = "none";

  // Sammelfortschritt verwerfen
  eingesammelteEier.clear();

  // Urspruengliche Kamera wiederherstellen
  if (gespeichertesEierKameraZiel) {
    cameraTarget.copy(gespeichertesEierKameraZiel);
  }

  if (gespeicherterEierZoom !== null) {
    zoomSize = gespeicherterEierZoom;
  }

  updateCamera();
}

// ========================================
// INTERAKTIVE EIERERNTE ABBRECHEN
// ========================================
document.getElementById("cancelEggCollection").addEventListener(
  "click",
  () => {

    if (!eierSammelModus) return;

    beendeInteraktiveEierernte();

    message.textContent =
      "🥚 Eierernte abgebrochen.";
  }
);

// ========================================
// ANKLICKBARE EIER ERSTELLEN
// ========================================
function erstelleInteraktiveEier() {

  // Alte Eier entfernen
  interaktiveEier.forEach(ei => {
    eierBereich.remove(ei);
    ei.geometry.dispose();
    ei.material.dispose();
  });

  interaktiveEier.length = 0;

  const anzahl = huehnerProduktion.eierMenge;

  if (!Number.isInteger(anzahl) || anzahl <= 0) return;

  const material = new THREE.MeshStandardMaterial({
    color: 0xfff1d6,
    roughness: 0.6
  });

  // Eier gleichmaessig im Gehege verteilen
  for (let i = 0; i < anzahl; i++) {

    // Zufaellige Position mit Mindestabstand
let x, z;
let versuche = 0;

do {
  x = -6 + Math.random() * 12;
  z = -6 + Math.random() * 12;

  versuche++;

} while (
  interaktiveEier.some(ei =>
    Math.hypot(
      ei.position.x - x,
      ei.position.z - z
    ) < 1.5
  ) && versuche < 100
);

    const ei = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 16, 12),
      material.clone()
    );

    ei.scale.set(0.8, 1.15, 0.8);

    ei.position.set(x, 0.45, z);

    // Eindeutige Nummer fuer das Einsammeln
    ei.userData.eierId = i;

    // Bereits eingesammelte Eier ausblenden
    ei.visible = !eingesammelteEier.has(i);

    eierBereich.add(ei);
    interaktiveEier.push(ei);
  }
}

// ========================================
// GROSSE ERNTEANSICHT
// ========================================


let gespeicherteKameraPosition = null;
let gespeichertesKameraZiel = null;
let gespeicherterZoom = null;

// Hofposition unabhaengig vom Traktormodell merken
let gespeicherteTraktorHofPosition = null;

function starteErnteAnsicht(field) {

  if (!field || !spielTraktor) return;

  ernteModus = true;
  document.getElementById("harvestProgress").style.display = "block";
  document.getElementById("cancelHarvestMode").style.display = "block";
  aktuellesErntefeld = field;
  // Passende Pflanzen fuer das ausgewaehlte Feld
erstelleErntePflanzen(field.cropType || "wheat");
  // Ernteflaeche fuer das ausgewaehlte Feld vorbereiten
erntePflanzen.forEach(pflanze => {
  pflanze.visible = true;
});

// Fortschritt zuruecksetzen
document.getElementById("harvestProgressText").textContent =
  "🌾 Ernte: 0 %";

document.getElementById("harvestProgressFill").style.width =
  "0%";

console.log("Ernte gestartet fuer Feld:", field.id);

  // Bisherige Kamera sichern
  gespeicherteKameraPosition = camera.position.clone();
  gespeichertesKameraZiel = cameraTarget.clone();
  gespeicherterZoom = zoomSize;

  // Grosses Erntefeld sichtbar machen
  ernteBereich.visible = true;

// Hofposition unabhaengig vom 3D-Modell sichern
gespeicherteTraktorHofPosition =
  spielTraktor.position.clone();

  // Traktor an den Rand des grossen Feldes setzen
  const feldX = ernteBereich.position.x;
  const feldZ = ernteBereich.position.z;

  spielTraktor.position.set(
    feldX,
    spielTraktor.position.y,
    feldZ + 12
  );

  // Kamera auf das grosse Feld richten
  cameraTarget.set(
    feldX,
    0,
    feldZ
  );

  zoomSize = 14;

  updateCamera();

  message.textContent =
    "🌾 Erntemodus: Fahre über das grosse Feld!";
}

// ========================================
// FELDERKENNUNG UND ERNTEFRAGE
// ========================================

let feldAbgelehnt = null;
let ernteVorbereitung = false;

function pruefeFeldnaehe() {

  if (!traktorAktiv || !spielTraktor || ernteVorbereitung) {
    return;
  }

  // Traktorposition ermitteln
  const traktorPosition = new THREE.Box3()
    .setFromObject(spielTraktor)
    .getCenter(new THREE.Vector3());

  let naechstesFeld = null;
  let kleinsterAbstand = Infinity;

  for (const field of fields) {

    if (field.state !== 2) continue;

    const abstand = Math.hypot(
      traktorPosition.x - field.soil.position.x,
      traktorPosition.z - field.soil.position.z
    );

    if (abstand < 3.5 && abstand < kleinsterAbstand) {
      naechstesFeld = field;
      kleinsterAbstand = abstand;
    }
  }

  // Abgelehntes Feld erst nach Verlassen wieder freigeben
  if (feldAbgelehnt && naechstesFeld !== feldAbgelehnt) {
    feldAbgelehnt = null;
  }

  // Nur bei neu erkanntem Feld reagieren
  if (naechstesFeld === erkanntesFeld) return;

  erkanntesFeld = naechstesFeld;

  if (!erkanntesFeld) return;

  if (erkanntesFeld === feldAbgelehnt) return;

  // Traktor anhalten
  joystickInput.x = 0;
  joystickInput.y = 0;

  // Joystick optisch zuruecksetzen
  document.getElementById("joystickKnob").style.transform =
    "translate(0px, 0px)";

  message.textContent = "🌾 Feld erreicht!";
const frucht = erkanntesFeld.cropType || "wheat";
const daten = fruchtDaten[frucht];

document.getElementById("fieldDialogTitle").textContent =
  `${daten.symbol} ${daten.name} ernten?`;
  document.getElementById("fieldDialog").style.display = "flex";
}

// ========================================
// MANUELLE ERNTE UEBER FELDAUSWAHL
// ========================================
document.getElementById("manualHarvest").addEventListener(
  "click",
  () => {

    const field = ausgewaehltesFeld;

    if (!field || field.state !== 2) return;

    // Traktor muss vorhanden sein,
// aber nicht vorher aktiviert oder am Feld stehen
if (!spielTraktor) {
  message.textContent =
    "🚜 Traktor wird noch geladen!";
  return;
}

// Traktorsteuerung automatisch aktivieren
traktorAktiv = true;
document.getElementById("tractorControls").style.display = "flex";

    // Auswahlfenster schliessen
    document.getElementById("harvestChoice").style.display = "none";

    ausgewaehltesFeld = null;

    // Feld fuer die bestehende Erntelogik uebernehmen
    erkanntesFeld = field;
    ernteVorbereitung = true;

    // Vorhandene manuelle Ernte starten
    starteErnteAnsicht(field);
  }
);

// ========================================
// ERNTEFRAGE BEANTWORTEN
// ========================================

document.getElementById("confirmHarvest").addEventListener(
  "click",
  () => {

    document.getElementById("fieldDialog").style.display = "none";

    if (!erkanntesFeld) return;

    ernteVorbereitung = true;

// Grosse Ernteansicht starten
starteErnteAnsicht(erkanntesFeld);

    // Hier folgt die grosse Feldansicht
  }
);


document.getElementById("cancelHarvest").addEventListener(
  "click",
  () => {

    document.getElementById("fieldDialog").style.display = "none";

    feldAbgelehnt = erkanntesFeld;

    message.textContent = "Du kannst weiterfahren.";
  }
);

// ========================================
// WEIZEN MIT DEM TRAKTOR ERNTEN
// ========================================

function ernteWeizen() {

  if (!ernteModus || !spielTraktor) return;

  const traktorX = spielTraktor.position.x;
  const traktorZ = spielTraktor.position.z;

  for (const pflanze of erntePflanzen) {

    // Bereits geerntete Pflanzen ueberspringen
    if (!pflanze.visible) continue;

    // Position der Pflanze im grossen Feld
    const pflanzeX =
      ernteBereich.position.x + pflanze.position.x;

    const pflanzeZ =
      ernteBereich.position.z + pflanze.position.z;

    const abstand = Math.hypot(
      traktorX - pflanzeX,
      traktorZ - pflanzeZ
    );

    // Pflanze beim Ueberfahren ernten
// Arbeitsbreite aus der aktuellen Traktorstufe
const stufe = getTraktorStufe();
const arbeitsbreite =
  ausbauDaten.traktor.stufen[stufe].arbeitsbreite;

if (abstand < arbeitsbreite) {
  pflanze.visible = false;
}
  }
  // Erntefortschritt berechnen
const gesamt = erntePflanzen.length;

const geerntet = erntePflanzen.filter(
  pflanze => !pflanze.visible
).length;

const prozent = Math.round(
  (geerntet / gesamt) * 100
);

// Fortschrittsanzeige aktualisieren
document.getElementById("harvestProgressText").textContent =
  `🌾 Ernte: ${prozent} %`;

document.getElementById("harvestProgressFill").style.width =
  `${prozent}%`;
  // Ernte bei 100 Prozent abschliessen
// Ernte bei 100 Prozent abschliessen
if (geerntet === gesamt && gesamt > 0) {

  // Doppelte Belohnung verhindern
  ernteModus = false;
  ernteVorbereitung = true;

// Passende Frucht ins universelle Lager buchen
const frucht = aktuellesErntefeld?.cropType || "wheat";
const daten = fruchtDaten[frucht];

if (daten) {
  einlagern(frucht, daten.reward);
  // Erfolgreichen Erntevorgang zaehlen
erfolgHinzufuegen(frucht);
  updateHUD();
}

  // Kleines Feld auf dem Hof leeren
  if (aktuellesErntefeld) {
    aktuellesErntefeld.state = 0;

    aktuellesErntefeld.crops.forEach(crop => {
      crop.visible = false;
    });
  }

  // Traktor stoppen
  joystickInput.x = 0;
  joystickInput.y = 0;

  // Erfolgsfenster anzeigen
  // Passende Belohnung im Erfolgsfenster anzeigen
const belohnungFrucht = aktuellesErntefeld?.cropType || "wheat";
const belohnungDaten = fruchtDaten[belohnungFrucht];

document.querySelector(".harvestRewardAmount").textContent =
  `${belohnungDaten.reward} × ${belohnungDaten.symbol}`;
  document.getElementById("harvestSuccess").style.display = "flex";

  message.textContent = "🌾 Ernte abgeschlossen!";
}
// Ende der Funktion ernteWeizen()
}

// ========================================
// ERNTEMODUS ABBRECHEN
// ========================================

const abbrechenButton =
  document.getElementById("cancelHarvestMode");

function beendeErnteModus() {
// Erntefortschritt zuruecksetzen
erntePflanzen.forEach(pflanze => {
  pflanze.visible = true;
});

document.getElementById("harvestProgressText").textContent =
  "🌾 Ernte: 0 %";

document.getElementById("harvestProgressFill").style.width =
  "0%";
  if (!ernteModus) return;

  // Traktor stoppen
  joystickInput.x = 0;
  joystickInput.y = 0;

  document.getElementById("joystickKnob").style.transform =
    "translate(0px, 0px)";

// Traktor auf das bearbeitete Feld zurueckbringen
if (spielTraktor && aktuellesErntefeld) {

  // Position des bearbeiteten Feldes
  spielTraktor.position.x =
    aktuellesErntefeld.soil.position.x;

  spielTraktor.position.z =
    aktuellesErntefeld.soil.position.z;

  // Modellunterkante auf Bodenhoehe setzen
  spielTraktor.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(spielTraktor);

  spielTraktor.position.y -= bounds.min.y;
}

// Alte gespeicherte Hofposition nicht mehr benoetigt
gespeicherteTraktorHofPosition = null;

  // Grosses Feld ausblenden
  ernteBereich.visible = false;
  document.getElementById("harvestProgress").style.display = "none";

  // Erntemodus beenden
  ernteModus = false;
  ernteVorbereitung = false;

  // Erneute Frage am selben Feld verhindern
  feldAbgelehnt = aktuellesErntefeld;
  erkanntesFeld = aktuellesErntefeld;
  aktuellesErntefeld = null;

  // Kamera wiederherstellen
  if (gespeichertesKameraZiel) {
    cameraTarget.copy(gespeichertesKameraZiel);
  }

  if (gespeicherterZoom !== null) {
    zoomSize = gespeicherterZoom;
  }

  updateCamera();

  // Joystick weiterhin sichtbar lassen
  abbrechenButton.style.display = "none";

  message.textContent =
    "Ernte abgebrochen. Du kannst weiterfahren.";
}

abbrechenButton.addEventListener(
  "click",
  beendeErnteModus
);
// Nach erfolgreicher Ernte zum Bauernhof zurueckkehren
document.getElementById("harvestContinue").addEventListener(
  "click",
  () => {

    document.getElementById("harvestSuccess").style.display = "none";

    // Rueckkehrfunktion wieder aktivieren
    ernteModus = true;

    beendeErnteModus();

    message.textContent =
      "🌾 Erfolgreich geerntet! +10 Weizen";
  }
);
// ========================================
// AUTOMATISCHE ERNTE
// ========================================

// Universelle Erntegutschrift
// ========================================
// AUTOMATISCHE ERNTE ABSCHLIESSEN
// ========================================
function pruefeAutomatischeErnten() {

  fields.forEach(field => {

    if (field.state !== 3) return;

    if (!Number.isFinite(field.autoHarvestEnd)) return;

    if (Date.now() < field.autoHarvestEnd) return;

    // Feld sofort sperren, damit keine doppelte
    // Gutschrift innerhalb dieses Durchlaufs erfolgt
    field.state = 0;

    // Erntegut gutschreiben
    gutschriftErnte(field);

    // Erntebelohnung ueber dem Feld anzeigen
zeigeErnteErfolg(field);

    field.harvestCompleted = true;
    field.autoHarvestStart = null;
    field.autoHarvestEnd = null;

    // Pflanzen ausblenden
    field.crops.forEach(crop => {
      crop.visible = false;
    });

    // Spielstand sichern
    speichereSpiel();

    message.textContent =
      "🌾 Automatische Ernte abgeschlossen!";
  });
}
function gutschriftErnte(field) {

  const frucht = field.cropType || "wheat";
  const daten = fruchtDaten[frucht];

  if (!daten) return;

  // Neues universelles Lager
  einlagern(frucht, daten.reward);
  // Erfolgreichen Erntevorgang zaehlen
erfolgHinzufuegen(frucht);

  // Alte Lagerwerte voruebergehend synchron halten
  // Bis der Verkauf umgestellt ist
  if (frucht === "wheat") {
    wheat += daten.reward;
  } else if (frucht === "potato") {
    potatoes += daten.reward;
  } else if (frucht === "corn") {
    corn += daten.reward;
  }

  updateHUD();
}

// ========================================
// AUTOMATISCHE ERNTE - ZEITEN
// ========================================

// Erntedauer zentral aus fortschritt.js beziehen
function getAutoErnteDauer() {
  const stufe = getTraktorStufe();

  return vorgangsZeiten.automatischeErnte[stufe]
    ?? vorgangsZeiten.automatischeErnte[1];
}

document.getElementById("autoHarvest").addEventListener(
  "click",
  () => {
    const field = ausgewaehltesFeld;

    document.getElementById("harvestChoice").style.display = "none";
    ausgewaehltesFeld = null;

    if (!field || field.state !== 2) return;

    // Automatische Ernte starten
const start = Date.now();
const ende = start + getAutoErnteDauer();

field.autoHarvestStart = start;
field.autoHarvestEnd = ende;

// Feld waehrend der Ernte sperren
field.state = 3;
field.harvestCompleted = false;

// Fortschrittsbalken ueber dem Feld anzeigen
registriereGebaeudeFortschritt(
  `auto-ernte-${field.id}`,
  () => field.soil,
  start,
  ende
);

// Erntebeginn sofort speichern
speichereSpiel();

message.textContent =
  "Automatische Ernte gestartet!";

  }
);

// Auswahl abbrechen
document.getElementById("cancelHarvestChoice").addEventListener(
  "click",
  () => {
    document.getElementById("harvestChoice").style.display = "none";
    ausgewaehltesFeld = null;
  }
);
// Kaufmenue initialisieren
// Kaufmenue mit Spielmuenzen verbinden
// ========================================
// KAUFSYSTEM
// ========================================

initShop((preis, kategorie = "tractor") => {

  // ========================================
// HOFBAUPLATZ PRUEFEN
// ========================================

if (kategorie === "farm") {

  const zone = bauzonen.hof;

  if (!zone || !spielTraktor) {
    message.textContent =
      "🏗️ Bauplatz kann nicht geprüft werden!";
    return false;
  }

  const traktorPosition = new THREE.Box3()
    .setFromObject(spielTraktor)
    .getCenter(new THREE.Vector3());

  // Sicherheitsabstand fuer den Traktor
  const abstand = 1.5;

  const halbeBreite = zone.groesse.breite / 2;
  const halbeTiefe = zone.groesse.tiefe / 2;

  const traktorImBaubereich =
    Math.abs(traktorPosition.x - zone.position.x)
      < halbeBreite + abstand &&
    Math.abs(traktorPosition.z - zone.position.z)
      < halbeTiefe + abstand;

  if (traktorImBaubereich) {
    message.textContent =
      "🚜 Bitte fahre den Traktor zuerst aus dem Baubereich!";
    return false;
  }
}

  // Guthaben inklusive Mindestreserve pruefen
const mindestReserve = 10;

if (coins - preis < mindestReserve) {
  message.textContent =
    "🪙 Nach dem Ausbau müssen mindestens 10 Münzen übrig bleiben!";
  return false;
}

  // Kaufpreis abziehen
  coins -= preis;

  // Anzeige aktualisieren
  updateHUD();

  // Traktorausbau
  if (kategorie === "tractor") {

    // Der bisherige Traktor bleibt fahrbar.
    // Das neue Modell wird erst nach
    // Abschluss der 45 Sekunden geladen.

    message.textContent =
      "🚜 Traktorverbesserung gestartet!";
  }

  // Hofausbau
  if (kategorie === "farm") {

    message.textContent =
      "🏗️ Hofausbau gestartet!";
  }

  // Kauf sofort speichern
  speichereSpiel();

  return true;

}, () => coins);

// Einstellungsmenue aktivieren
initEinstellungen();
// Einheitliche Fortschrittsanzeige aktivieren
initFortschrittsAnzeige();

// Fortschrittsbalken testen
window.testFortschritt = function() {

  const start = Date.now();
  const ende = start + 10000;

  zeigeFortschritt(
    "🏗️ Test: Hof wird verbessert ...",
    start,
    ende
  );
};
// Test: Fortschrittsbalken ueber dem Bauernhaus
window.testGebaeudeFortschritt = function() {

  if (!window.testBauernhaus) {
    console.log("Bauernhaus noch nicht geladen!");
    return;
  }

  const start = Date.now();
  const ende = start + 15000;

  registriereGebaeudeFortschritt(
    "hof-test",
    window.testBauernhaus,
    start,
    ende
  );

  zeigeFortschritt(
    "🏗️ Hof wird verbessert ...",
    start,
    ende
  );
};

// ========================================
// ENTWICKLERTEST - HOFVORAUSSETZUNGEN
// ========================================

window.testHofVoraussetzungen = function() {

  // Genuegend erfolgreiche Vorgaenge
  erfolgeLaden({
    wheat: 100,
    potato: 100,
    corn: 100,
    egg: 100,
    fruit: 100
  });

  // Gebaeudevoraussetzungen fuer Hofstufe 3
  //setGebaeudeStufe("huehnerstall", 2);
  setGebaeudeStufe("obstgarten", 1);

  // Testwerte speichern
  speichereSpiel();

  console.log(
    "Testvoraussetzungen fuer Hofstufe 2 und 3 erfuellt."
  );
};

// Entwicklertest: Hofstufe setzen
window.testHofstufe = function(stufe) {
  if (setHofstufe(stufe)) {
    speichereSpiel();
    console.log("Test-Hofstufe:", stufe);
  }
};
