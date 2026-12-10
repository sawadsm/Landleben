import {
  ausbauDaten,
  getHofstufe,
  getGebaeudeStufe
} from "./ausbau.js";
import { erfolgAnzahl } from "./erfolge.js";

// ========================================
// LANDLEBEN - KAUFMENUE
// ========================================

let traktorStufe = 1;
let kaufFunktion = null;

export function getTraktorStufe() {
  return traktorStufe;
}

export function initShop(kaufen, getCoins) {

  kaufFunktion = kaufen;

  const shopDialog = document.getElementById("shopDialog");
  const hauptmenue = shopDialog.querySelector(".cropOptions");

  const tractorShop = document.getElementById("tractorShop");
  const farmShop = document.getElementById("farmShop");

  const closeShop = document.getElementById("closeShop");
  const backToShop = document.getElementById("backToShop");
  const backFromFarm = document.getElementById("backFromFarm");

  const buyButton = document.getElementById("buyTractorUpgrade");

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

    document.getElementById("tractorUpgradePrice").textContent =
      `Preis: ${naechste.preis.toLocaleString("de-DE")} 🪙`;

    buyButton.textContent = "⬆️ Verbessern";
    buyButton.disabled = false;
  }

  // ========================================
  // HOF-FORTSCHRITT
  // ========================================

  // ========================================
// HOF-FORTSCHRITT ANZEIGEN
// ========================================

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
    muenzen >= daten.preis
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

  // Die Kaufabwicklung wird erst im naechsten
  // Schritt aktiviert.
  kaufButton.disabled = true;

  kaufButton.textContent = alleErfuellt
    ? "🏡 Hof verbessern"
    : "🔒 Voraussetzungen fehlen";
}

  // ========================================
  // KATEGORIEN OEFFNEN
  // ========================================

  function oeffneKategorie(kategorie) {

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

    hauptmenue.style.display = "flex";
    closeShop.style.display = "block";
  }

  // ========================================
  // TRAKTOR KAUFEN
  // ========================================

  buyButton.addEventListener("click", () => {

    const naechsteStufe = traktorStufe + 1;
    const traktor = ausbauDaten.traktor;

    if (naechsteStufe > traktor.maxStufe) return;

    const daten = traktor.stufen[naechsteStufe];

    if (!kaufFunktion || !kaufFunktion(daten.preis)) return;

    traktorStufe = naechsteStufe;

    zurueck();
    shopDialog.style.display = "none";

    document.getElementById("message").textContent =
      `🚜 Traktor erfolgreich auf Stufe ${traktorStufe} verbessert!`;
  });

  // ========================================
  // BUTTONS VERBINDEN
  // ========================================

  shopDialog.querySelectorAll("[data-shop]").forEach(button => {

    button.addEventListener("click", () => {
      oeffneKategorie(button.dataset.shop);
    });

  });

  backToShop.addEventListener("click", zurueck);
  backFromFarm.addEventListener("click", zurueck);
  closeShop.addEventListener("click", zurueck);
}