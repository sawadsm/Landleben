// ========================================
// LANDLEBEN - KAUFMENUE
// ========================================

export function initShop() {

  const shopDialog = document.getElementById("shopDialog");
  const hauptmenue = shopDialog.querySelector(".cropOptions");

  const tractorShop = document.getElementById("tractorShop");
  const closeShop = document.getElementById("closeShop");
  const backToShop = document.getElementById("backToShop");

  // Kaufkategorien
  const kategorien = {
    field: "Acker",
    farm: "Hof",
    storage: "Lager",
    tractor: "Traktor",
    chicken: "Hühnerstall",
    cow: "Kuhstall"
  };

  // Untermenue oeffnen
  function oeffneKategorie(kategorie) {

    if (!kategorien[kategorie]) return;

    if (kategorie === "tractor") {

      hauptmenue.style.display = "none";
      tractorShop.style.display = "block";
      closeShop.style.display = "none";

    } else {

      // Weitere Kategorien folgen spaeter
      console.log("Kategorie:", kategorien[kategorie]);

    }
  }

  // Hauptmenue wieder anzeigen
  function zurueck() {

    tractorShop.style.display = "none";
    hauptmenue.style.display = "flex";
    closeShop.style.display = "block";
  }

  // Kategorie-Buttons verbinden
  shopDialog.querySelectorAll("[data-shop]").forEach(button => {

    button.addEventListener("click", () => {
      oeffneKategorie(button.dataset.shop);
    });

  });

  // Zurueck-Button
  backToShop.addEventListener("click", zurueck);

  // Beim Schliessen Ausgangsansicht herstellen
  closeShop.addEventListener("click", zurueck);

}