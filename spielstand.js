// Landleben - Spielstandverwaltung

const SPEICHER_KEY = "landleben_spielstand_v1";

export function spielstandSpeichern(daten) {
  try {
    localStorage.setItem(
      SPEICHER_KEY,
      JSON.stringify(daten)
    );

    return true;

  } catch (error) {
    console.error("Spielstand konnte nicht gespeichert werden:", error);
    return false;
  }
}

export function spielstandLaden() {
  try {
    const daten = localStorage.getItem(SPEICHER_KEY);

    if (!daten) return null;

    return JSON.parse(daten);

  } catch (error) {
    console.error("Spielstand konnte nicht geladen werden:", error);
    return null;
  }
}
// Gespeicherten Spielstand loeschen
export function spielstandLoeschen() {
  try {
    localStorage.removeItem("landleben_spielstand_v1");
    return true;
  } catch (error) {
    console.error(
      "Spielstand konnte nicht geloescht werden:",
      error
    );
    return false;
  }
}