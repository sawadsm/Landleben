import { ausbauDaten } from "./ausbau.js";

// ========================================
// LANDLEBEN - KAUFMENUE
// ========================================

let traktorStufe = 1;
// Kaufabwicklung wird vom Spiel bereitgestellt
let kaufFunktion = null;

export function getTraktorStufe() {
  return traktorStufe;
}

export function initShop(kaufen) {
  kaufFunktion = kaufen;

  const shopDialog = document.getElementById("shopDialog");
  const hauptmenue = shopDialog.querySelector(".cropOptions");

  const tractorShop = document.getElementById("tractorShop");
  const closeShop = document.getElementById("closeShop");
  const backToShop = document.getElementById("backToShop");
  const buyButton = document.getElementById("buyTractorUpgrade");
// Traktorverbesserung kaufen
buyButton.addEventListener("click", () => {

  const naechsteStufe = traktorStufe + 1;
  const traktor = ausbauDaten.traktor;

  if (naechsteStufe > traktor.maxStufe) return;

  const daten = traktor.stufen[naechsteStufe];

  // Kauf nur bei erfolgreicher Bezahlung
  if (!kaufFunktion || !kaufFunktion(daten.preis)) return;

traktorStufe = naechsteStufe;

// Kaufmenue vollstaendig schliessen
zurueck();
shopDialog.style.display = "none";

// Erfolgsmeldung anzeigen
document.getElementById("message").textContent =
  `🚜 Traktor erfolgreich auf Stufe ${traktorStufe} verbessert!`;
});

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
  // TRAKTORANZEIGE AKTUALISIEREN
  // ========================================

  function aktualisiereTraktorAnzeige() {

    const traktor = ausbauDaten.traktor;
    const naechsteStufe = traktorStufe + 1;

    document.getElementById("tractorCurrentLevel").textContent =
      `Aktuelle Stufe: ${traktorStufe} ⭐`;

    // Maximale Stufe erreicht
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
  // KATEGORIE OEFFNEN
  // ========================================

  function oeffneKategorie(kategorie) {

    if (!kategorien[kategorie]) return;

    if (kategorie === "tractor") {

      aktualisiereTraktorAnzeige();

      hauptmenue.style.display = "none";
      tractorShop.style.display = "block";
      closeShop.style.display = "none";

    } else {

      console.log(
        "Kategorie wird vorbereitet:",
        kategorien[kategorie]
      );

    }
  }

  // ========================================
  // ZURUECK ZUM HAUPTMENUE
  // ========================================

  function zurueck() {

    tractorShop.style.display = "none";
    hauptmenue.style.display = "flex";
    closeShop.style.display = "block";
  }

  // Kategorien verbinden
  shopDialog.querySelectorAll("[data-shop]").forEach(button => {

    button.addEventListener("click", () => {
      oeffneKategorie(button.dataset.shop);
    });

  });

  backToShop.addEventListener("click", zurueck);

  // Beim Schliessen Ausgangsansicht wiederherstellen
  closeShop.addEventListener("click", zurueck);
}