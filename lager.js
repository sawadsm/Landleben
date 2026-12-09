// Universelles Lager fuer Landleben

export const lager = {};

export function einlagern(produkt, menge) {
  if (!produkt || menge <= 0) return;

  lager[produkt] = (lager[produkt] || 0) + menge;
}

export function bestand(produkt) {
  return lager[produkt] || 0;
}

export function entnehmen(produkt, menge) {
  if (bestand(produkt) < menge || menge <= 0) {
    return false;
  }

  lager[produkt] -= menge;
  return true;
}

export function alleBestaende() {
  return { ...lager };
}