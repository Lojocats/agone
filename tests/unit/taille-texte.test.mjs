import { fichier } from "./foundry-stubs.mjs";
import { test, describe } from "node:test";
import assert from "node:assert/strict";

const { TAILLE_TEXTE, tailleTexteSuivante } = await import(fichier("module/helpers/taille-texte.mjs"));

describe("Taille du texte des fenêtres Agone", () => {
  test("bornes et pas : 80 à 150 %, par 10, 100 par défaut", () => {
    assert.deepEqual(TAILLE_TEXTE, { min: 80, max: 150, pas: 10, defaut: 100 });
  });

  test("augmente et diminue d'un pas", () => {
    assert.equal(tailleTexteSuivante(100, 1), 110);
    assert.equal(tailleTexteSuivante(100, -1), 90);
  });

  test("reste dans les bornes", () => {
    assert.equal(tailleTexteSuivante(150, 1), 150);
    assert.equal(tailleTexteSuivante(80, -1), 80);
    assert.equal(tailleTexteSuivante(400, 1), 150);
  });

  test("sens 0 : retour à la taille par défaut ; valeur invalide : défaut", () => {
    assert.equal(tailleTexteSuivante(130, 0), 100);
    assert.equal(tailleTexteSuivante(undefined, 1), 110);
    assert.equal(tailleTexteSuivante("abc", -1), 90);
  });
});
