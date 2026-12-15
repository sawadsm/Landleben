import {
  ausbauDaten,
  getHofstufe,
  getGebaeudeStufe
} from "./ausbau.js";

import { erfolgAnzahl } from "./erfolge.js";

import {
  istBaustelleAktiv,
  starteBaustelle,
  getBaustelle,
  beendeBaustelle
} from "./baustellen.js";

import {
  vorgangsZeiten,
  zeigeFortschritt
} from "./fortschritt.js";

// ========================================
// LANDLEBEN - KAUFMENUE
// ========================================

let traktorStufe = 1;
let kaufFunktion = null;

export function getTraktorStufe() {
  return traktorStufe;
}
// Traktorstufe nach abgeschlossenem Ausbau setzen
export function setTraktorStufe(stufe) {

  if (
    !Number.isInteger(stufe) ||
    stufe < 1 ||
    stufe > ausbauDaten.traktor.maxStufe
  ) {
    return false;
  }

  traktorStufe = stufe;
  return true;
}

export function initShop(kaufen, getCoins) {

  kaufFunktion = kaufen;

  const shopDialog = document.getElementById("shopDialog");
  const hauptmenue = shopDialog.querySelector(".cropOptions");

  const tractorShop = document.getElementById("tractorShop");
  const farmShop = document.getElementById("farmShop");

  // Hühnerstall-Kaufmenü
const chickenShop = document.getElementById("chickenShop");
const buyChickenButton = document.getElementById("buyChickenUpgrade");
const backFromChicken = document.getElementById("backFromChicken");

  // Acker-Untermenue
const fieldShop = document.getElementById("fieldShop");
const backFromField = document.getElementById("backFromField");

  const closeShop = document.getElementById("closeShop");
  const backToShop = document.getElementById("backToShop");
  const backFromFarm = document.getElementById("backFromFarm");

  const buyButton = document.getElementById("buyTractorUpgrade");
  const buyFarmButton = document.getElementById("buyFarmUpgrade");
  
  // Kaufbutton fuer den Ackerausbau
const buyFieldButton = document.getElementById("buyFieldUpgrade");

  // Kaufkategorien
  const kategorien = {
    field: "Acker",
    farm: "Hof",
    storage: "Lager",
    tractor: "Traktor",
    chicken: "Hühnerstall",
    cow: "Kuhstall"
  };

  // ========================================
  // TRAKTORANZEIGE
  // ========================================

  function aktualisiereTraktorAnzeige() {

    const traktor = ausbauDaten.traktor;
    const naechsteStufe = traktorStufe + 1;
    // Pruefen, ob bereits ein Traktorausbau laeuft
if (istBaustelleAktiv("traktor")) {

  document.getElementById("tractorNextLevel").textContent =
    "🚜 Traktor wird verbessert ...";

  document.getElementById("tractorUpgradePrice").textContent =
    "Ausbau läuft";

  buyButton.textContent = "⏳ Bitte warten";
  buyButton.disabled = true;

  return;
}

    document.getElementById("tractorCurrentLevel").textContent =
      `Aktuelle Stufe: ${traktorStufe} ⭐`;

    if (naechsteStufe > traktor.maxStufe) {

      document.getElementById("tractorNextLevel").textContent =
        "Maximale Stufe erreicht!";

      document.getElementById("tractorUpgradePrice").textContent =
        "Alle Verbesserungen freigeschaltet.";

      buyButton.textContent = "✅ Vollständig verbessert";
      buyButton.disabled = true;

      return;
    }

    const naechste = traktor.stufen[naechsteStufe];

    document.getElementById("tractorNextLevel").textContent =
      `Nächste Stufe: ${naechsteStufe} ⭐`;

// Muenzen wie beim Hof anzeigen
const vorhandeneMuenzen = getCoins();
const benoetigteMuenzen = naechste.preis;

const preisAnzeige =
  document.getElementById("tractorUpgradePrice");

preisAnzeige.textContent = "🪙 Münzen: ";

const zahlen = document.createElement("span");

zahlen.textContent =
  `${vorhandeneMuenzen.toLocaleString("de-DE")}/${benoetigteMuenzen.toLocaleString("de-DE")}`;

zahlen.style.color =
 vorhandeneMuenzen >= benoetigteMuenzen + 10
 ? "#222222"
 : "#c62828";

zahlen.style.fontWeight = "bold";

preisAnzeige.appendChild(zahlen);

// Benoetigte Hofstufe entspricht der naechsten Traktorstufe
const benoetigteHofstufe = naechsteStufe;
const hofstufeErreicht =
  getHofstufe() >= benoetigteHofstufe;

// Hofstufen-Voraussetzung anzeigen
const hofAnzeige = document.createElement("div");

hofAnzeige.textContent =
  `🏡 Hofstufe: ${getHofstufe()}/${benoetigteHofstufe}`;

hofAnzeige.style.color =
  hofstufeErreicht ? "#222222" : "#c62828";

hofAnzeige.style.fontWeight = "bold";
hofAnzeige.style.marginTop = "8px";

// Alte Anzeige entfernen, damit nichts doppelt erscheint
document.getElementById("tractorFarmRequirement")?.remove();

hofAnzeige.id = "tractorFarmRequirement";
preisAnzeige.after(hofAnzeige);

// Ausbau nur bei erfuellten Voraussetzungen
const alleErfuellt =
  vorhandeneMuenzen >= benoetigteMuenzen + 10 &&
  hofstufeErreicht;


buyButton.disabled = !alleErfuellt;

buyButton.textContent = alleErfuellt
  ? "🚜 Traktor verbessern"
  : "🔒 Voraussetzungen fehlen";

  }

  // ========================================
  // HOF-FORTSCHRITT
  // ========================================

  // ========================================
// HOF-FORTSCHRITT ANZEIGEN
// ========================================

// ========================================
// ACKER-FORTSCHRITT ANZEIGEN
// ========================================

function aktualisiereAckerAnzeige() {

  const aktuelleStufe = getGebaeudeStufe("acker");
  const acker = ausbauDaten.acker;
  const naechsteStufe = aktuelleStufe + 1;

  const kaufButton = document.getElementById("buyFieldUpgrade");

  document.getElementById("fieldCurrentLevel").textContent =
    `Aktuelle Stufe: ${aktuelleStufe}`;

  // Maximale Stufe erreicht
  if (naechsteStufe > acker.maxStufe) {

    document.getElementById("fieldUpgradePrice").textContent =
      "Alle Ackerflächen freigeschaltet.";

    document.getElementById("fieldRequiredFarm").textContent = "";

    kaufButton.textContent = "✅ Maximale Stufe erreicht";
    kaufButton.disabled = true;
    return;
  }

  const daten = acker.stufen[naechsteStufe];

  const muenzen = getCoins();
  const genugMuenzen = muenzen >= daten.preis + 10;
  const hofstufe = getHofstufe();
  const hofErfuellt = hofstufe >= daten.hofstufe;

  // Zahlen getrennt von Bezeichnungen darstellen
  function setzeAnzeige(id, bezeichnung, vorhanden, benoetigt, erfuellt) {

    const element = document.getElementById(id);
    element.replaceChildren();

    const name = document.createElement("span");
    name.textContent = `${bezeichnung}: `;
    name.style.color = "#254c34";

    const zahlen = document.createElement("span");
    zahlen.textContent = `${vorhanden}/${benoetigt}`;
    zahlen.style.color = erfuellt ? "#222222" : "#c62828";
    zahlen.style.fontWeight = "bold";

    element.append(name, zahlen);
  }

  setzeAnzeige(
    "fieldUpgradePrice",
    "🪙 Münzen",
    muenzen.toLocaleString("de-DE"),
    daten.preis.toLocaleString("de-DE"),
    genugMuenzen
  );

  setzeAnzeige(
    "fieldRequiredFarm",
    "🏡 Hofstufe",
    hofstufe,
    daten.hofstufe,
    hofErfuellt
  );

  const alleErfuellt = genugMuenzen && hofErfuellt;

  kaufButton.disabled = !alleErfuellt;
  kaufButton.textContent = alleErfuellt
    ? "🌾 Acker erweitern"
    : "🔒 Voraussetzungen fehlen";
}


function aktualisiereHofAnzeige() {

  const hofStufe = getHofstufe();
  const hof = ausbauDaten.hof;

  const naechsteStufe = hofStufe + 1;

  const anzeige =
    document.getElementById("farmRequirements");

  const kaufButton =
    document.getElementById("buyFarmUpgrade");

  const stufenAnzeige =
    document.getElementById("farmCurrentLevel");

  anzeige.replaceChildren();

  stufenAnzeige.textContent =
    `Aktuelle Hofstufe: ${hofStufe}`;

  // Maximale Hofstufe pruefen
  const maxStufe = Math.max(
    ...Object.keys(hof.stufen).map(Number)
  );

  if (naechsteStufe > maxStufe) {

    const meldung = document.createElement("p");

    meldung.textContent =
      "🏆 Dein Hof ist vollständig ausgebaut!";

    anzeige.appendChild(meldung);

    kaufButton.textContent =
      "✅ Maximale Hofstufe erreicht";

    kaufButton.disabled = true;

    return;
  }

  const daten = hof.stufen[naechsteStufe];

  const namen = {
    wheat: "🌾 Weizen",
    potato: "🥔 Kartoffeln",
    corn: "🌽 Mais",
    egg: "🥚 Eier",
    fruit: "🍎 Obst"
  };

  let alleErfuellt = true;

  // ========================================
  // EINHEITLICHE ANZEIGEZEILE
  // ========================================

  function zeigeVoraussetzung(
    bezeichnung,
    vorhanden,
    benoetigt,
    erfuellt
  ) {

    const zeile = document.createElement("p");

    const name = document.createElement("span");

    name.textContent = `${bezeichnung}: `;
    name.style.color = "#254c34";

    const zahlen = document.createElement("span");

    zahlen.textContent =
      `${vorhanden}/${benoetigt}`;

    zahlen.style.color =
      erfuellt ? "#222222" : "#c62828";

    zahlen.style.fontWeight = "bold";

    zeile.append(name, zahlen);

    anzeige.appendChild(zeile);

    if (!erfuellt) {
      alleErfuellt = false;
    }
  }

  // ========================================
  // MUENZEN
  // ========================================

  const muenzen = getCoins();
zeigeVoraussetzung(
 "🪙 Münzen",
 muenzen.toLocaleString("de-DE"),
 daten.preis.toLocaleString("de-DE"),
 muenzen >= daten.preis + 10
);

  // ========================================
  // ERFOLGREICHE ERNTEN
  // ========================================

  for (const [produkt, benoetigt] of Object.entries(
    daten.voraussetzungen
  )) {

    if (!(produkt in namen)) continue;

    const vorhanden = erfolgAnzahl(produkt);

    zeigeVoraussetzung(
      namen[produkt],
      vorhanden,
      benoetigt,
      vorhanden >= benoetigt
    );
  }

  // ========================================
// GEBAEUDEVORAUSSETZUNGEN
// ========================================

const gebaeudeNamen = {
  huehnerstallStufe: {
    name: "🐔 Hühnerstall",
    key: "huehnerstall"
  },
  obstgartenStufe: {
    name: "🍎 Obstgarten",
    key: "obstgarten"
  }
};

// Gebaeudestufen pruefen
for (const [schluessel, benoetigt] of Object.entries(
  daten.voraussetzungen
)) {

  const gebaeude = gebaeudeNamen[schluessel];

  if (!gebaeude) continue;

  const vorhanden = getGebaeudeStufe(gebaeude.key);

  zeigeVoraussetzung(
    gebaeude.name,
    vorhanden,
    benoetigt,
    vorhanden >= benoetigt
  );
}
  // ========================================
  // KAUFBUTTON
  // ========================================

  // ========================================
// HOFKAUF FREIGEBEN
// ========================================

// Waehrend eines Ausbaus keinen zweiten Kauf erlauben
if (istBaustelleAktiv("hof")) {
  kaufButton.disabled = true;
  kaufButton.textContent = "⏳ Hof wird verbessert ...";
  return;
}

// Kauf nur bei erfuellten Voraussetzungen erlauben
kaufButton.disabled = !alleErfuellt;

kaufButton.textContent = alleErfuellt
  ? `🏡 Hof verbessern (${daten.preis.toLocaleString("de-DE")} 🪙)`
  : "🔒 Voraussetzungen fehlen";
}

// ========================================
// HUEHNERSTALL-KAUFANZEIGE
// ========================================
function aktualisiereHuehnerstallAnzeige() {

  const stufe = getGebaeudeStufe("huehnerstall");
  const naechsteStufe = stufe + 1;
  const daten = ausbauDaten.huehnerstall;

  document.getElementById("chickenCurrentLevel").textContent =
    `Aktuelle Stufe: ${stufe} ⭐`;

  // Laufende Baustelle
  if (istBaustelleAktiv("huehnerstall")) {
    buyChickenButton.disabled = true;
    buyChickenButton.textContent = "⏳ Bau läuft";
    return;
  }

  // Maximale Stufe erreicht
  if (naechsteStufe > daten.maxStufe) {
    buyChickenButton.disabled = true;
    buyChickenButton.textContent = "✅ Maximale Stufe erreicht";
    return;
  }

  const ausbau = daten.stufen[naechsteStufe];

  // Noch nicht festgelegte Ausbaukosten
  if (!Number.isFinite(ausbau.preis)) {
    buyChickenButton.disabled = true;
    buyChickenButton.textContent = "🔒 Noch nicht verfügbar";
    return;
  }

  const muenzen = getCoins();
  const hofstufe = getHofstufe();

  const genugMuenzen = muenzen >= ausbau.preis + 10;
  const hofErfuellt = hofstufe >= ausbau.hofstufe;

  function setzeAnzeige(id, bezeichnung, vorhanden, benoetigt, erfuellt) {
    const element = document.getElementById(id);
    element.replaceChildren();

    const name = document.createElement("span");
    name.textContent = `${bezeichnung}: `;

    const zahlen = document.createElement("span");
    zahlen.textContent = `${vorhanden}/${benoetigt}`;
    zahlen.style.color = erfuellt ? "#222222" : "#c62828";
    zahlen.style.fontWeight = "bold";

    element.append(name, zahlen);
  }

  setzeAnzeige(
    "chickenUpgradePrice",
    "🪙 Münzen",
    muenzen.toLocaleString("de-DE"),
    ausbau.preis.toLocaleString("de-DE"),
    genugMuenzen
  );

  setzeAnzeige(
    "chickenRequiredFarm",
    "🏡 Hofstufe",
    hofstufe,
    ausbau.hofstufe,
    hofErfuellt
  );

  const alleErfuellt = genugMuenzen && hofErfuellt;

  buyChickenButton.disabled = !alleErfuellt;

  buyChickenButton.textContent = alleErfuellt
    ? (stufe === 0 ? "🐔 Hühnerstall bauen" : "🐔 Hühnerstall verbessern")
    : "🔒 Voraussetzungen fehlen";
}

  // ========================================
  // KATEGORIEN OEFFNEN
  // ========================================

  function oeffneKategorie(kategorie) {

    // Acker-Untermenue oeffnen
if (kategorie === "field") {
  aktualisiereAckerAnzeige();

  hauptmenue.style.display = "none";
  fieldShop.style.display = "block";
  closeShop.style.display = "none";

  return;
}

    if (!kategorien[kategorie]) return;

    if (kategorie === "farm") {

      aktualisiereHofAnzeige();

      hauptmenue.style.display = "none";
      farmShop.style.display = "block";
      closeShop.style.display = "none";

      return;
    }

    if (kategorie === "tractor") {

      aktualisiereTraktorAnzeige();

      hauptmenue.style.display = "none";
      tractorShop.style.display = "block";
      closeShop.style.display = "none";

      return;
    }
    // ========================================
// HUEHNERSTALL-KAUFMENUE OEFFNEN
// ========================================
if (kategorie === "chicken") {
  aktualisiereHuehnerstallAnzeige();

  hauptmenue.style.display = "none";
  chickenShop.style.display = "block";
  closeShop.style.display = "none";

  return;
}

    console.log(
      "Kategorie wird vorbereitet:",
      kategorien[kategorie]
    );
  }

  // ========================================
  // ZURUECK
  // ========================================

  function zurueck() {

    tractorShop.style.display = "none";
    farmShop.style.display = "none";
    fieldShop.style.display = "none";
chickenShop.style.display = "none";
    hauptmenue.style.display = "flex";
    closeShop.style.display = "block";
  }

// ========================================
// HUEHNERSTALL - ZURUECK
// ========================================
backFromChicken.addEventListener("click", zurueck);

// ========================================
// TRAKTORVERBESSERUNG STARTEN
// ========================================

// ========================================
// TRAKTORVERBESSERUNG STARTEN
// ========================================

buyButton.addEventListener("click", () => {

  const naechsteStufe = traktorStufe + 1;
  const traktor = ausbauDaten.traktor;

  // Maximale Stufe pruefen
  if (naechsteStufe > traktor.maxStufe) return;

  // Doppelten Ausbau verhindern
  if (istBaustelleAktiv("traktor")) return;

  const daten = traktor.stufen[naechsteStufe];

  // ========================================
// HOFSTUFE FUER TRAKTORAUSBAU PRUEFEN
// ========================================
const benoetigteHofstufe = naechsteStufe;

if (getHofstufe() < benoetigteHofstufe) {

  document.getElementById("message").textContent =
    `🏡 Erst Hofstufe ${benoetigteHofstufe} erreichen!`;

  return;
}

  // Aktuelles Guthaben pruefen
  if (!getCoins || getCoins() < daten.preis) {
    document.getElementById("message").textContent =
      "🪙 Nicht genug Münzen!";
    return;
  }

  // Baustelle starten
  const gestartet = starteBaustelle(
    "traktor",
    vorgangsZeiten.traktorVerbessern
  );

  if (!gestartet) return;

  // Kaufpreis sofort abbuchen
  if (!kaufFunktion || !kaufFunktion(daten.preis, "tractor")) {
    // Baustellenstart rueckgaengig machen
    beendeBaustelle("traktor");
    return;
  }

  // Baustelle und Muenzen gemeinsam speichern
  window.dispatchEvent(
    new Event("landlife:speichern")
  );

  const baustelle = getBaustelle("traktor");

  // Kaufmenue schliessen
  zurueck();
  shopDialog.style.display = "none";

  // Fortschrittsfenster anzeigen
  zeigeFortschritt(
    "🚜 Traktor wird verbessert ...",
    baustelle.start,
    baustelle.ende
  );

  document.getElementById("message").textContent =
    "🚜 Traktorverbesserung gestartet!";
});

// ========================================
// HUEHNERSTALL - BAUZEIT
// ========================================
function getHuehnerstallBauzeit() {
  const stufe = getGebaeudeStufe("huehnerstall");

  return stufe === 0
    ? vorgangsZeiten.gebaeudeBauen
    : vorgangsZeiten.gebaeudeVerbessern;
}

// ========================================
// HUEHNERSTALL BAUEN UND VERBESSERN
// ========================================
buyChickenButton.addEventListener("click", () => {

  const stufe = getGebaeudeStufe("huehnerstall");
  const naechsteStufe = stufe + 1;
  const stall = ausbauDaten.huehnerstall;

  if (naechsteStufe > stall.maxStufe) return;
  if (istBaustelleAktiv("huehnerstall")) return;

  const daten = stall.stufen[naechsteStufe];

  // Nicht festgelegte Ausbaupreise sperren
  if (!Number.isFinite(daten.preis)) return;

  // Hofstufe pruefen
  if (getHofstufe() < daten.hofstufe) {
    document.getElementById("message").textContent =
      `🏡 Erst Hofstufe ${daten.hofstufe} erreichen!`;
    return;
  }

  // 10 Muenzen Reserve
  if (getCoins() < daten.preis + 10) {
    document.getElementById("message").textContent =
      "🪙 Nicht genug Münzen inklusive Reserve!";
    return;
  }

  // Baustelle starten
  const gestartet = starteBaustelle(
    "huehnerstall",
    getHuehnerstallBauzeit()
  );

  if (!gestartet) return;

  // Kaufpreis abbuchen
  if (!kaufFunktion ||
      !kaufFunktion(daten.preis, "chicken")) {

    beendeBaustelle("huehnerstall");
    return;
  }

  // Baustelle und Muenzen speichern
  window.dispatchEvent(
    new Event("landlife:speichern")
  );

  const baustelle = getBaustelle("huehnerstall");

  // Kaufmenue schliessen
  zurueck();
  shopDialog.style.display = "none";

  // Fortschrittsfenster anzeigen
  zeigeFortschritt(
    "🐔 Hühnerstall wird gebaut ...",
    baustelle.start,
    baustelle.ende
  );

  document.getElementById("message").textContent =
    "🐔 Hühnerstallbau gestartet!";
});

  // ========================================
  // BUTTONS VERBINDEN
  // ========================================

  shopDialog.querySelectorAll("[data-shop]").forEach(button => {

    button.addEventListener("click", () => {
      oeffneKategorie(button.dataset.shop);
    });

  });

  // ========================================
// HOFAUSBAU STARTEN
// ========================================

buyFarmButton.addEventListener("click", () => {

  const hofStufe = getHofstufe();
  const naechsteStufe = hofStufe + 1;
  const hof = ausbauDaten.hof;

  if (naechsteStufe > hof.maxStufe) return;
  if (istBaustelleAktiv("hof")) return;

  const daten = hof.stufen[naechsteStufe];

  // Erntevoraussetzungen pruefen
  const produkte = ["wheat", "potato", "corn", "egg", "fruit"];

  for (const [produkt, benoetigt] of Object.entries(
    daten.voraussetzungen
  )) {
    if (
      produkte.includes(produkt) &&
      erfolgAnzahl(produkt) < benoetigt
    ) {
      aktualisiereHofAnzeige();
      return;
    }
  }

  // Gebaeudevoraussetzungen pruefen
  if (
    daten.voraussetzungen.huehnerstallStufe &&
    getGebaeudeStufe("huehnerstall") <
      daten.voraussetzungen.huehnerstallStufe
  ) return;

  if (
    daten.voraussetzungen.obstgartenStufe &&
    getGebaeudeStufe("obstgarten") <
      daten.voraussetzungen.obstgartenStufe
  ) return;

  // Guthaben pruefen
  if (!getCoins || getCoins() < daten.preis) {
    document.getElementById("message").textContent =
      "🪙 Nicht genug Münzen!";
    return;
  }

  // Baustelle starten
  const gestartet = starteBaustelle(
    "hof",
    vorgangsZeiten.hofVerbessern
  );

  if (!gestartet) return;

  // Kaufpreis sofort abbuchen
  if (!kaufFunktion || !kaufFunktion(daten.preis, "farm")) {
    beendeBaustelle("hof");
    return;
  }

  // Spielstand sofort sichern
  window.dispatchEvent(new Event("landlife:speichern"));

  const baustelle = getBaustelle("hof");

  // Kaufmenue schliessen
  zurueck();
  shopDialog.style.display = "none";

  // Fortschrittsfenster anzeigen
  zeigeFortschritt(
    "🏗️ Hof wird verbessert ...",
    baustelle.start,
    baustelle.ende
  );
});

// ========================================
// ACKERAUSBAU STARTEN
// ========================================

buyFieldButton.addEventListener("click", () => {

  const aktuelleStufe = getGebaeudeStufe("acker");
  const naechsteStufe = aktuelleStufe + 1;
  const acker = ausbauDaten.acker;

  // Maximale Stufe pruefen
  if (naechsteStufe > acker.maxStufe) return;

  // Doppelten Ausbau verhindern
  if (istBaustelleAktiv("acker")) return;

  const daten = acker.stufen[naechsteStufe];

  // Hofstufe pruefen
  if (getHofstufe() < daten.hofstufe) {
    aktualisiereAckerAnzeige();
    return;
  }

  // Guthaben pruefen
  if (!getCoins || getCoins() < daten.preis) {
    document.getElementById("message").textContent =
      "🪙 Nicht genug Münzen!";
    return;
  }

  // Ausbau starten
  const gestartet = starteBaustelle(
    "acker",
    vorgangsZeiten.gebaeudeVerbessern
  );

  if (!gestartet) return;

  // Kaufpreis sofort abbuchen
  if (!kaufFunktion || !kaufFunktion(daten.preis, "field")) {
    beendeBaustelle("acker");
    return;
  }

  // Spielstand sofort sichern
  window.dispatchEvent(new Event("landlife:speichern"));

  const baustelle = getBaustelle("acker");

  // Kaufmenue schliessen
  zurueck();
  shopDialog.style.display = "none";

  // Fortschrittsfenster anzeigen
  zeigeFortschritt(
    "🌾 Acker wird erweitert ...",
    baustelle.start,
    baustelle.ende
  );
});

  backToShop.addEventListener("click", zurueck);
  backFromFarm.addEventListener("click", zurueck);
  // ========================================
// ACKERAUSBAU STARTEN
// ========================================

buyFieldButton.addEventListener("click", () => {

  const aktuelleStufe = getGebaeudeStufe("acker");
  const naechsteStufe = aktuelleStufe + 1;
  const acker = ausbauDaten.acker;

  // Maximale Stufe pruefen
  if (naechsteStufe > acker.maxStufe) return;

  // Kein doppelter Ausbau
  if (istBaustelleAktiv("acker")) return;

  const daten = acker.stufen[naechsteStufe];

  // Hofstufe pruefen
  if (getHofstufe() < daten.hofstufe) {
    aktualisiereAckerAnzeige();
    return;
  }

  // Muenzen pruefen
  if (!getCoins || getCoins() < daten.preis) {
    document.getElementById("message").textContent =
      "🪙 Nicht genug Münzen!";
    return;
  }

  // Baustelle starten
  const gestartet = starteBaustelle(
    "acker",
    vorgangsZeiten.gebaeudeVerbessern
  );

  if (!gestartet) return;

  // Kaufpreis sofort abbuchen
  if (!kaufFunktion || !kaufFunktion(daten.preis, "field")) {
    beendeBaustelle("acker");
    return;
  }

  // Ausbau sofort speichern
  window.dispatchEvent(new Event("landlife:speichern"));

  const baustelle = getBaustelle("acker");

  // Kaufmenue schliessen
  zurueck();
  shopDialog.style.display = "none";

  // Fortschrittsfenster anzeigen
  zeigeFortschritt(
    "🌾 Acker wird erweitert ...",
    baustelle.start,
    baustelle.ende
  );
});
  backFromField.addEventListener("click", zurueck);
  closeShop.addEventListener("click", zurueck);
}