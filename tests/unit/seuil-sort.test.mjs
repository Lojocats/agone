import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { seuilSort } from "../../module/helpers/seuil-sort.mjs";

describe("Seuil d'un sort", () => {
  test("sort simple : seuil de base", () => {
    assert.equal(seuilSort({ seuilBase: 10 }), 10);
  });

  test("augmentation ajoutée au seuil de base", () => {
    assert.equal(seuilSort({ seuilBase: 10, seuilBonus: 5 }), 15);
  });

  test("improvisé : seuil doublé", () => {
    assert.equal(seuilSort({ seuilBase: 10, impro: true }), 20);
  });

  test("improvisé augmenté : multiplicateur d'abord, puis augmentation", () => {
    assert.equal(seuilSort({ seuilBase: 10, seuilBonus: 5, impro: true }), 25);
  });

  test("instantané augmenté : multiplicateur d'abord, puis augmentation", () => {
    assert.equal(seuilSort({ seuilBase: 10, seuilBonus: 5, instantane: true }), 25);
  });

  test("instantané et improvisé augmenté : × 2 × 2, puis augmentation", () => {
    assert.equal(seuilSort({ seuilBase: 10, seuilBonus: 5, instantane: true, impro: true }), 45);
  });
});
