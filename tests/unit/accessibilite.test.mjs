/**
 * Accessibilité : étiquettes des champs, alternatives textuelles, éléments cliquables au clavier,
 * contraste des textes dorés.
 */
import { fichier } from "./foundry-stubs.mjs";
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";

const racine = fileURLToPath(fichier(""));
const lire = chemin => readFileSync(join(racine, chemin), "utf8").replace(/^\uFEFF/, "");
function fichiers(dossier, ext) {
  const out = [];
  (function parcourir(d) {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) parcourir(p);
      else if (p.endsWith(ext)) out.push(p);
    }
  })(join(racine, dossier));
  return out;
}
const templates = fichiers("templates", ".hbs").map(p => ({ nom: relative(racine, p).replaceAll("\\", "/"), src: readFileSync(p, "utf8") }));
const ligne = (src, i) => src.slice(0, i).split("\n").length;
const NATIFS = /^(button|input|select|textarea|a)$/;

describe("Accessibilité : templates", () => {
  test("chaque champ de saisie a un nom accessible (aria-label, aria-labelledby, title ou <label> englobant)", () => {
    const manquants = [];
    for (const { nom, src } of templates) {
      const labels = [...src.matchAll(/<label\b[\s\S]*?<\/label>/g)].map(m => [m.index, m.index + m[0].length]);
      for (const m of src.matchAll(/<(input|select|textarea)\b[^>]*>/g)) {
        const tag = m[0];
        if (/type="(hidden|button|submit)"/.test(tag)) continue;
        if (/aria-label|aria-labelledby|title=/.test(tag)) continue;
        if (labels.some(([a, b]) => a <= m.index && m.index < b)) continue;
        manquants.push(`${nom}:${ligne(src, m.index)} ${tag.slice(0, 80)}`);
      }
    }
    assert.deepEqual(manquants, [], "champs sans nom accessible");
  });

  test("pas de id= ni for= statiques sur les champs (ids dupliqués entre fiches)", () => {
    const fautifs = [];
    for (const { nom, src } of templates) {
      for (const m of src.matchAll(/<(input|select|textarea|label)\b[^>]*>/g)) {
        if (/\s(id|for)="/.test(m[0])) fautifs.push(`${nom}:${ligne(src, m.index)} ${m[0].slice(0, 80)}`);
      }
    }
    assert.deepEqual(fautifs, []);
  });

  test("chaque <img> a un attribut alt", () => {
    const fautifs = [];
    for (const { nom, src } of templates) {
      for (const m of src.matchAll(/<img\b[^>]*>/g)) {
        if (!/\salt=/.test(m[0])) fautifs.push(`${nom}:${ligne(src, m.index)}`);
      }
    }
    assert.deepEqual(fautifs, []);
  });

  test("tout élément non natif portant data-action a role=\"button\" et tabindex", () => {
    const fautifs = [];
    for (const { nom, src } of templates) {
      for (const m of src.matchAll(/<(\w+)\b[^>]*\sdata-action=[^>]*>/g)) {
        if (NATIFS.test(m[1])) continue;
        if (!/role="button"/.test(m[0]) || !/tabindex=/.test(m[0])) fautifs.push(`${nom}:${ligne(src, m.index)} ${m[0].slice(0, 80)}`);
      }
    }
    assert.deepEqual(fautifs, []);
  });

  test("tout role=\"button\" sur un élément non natif a un tabindex", () => {
    const fautifs = [];
    for (const { nom, src } of templates) {
      for (const m of src.matchAll(/<(\w+)\b[^>]*\srole="button"[^>]*>/g)) {
        if (NATIFS.test(m[1])) continue;
        if (!/tabindex=/.test(m[0])) fautifs.push(`${nom}:${ligne(src, m.index)} ${m[0].slice(0, 80)}`);
      }
    }
    assert.deepEqual(fautifs, []);
  });
});

describe("Accessibilité : contraste des textes dorés", () => {
  const luminance = hex => {
    const [r, g, b] = hex.replace("#", "").match(/../g).map(h => {
      const c = parseInt(h, 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };

  test("le jeton --agone-txt-or est défini dans la section sombre de base.css", () => {
    const bloc = lire("css/base.css").match(/body\.agone-dark\s*\{([^}]*)\}/)?.[1];
    assert.ok(bloc, "section body.agone-dark introuvable");
    assert.match(bloc, /--agone-txt-or:\s*#[0-9a-f]{6}/i);
  });

  const REGLES = [
    ["css/attributes.css", /\.agone \.carac-aspect-label\s*\{([^}]*)\}/],
    ["css/controls.css", /\.agone \.item-create\s*\{([^}]*)\}/],
    ["css/controls.css", /\.agone \.na-apprendre-btn\s*\{([^}]*)\}/],
    ["css/magic.css", /\.agone \.danseur-pot-emp\s*\{([^}]*)\}/],
    ["css/browsers.css", /\.agone-browser \.browser-perso-effets\s*\{([^}]*)\}/],
    ["css/magic.css", /\.agone \.desc-bascule\[aria-expanded="true"\]\s*\{([^}]*)\}/],
  ];
  for (const [fic, re] of REGLES) {
    test(`${fic} ${re.source.slice(0, 28)} : color utilise var(--agone-txt-or, #7a5a00)`, () => {
      const bloc = lire(fic).match(re)?.[1];
      assert.ok(bloc, `règle introuvable dans ${fic}`);
      assert.match(bloc, /(^|[\s;])color:\s*var\(--agone-txt-or,\s*#7a5a00\)/);
    });
  }

  test("#7a5a00 sur le fond crème #f4e8c1 : contraste WCAG AA (≥ 4.5:1)", () => {
    assert.ok(contraste("#7a5a00", "#f4e8c1") >= 4.5, `contraste ${contraste("#7a5a00", "#f4e8c1").toFixed(2)}`);
  });
});
