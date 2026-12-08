/**
 * Calcul pur du seuil d'un sort. Aucune dépendance à Foundry : testable en unitaire.
 *
 * Les multiplicateurs (instantané × 2, improvisé × 2) s'appliquent au seuil de base ;
 * l'augmentation du seuil s'ajoute ensuite, sans être multipliée.
 *
 * @param {object} p
 * @param {number} p.seuilBase              Seuil de base du sort
 * @param {number} [p.seuilBonus=0]         Augmentation du seuil choisie par le lanceur
 * @param {boolean} [p.instantane=false]    Sort instantané : seuil de base × 2
 * @param {boolean} [p.impro=false]         Sort improvisé : seuil de base × 2
 * @returns {number}
 */
export function seuilSort({ seuilBase, seuilBonus = 0, instantane = false, impro = false } = {}) {
  const multiplicateur = (instantane ? 2 : 1) * (impro ? 2 : 1);
  return (seuilBase ?? 0) * multiplicateur + seuilBonus;
}
