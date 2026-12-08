/**
 * Taille du texte des fenêtres Agone (fiches, navigateurs, calendrier…), en %.
 * Réglage client `tailleTexte` : appliqué par un zoom du contenu des fenêtres (polices en px).
 */
export const TAILLE_TEXTE = { min: 80, max: 150, pas: 10, defaut: 100 };

/**
 * Taille suivante : `sens` 1 l'augmente d'un pas, -1 la diminue, 0 revient à la taille par défaut.
 * Une taille invalide vaut la taille par défaut ; le résultat reste dans les bornes.
 */
export function tailleTexteSuivante(actuelle, sens) {
  const { min, max, pas, defaut } = TAILLE_TEXTE;
  if (!sens) return defaut;
  const base = actuelle !== undefined && actuelle !== null && Number.isFinite(Number(actuelle)) ? Number(actuelle) : defaut;
  return Math.min(max, Math.max(min, base + Math.sign(sens) * pas));
}
