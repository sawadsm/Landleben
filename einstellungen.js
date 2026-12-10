// ========================================
// LANDLEBEN - EINSTELLUNGEN
// ========================================

import { spielstandLoeschen } from "./spielstand.js";

export function initEinstellungen() {

  const settingsButton =
    document.getElementById("settingsButton");

  const settingsDialog =
    document.getElementById("settingsDialog");

  const resetDialog =
    document.getElementById("resetConfirmDialog");

  const newGameButton =
    document.getElementById("newGameButton");

  const closeSettings =
    document.getElementById("closeSettings");

  const confirmNewGame =
    document.getElementById("confirmNewGame");

  const cancelNewGame =
    document.getElementById("cancelNewGame");

  // Einstellungen oeffnen
  settingsButton.addEventListener("click", () => {
    settingsDialog.style.display = "flex";
  });

  // Einstellungen schliessen
  closeSettings.addEventListener("click", () => {
    settingsDialog.style.display = "none";
  });

  // Sicherheitsabfrage oeffnen
  newGameButton.addEventListener("click", () => {
    settingsDialog.style.display = "none";
    resetDialog.style.display = "flex";
  });

  // Neustart abbrechen
  cancelNewGame.addEventListener("click", () => {
    resetDialog.style.display = "none";
    settingsDialog.style.display = "flex";
  });

  // Neues Spiel bestaetigen
  confirmNewGame.addEventListener("click", () => {

    const geloescht = spielstandLoeschen();

    if (!geloescht) {
      alert("Spielstand konnte nicht geloescht werden.");
      return;
    }

    // Spiel komplett neu starten
    window.location.reload();
  });
}