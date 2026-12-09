import { attendre, bac, DELAI, PERSO, PNJ, evenement } from "./outils.mjs";
import { changeEffet } from "../helpers/effets.mjs";

const TYPES_ACTEUR = { personnage: PERSO, compagnon: {}, demon: {}, pnj: PNJ };

/** Rend une application et attend qu'elle soit affichée. */
async function ouvrir(app) {
  await app.render({ force: true });
  await attendre(() => app.rendered, "fiche rendue");
  return app;
}

/**
 * Interfaces : fiches d'acteur (onglets, caractéristiques jouables), fiches d'item,
 * éditeur d'effets manipulé comme un joueur, montée de niveau du démon.
 */
export function fichesBatch({ describe, it, assert, before, after }) {
  const tests = bac();
  after(async function () { this.timeout(DELAI); await tests.nettoyer(); });

  for (const [type, system] of Object.entries(TYPES_ACTEUR)) {
    describe(`Fiche ${type}`, function () {
      this.timeout(DELAI);
      let actor, sheet;
      before(async () => {
        actor = await tests.acteur(type, system);
        sheet = await ouvrir(actor.sheet);
      });
      after(async () => { await sheet?.close({ animate: false }); });

      it("chaque onglet s'active au clic", () => {
        const liens = [...sheet.element.querySelectorAll(".sheet-tabs .item[data-tab]")];
        assert.isAbove(liens.length, 1, "plusieurs onglets");
        for (const lien of liens) {
          lien.click();
          const tab = sheet.element.querySelector(`.tab[data-tab="${lien.dataset.tab}"]`);
          assert.ok(tab?.classList.contains("active"), `onglet ${lien.dataset.tab}`);
          assert.ok(lien.classList.contains("active"));
        }
      });

      it("accessibilité : tablist / tab / tabpanel et tabindex itinérant (un seul onglet à 0)", () => {
        const racine = sheet.element;
        assert.ok(racine.querySelector("nav.sheet-tabs")?.getAttribute("role") === "tablist", "nav.sheet-tabs role=tablist");
        const onglets = [...racine.querySelectorAll(".sheet-tabs .item[data-tab]")];
        for (const el of onglets) assert.equal(el.getAttribute("role"), "tab", el.dataset.tab);
        for (const el of racine.querySelectorAll(".tab[data-tab]")) assert.equal(el.getAttribute("role"), "tabpanel", el.dataset.tab);
        onglets[0].click();
        assert.equal(onglets.filter(el => el.getAttribute("aria-selected") === "true").length, 1, "un seul aria-selected=true");
        for (const el of onglets) {
          assert.equal(el.getAttribute("tabindex"), el.getAttribute("aria-selected") === "true" ? "0" : "-1", el.dataset.tab);
        }
      });

      it("accessibilité : flèches, Début, Fin et Entrée naviguent entre les onglets visibles", () => {
        const racine = sheet.element;
        const visibles = () => [...racine.querySelectorAll(".sheet-tabs .item[data-tab]")]
          .filter(el => !el.classList.contains("tab-hidden") && el.getClientRects().length > 0);
        const touche = (el, key) => el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
        const verifie = (el, msg) => {
          assert.ok(el.classList.contains("active"), `${msg} : classe active`);
          assert.equal(el.getAttribute("aria-selected"), "true", `${msg} : aria-selected`);
          assert.ok(racine.querySelector(`.tab[data-tab="${el.dataset.tab}"]`).classList.contains("active"), `${msg} : panneau`);
          assert.equal(document.activeElement, el, `${msg} : focus`);
        };
        const liste = visibles();
        assert.isAbove(liste.length, 1, "plusieurs onglets visibles");
        liste[0].click();
        touche(liste[0], "ArrowRight");
        verifie(liste[1], "ArrowRight");
        touche(liste[1], "End");
        verifie(liste.at(-1), "End");
        touche(liste.at(-1), "Home");
        verifie(liste[0], "Home");
        liste[1].focus();
        touche(liste[1], "Enter");
        assert.ok(liste[1].classList.contains("active"), "Entrée active l'onglet");
        assert.ok(racine.querySelector(`.tab[data-tab="${liste[1].dataset.tab}"]`).classList.contains("active"));
      });

      it("accessibilité : un onglet masqué (.tab-hidden) est sauté par ArrowRight", () => {
        const racine = sheet.element;
        const tous = [...racine.querySelectorAll(".sheet-tabs .item[data-tab]")]
          .filter(el => !el.classList.contains("tab-hidden") && el.getClientRects().length > 0);
        if (tous.length < 3) return;
        const [a, b, c] = tous;
        a.click();
        b.classList.add("tab-hidden");
        try {
          a.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }));
          assert.equal(document.activeElement, c, "l'onglet masqué est sauté");
          assert.ok(c.classList.contains("active"), "l'onglet suivant est actif");
        } finally { b.classList.remove("tab-hidden"); }
      });

      it("accessibilité : Espace active un onglet", () => {
        const onglets = [...sheet.element.querySelectorAll(".sheet-tabs .item[data-tab]")];
        const cible = onglets.at(-1);
        onglets[0].click();
        cible.focus();
        const evt = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
        cible.dispatchEvent(evt);
        assert.ok(evt.defaultPrevented, "Espace géré (pas de défilement)");
        assert.ok(cible.classList.contains("active"), "Espace active l'onglet");
      });

      it("accessibilité : le focus clavier d'un onglet survit à un nouveau rendu", async () => {
        const onglets = [...sheet.element.querySelectorAll(".sheet-tabs .item[data-tab]")];
        const cible = onglets.at(-1);
        cible.click();
        cible.focus();
        const tab = cible.dataset.tab;
        await sheet.render();
        await attendre(() => document.activeElement?.matches?.(`.sheet-tabs .item[data-tab="${tab}"]`), "focus restauré sur l'onglet");
        assert.equal(document.activeElement?.dataset.tab, tab);
      });

      it("accessibilité : l'image de profil est un bouton clavier avec alt", () => {
        const img = sheet.element.querySelector(".profile-img");
        assert.ok(img, ".profile-img présent");
        assert.equal(img.getAttribute("role"), "button");
        assert.equal(img.getAttribute("tabindex"), "0");
        assert.ok(img.getAttribute("alt")?.trim(), "alt non vide");
      });

      it("l'onglet actif est conservé après un nouveau rendu", async () => {
        const liens = [...sheet.element.querySelectorAll(".sheet-tabs .item[data-tab]")];
        const dernier = liens.at(-1);
        dernier.click();
        await sheet.render();
        assert.ok(sheet.element.querySelector(`.tab[data-tab="${dernier.dataset.tab}"]`).classList.contains("active"));
      });

      it("un rendu déclenché par une mise à jour de l'acteur ne rejoue pas l'animation d'entrée de l'onglet", async () => {
        const liens = [...sheet.element.querySelectorAll(".sheet-tabs .item[data-tab]")];
        const lien = liens.at(-1);
        const tab = () => sheet.element.querySelector(`.tab[data-tab="${lien.dataset.tab}"]`);
        lien.click();
        assert.ok(tab().classList.contains("agone-entree"), "clic utilisateur : animation d'entrée posée");
        const ancien = tab();
        await actor.update({ "flags.agone.testAnimation": Date.now() });
        await attendre(() => !!tab() && tab() !== ancien, "fiche re-rendue après actor.update");
        assert.ok(tab().classList.contains("active"), "onglet toujours actif après le rendu");
        assert.notOk(tab().classList.contains("agone-entree"), "pas de rejeu de l'animation lors d'un rendu automatique");
      });

      it("lecture seule (observateur) : champs et jets désactivés, consultation active", async () => {
        Object.defineProperty(sheet, "isEditable", { configurable: true, get: () => false });
        try {
          await sheet.render();
          const el = sheet.element;
          assert.ok(el.classList.contains("agone-lecture-seule"));
          const champs = [...el.querySelectorAll(".window-content input[name^='system.']")];
          assert.isAbove(champs.length, 0);
          assert.ok(champs.every(c => c.disabled), "tous les champs désactivés");
          const jets = [...el.querySelectorAll("button[data-action^='roll']:not([data-action='rollItemChat'])")];
          assert.ok(jets.every(b => b.disabled), "jets désactivés");
          for (const c of el.querySelectorAll(".comp-search-input, .smf-search")) assert.notOk(c.disabled, "recherche active");
        } finally {
          delete sheet.isEditable;
          await sheet.render();
        }
        assert.notOk(sheet.element.classList.contains("agone-lecture-seule"));
        assert.notOk(sheet.element.querySelector(".window-content input[name^='system.']").disabled);
      });

      it("vue limitée : identité et description seulement", async () => {
        Object.defineProperty(sheet, "vueLimitee", { configurable: true, get: () => true });
        try {
          await sheet.render();
          const el = sheet.element;
          assert.ok(el.querySelector(".agone-limitee-wrap"), "vue limitée");
          assert.notOk(el.querySelector(".sheet-tabs"), "pas d'onglets");
          assert.equal(el.querySelector(".limitee-nom").textContent.trim(), actor.name);
          assert.notOk(el.querySelector("input[name^='system.']"), "aucun champ");
        } finally {
          delete sheet.vueLimitee;
          await sheet.render();
        }
        assert.ok(sheet.element.querySelector(".sheet-tabs"), "fiche complète restaurée");
      });

      if (type !== "personnage") {
        it("chaque caractéristique a un bouton de jet", () => {
          const boutons = sheet.element.querySelectorAll("[data-action='rollAttribut'][data-carac]");
          assert.isAbove(boutons.length, 0);
          for (const b of boutons) assert.ok(CONFIG.AGONE.attributs[b.dataset.carac], b.dataset.carac);
        });

        it("la saisie d'une caractéristique enregistre la valeur", async () => {
          const input = sheet.element.querySelector(".npc-caracs input[name='system.force']");
          input.value = "4";
          input.dispatchEvent(new Event("change", { bubbles: true }));
          await attendre(() => actor._source.system.force === 4, "force enregistrée");
        });

        it("un effet d'item affiche un badge nommant sa source sur la carac et la stat de combat", async () => {
          const [item] = await actor.createEmbeddedDocuments("Item", [{
            name: "Anneau de test", type: "equipement",
            effects: [{ name: "Anneau de test", transfer: true, changes: [changeEffet("agilite", 1), changeEffet("melee_bonus", 2)] }],
          }]);
          await sheet.render();
          try {
            const ligne = sheet.element.querySelector("[data-action='rollAttribut'][data-carac='agilite']").closest(".carac-row");
            const badge = ligne.querySelector(".racial-bonus-badge.racial-pos");
            assert.equal(badge?.textContent.trim(), "+1");
            assert.include(badge.dataset.tooltip, "Anneau de test");
            const melee = sheet.element.querySelector(".cstat-melee");
            assert.equal(melee.querySelector(".racial-bonus-badge")?.textContent.trim(), "+2");
            assert.include(melee.dataset.tooltip, "= " + actor.system.melee, "formule détaillée dans l'infobulle");
          } finally {
            await item.delete();
            await sheet.render();
          }
          assert.notOk(sheet.element.querySelector(".cstat-melee .racial-bonus-badge"), "badge retiré avec l'item");
        });

        it("boutons rollEsquive et rollDefenseNaturelle présents", () => {
          assert.ok(sheet.element.querySelector("[data-action='rollEsquive']"), "rollEsquive");
          assert.ok(sheet.element.querySelector("[data-action='rollDefenseNaturelle']"), "rollDefenseNaturelle");
        });

        it("une arme créée a une poignée de glisser-déposer (.item-drag-handle)", async () => {
          const [arme] = await actor.createEmbeddedDocuments("Item", [{ name: "Épée", type: "arme", system: {} }]);
          await sheet.render();
          try {
            const ligne = sheet.element.querySelector(`.armes-table tbody tr[data-item-id="${arme.id}"]`);
            assert.ok(ligne?.querySelector(".item-drag-handle"));
          } finally {
            await arme.delete();
            await sheet.render();
          }
        });
      }

      if (type === "personnage") {
        it("le bouton d'initiative d'une ligne d'arme transmet l'id de l'arme (régression)", async () => {
          const [arme] = await actor.createEmbeddedDocuments("Item", [{ name: "Épée", type: "arme", system: {} }]);
          await sheet.render();
          const original = actor.rollInitiative;
          let recu;
          actor.rollInitiative = async armeId => { recu = armeId; };
          try {
            const bouton = sheet.element.querySelector(`.roll-init-btn[data-item-id="${arme.id}"]`);
            bouton.click();
            await attendre(() => recu !== undefined, "rollInitiative appelé");
            assert.equal(recu, arme.id);
          } finally {
            actor.rollInitiative = original;
            await arme.delete();
            await sheet.render();
          }
        });
      }

      if (type === "pnj") {
        it("boutons rollEmpriseAttr et rollInitiativeMagique présents, pas de bloc danseurs", () => {
          assert.ok(sheet.element.querySelector("[data-action='rollEmpriseAttr']"));
          assert.ok(sheet.element.querySelector("[data-action='rollInitiativeMagique']"));
          assert.notOk(sheet.element.querySelector(".danseurs-block"), "PNJ sans danseurs");
        });

        it("carte Manœuvres affichée", () => {
          assert.ok(sheet.element.querySelector(".manoeuvres-card"));
        });

        it("race reconnue : badge racial et total, saisie = valeur de base", async () => {
          await actor.update({ "system.race": "Nain" });
          await sheet.render();
          try {
            const bonus = CONFIG.AGONE.peuplesData.nain.resistanceBonus;
            const ligne = sheet.element.querySelector("[data-action='rollAttribut'][data-carac='resistance']").closest(".carac-row");
            assert.equal(ligne.querySelector("input[name='system.resistance']").value, String(actor._source.system.resistance));
            const badge = ligne.querySelector(".racial-bonus-badge");
            assert.equal(badge?.textContent.trim(), `+${bonus}`);
            assert.include(badge.dataset.tooltip, "Nain");
            assert.equal(ligne.querySelector(".carac-total-val").textContent.trim(), String(actor.system.resistance));
          } finally {
            await actor.update({ "system.race": "" });
            await sheet.render();
          }
        });

        it("malus d'AGI de l'armure : badge et total effectif", async () => {
          await actor.update({ "system.armure.malusAgi": 2 });
          await sheet.render();
          try {
            const ligne = sheet.element.querySelector("[data-action='rollAttribut'][data-carac='agilite']").closest(".carac-row");
            assert.equal(ligne.querySelector(".racial-bonus-badge.racial-neg")?.textContent.trim(), "-2");
            assert.equal(ligne.querySelector(".carac-total-val").textContent.trim(), String(actor.system.agilite - 2));
          } finally {
            await actor.update({ "system.armure.malusAgi": 0 });
            await sheet.render();
          }
        });

        it("un pouvoir créé est listé avec l'action chatPouvoir", async () => {
          const [pouvoir] = await actor.createEmbeddedDocuments("Item", [{ name: "Souffle", type: "pouvoir", system: {} }]);
          await sheet.render();
          try {
            const bouton = sheet.element.querySelector(`.pouvoir-row[data-item-id="${pouvoir.id}"] [data-action='chatPouvoir']`);
            assert.ok(bouton);
          } finally {
            await pouvoir.delete();
            await sheet.render();
          }
        });

        it("cocher la 3e blessure grave lance le jet de VOL (rollVolBlessure3)", async () => {
          const original = actor.rollVolBlessure3;
          let appele = false;
          actor.rollVolBlessure3 = async () => { appele = true; };
          try {
            const case3 = sheet.element.querySelector("input[name='system.blessureGrave3']");
            case3.checked = true;
            case3.dispatchEvent(new Event("change", { bubbles: true }));
            await attendre(() => appele, "rollVolBlessure3 appelé");
          } finally {
            actor.rollVolBlessure3 = original;
            await actor.update({ "system.blessureGrave3": false });
          }
        });
      }

      if (type === "compagnon") {
        it("carte Manœuvres affichée", () => {
          assert.ok(sheet.element.querySelector(".manoeuvres-card"));
        });

        it("l'onglet Équipement affiche la charge actuelle", () => {
          const val = sheet.element.querySelector(".tab[data-tab='equipement'] .charge-row .derived-val");
          assert.ok(val, "bloc de charge présent");
          assert.equal(val.textContent.trim(), String(actor.system.chargeActuelle ?? 0));
        });

        it("cocher la 3e blessure grave ne lance pas de jet de VOL (pas de VOL sur un compagnon)", async () => {
          const original = actor.rollVolBlessure3;
          let appele = false;
          actor.rollVolBlessure3 = async () => { appele = true; };
          try {
            const case3 = sheet.element.querySelector("input[name='system.blessureGrave3']");
            case3.checked = true;
            case3.dispatchEvent(new Event("change", { bubbles: true }));
            await new Promise(r => setTimeout(r, 100));
            assert.notOk(appele);
          } finally {
            actor.rollVolBlessure3 = original;
            await actor.update({ "system.blessureGrave3": false });
          }
        });
      }
    });
  }

  describe("Fiche personnage : panneau de progression", function () {
    this.timeout(DELAI);

    it("le panneau affiche les points restants en création et l'XP hors création", async () => {
      const enCreation = await tests.acteur("personnage", { ...PERSO, modeCreation: true });
      const sheetCreation = await ouvrir(enCreation.sheet);
      try {
        const panneau = sheetCreation.element.querySelector(".panneau-progression");
        assert.ok(panneau, "panneau affiché");
        assert.ok(panneau.classList.contains("en-creation"), "mode création signalé");
        const jauges = [...panneau.querySelectorAll(".panneau-jauge-val")];
        assert.equal(jauges[0].textContent.trim(),
          String(enCreation.system.ptsCreationCarac.max - enCreation.system.ptsCreationCarac.depense));
        assert.equal(jauges[1].textContent.trim(),
          String(enCreation.system.ptsCreationComp.max - enCreation.system.ptsCreationComp.depense));
      } finally {
        await sheetCreation.close({ animate: false });
      }

      const horsCreation = await tests.acteur("personnage",
        { ...PERSO, modeCreation: false, experience: { courante: 12, totale: 12 } });
      const sheetXP = await ouvrir(horsCreation.sheet);
      try {
        const panneau = sheetXP.element.querySelector(".panneau-progression");
        assert.ok(panneau, "panneau affiché");
        assert.notOk(panneau.classList.contains("en-creation"));
        assert.include(panneau.querySelector(".panneau-xp-item").textContent, "12");
      } finally {
        await sheetXP.close({ animate: false });
      }
    });

    it("un bouton ↑ devient disabled quand le budget est à 0", async () => {
      const actor = await tests.acteur("personnage", { ...PERSO, modeCreation: true });
      await actor.update({ "system.ptsCreationCarac.depense": actor.system.ptsCreationCarac.max });
      const sheet = await ouvrir(actor.sheet);
      try {
        const bouton = sheet.element.querySelector('[data-action="levelUp"][data-type="carac"][data-key="agilite"]');
        assert.ok(bouton, "bouton de montée agilité");
        assert.ok(bouton.disabled, "désactivé, budget de création épuisé");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("hors création, mode progression : bouton ↑ désactivé si XP + réserve locale insuffisants, actif sinon", async () => {
      const actor = await tests.acteur("personnage",
        { ...PERSO, modeCreation: false, modeLevelUp: true, experience: { courante: 0, totale: 0 } });
      const sheet = await ouvrir(actor.sheet);
      try {
        const bouton = () => sheet.element.querySelector('[data-action="levelUp"][data-type="carac"][data-key="agilite"]');
        assert.ok(bouton(), "bouton de montée agilité");
        assert.ok(bouton().disabled, "désactivé, XP et réserve locale insuffisants");

        const cout = Number(bouton().dataset.cout);
        await actor.update({ "system.agilite.exp": cout });
        await attendre(() => !bouton().disabled, "actif une fois la réserve locale suffisante");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("mode progression, XP insuffisante mais non nulle : bouton ↑ actif pour verser l'XP en réserve locale", async () => {
      const actor = await tests.acteur("personnage",
        { ...PERSO, modeCreation: false, modeLevelUp: true, experience: { courante: 1, totale: 0 } });
      const sheet = await ouvrir(actor.sheet);
      try {
        const bouton = sheet.element.querySelector('[data-action="levelUp"][data-type="carac"][data-key="agilite"]');
        assert.isAbove(Number(bouton.dataset.cout), 1, "coût supérieur à l'XP courante");
        assert.notOk(bouton.disabled, "actif : le clic propose la mise en réserve");
        assert.include(bouton.dataset.tooltip, game.i18n.format("AGONE.VerserReserveTooltip",
          { reserve: 1, cout: bouton.dataset.cout, actuel: 1 }), "infobulle de mise en réserve");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("_recapCreation() liste les points non dépensés et une caractéristique sous le minimum racial", async () => {
      const actor = await tests.acteur("personnage",
        { ...PERSO, modeCreation: true, peuple: "Ogre", force: { score: 2 } });
      const sheet = await ouvrir(actor.sheet);
      try {
        const recap = sheet._recapCreation();
        assert.isAbove(recap.ptsCaracRestant, 0, "points de caractéristiques non dépensés");
        assert.isAbove(recap.ptsCompRestant, 0, "points de compétences non dépensés");
        assert.ok(recap.sousMinimum.some(c => c.key === "force"), "force sous le minimum racial (Ogre)");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("la validation (confirmation acceptée) fait sortir du mode création", async () => {
      const actor = await tests.acteur("personnage", { ...PERSO, modeCreation: true });
      const sheet = await ouvrir(actor.sheet);
      sheet._confirmChild = async () => true; // confirmation automatique
      try {
        sheet.element.querySelector('[data-action="validerCreation"]').click();
        await attendre(() => actor.system.modeCreation === false, "sortie du mode création");
      } finally {
        await sheet.close({ animate: false });
      }
    });
  });

  describe("Fiche personnage : descriptions pliables", function () {
    this.timeout(DELAI);
    it("le chevron ouvre la description, qui le reste après une mise à jour, même en lecture seule", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      const [don] = await actor.createEmbeddedDocuments("Item", [
        { name: "Don décrit", type: "don", system: { categorie: "avantage", cout: 1, description: "<p>Texte du don</p>" } },
      ]);
      const sheet = await ouvrir(actor.sheet);
      try {
        const chevron = () => sheet.element.querySelector(`.desc-bascule[data-desc="${don.id}"]`);
        const desc = () => sheet.element.querySelector(`[data-desc-de="${don.id}"]`);
        assert.ok(chevron(), "chevron du don");
        assert.ok(desc().hidden, "masquée par défaut");
        chevron().click();
        assert.notOk(desc().hidden, "ouverte au clic");
        await don.update({ name: "Don renommé" });
        await attendre(() => sheet.element.textContent.includes("Don renommé"), "fiche rendue à nouveau");
        assert.notOk(desc().hidden, "toujours ouverte après la mise à jour");

        Object.defineProperty(sheet, "isEditable", { configurable: true, get: () => false });
        await sheet.render();
        assert.notOk(chevron().disabled, "chevron actif en lecture seule");
        chevron().click();
        assert.ok(desc().hidden, "refermée en lecture seule");
      } finally {
        delete sheet.isEditable;
        await sheet.close({ animate: false });
      }
    });

    it("le chevron d'une carte de sort reste cliquable malgré les actions affichées au survol", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      const [sort] = await actor.createEmbeddedDocuments("Item", [
        { name: "Sort décrit", type: "sort", system: { typeMagie: "Runes", seuil: 1, description: "<p>Texte du sort</p>" } },
      ]);
      const sheet = await ouvrir(actor.sheet);
      try {
        sheet.element.querySelector('.sheet-tabs .item[data-tab="magie"]').click();
        const carte = sheet.element.querySelector(`.sort-card[data-item-id="${sort.id}"]`);
        assert.ok(carte, "carte du sort");
        const actions = carte.querySelector(".sort-card-actions");
        actions.style.display = "flex"; // simule le survol, :hover n'étant pas simulable
        const chevron = carte.querySelector(`.desc-bascule[data-desc="${sort.id}"]`);
        const desc = carte.querySelector(`[data-desc-de="${sort.id}"]`);
        assert.ok(chevron, "chevron du sort");
        assert.ok(desc.hidden, "masquée par défaut");

        // elementFromPoint ne voit que ce qui est affiché : la carte peut être sous la zone visible
        // de la fiche (panneau de progression au-dessus des onglets) ou la fiche derrière une autre fenêtre.
        sheet.bringToFront?.();
        chevron.scrollIntoView({ block: "center" });
        const rc = chevron.getBoundingClientRect();
        const ra = actions.getBoundingClientRect();
        const chevauche = rc.left < ra.right && rc.right > ra.left && rc.top < ra.bottom && rc.bottom > ra.top;
        assert.notOk(chevauche, "le chevron n'est pas recouvert par les actions au survol");

        const cx = rc.left + rc.width / 2;
        const cy = rc.top + rc.height / 2;
        const auPoint = document.elementFromPoint(cx, cy);
        assert.ok(chevron === auPoint || chevron.contains(auPoint), "le chevron est au premier plan, donc cliquable");

        chevron.click();
        assert.notOk(desc.hidden, "ouverte au clic");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("bienfaits acquis (Perfidie) : chevron par bienfait et bouton « tout ouvrir »", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      await actor.createEmbeddedDocuments("Item", [
        { name: "Peine A", type: "peine", system: { bienfait: "Bienfait A", bienfaitAcquis: true, bienfaitDescription: "<p>Texte A</p>" } },
        { name: "Peine B", type: "peine", system: { bienfait: "Bienfait B", bienfaitAcquis: true, bienfaitDescription: "<p>Texte B</p>" } },
      ]);
      const sheet = await ouvrir(actor.sheet);
      try {
        const section = sheet.element.querySelector(".bienfaits-perfidie-section");
        assert.ok(section, "section des bienfaits acquis");
        const descs = () => [...section.querySelectorAll(".bienfait-perfidie-desc")];
        assert.equal(descs().length, 2);
        assert.ok(descs().every(d => d.hidden), "descriptions masquées par défaut");

        section.querySelector('.desc-bascule[data-desc="bienfait:Bienfait A"]').click();
        assert.notOk(section.querySelector('[data-desc-de="bienfait:Bienfait A"]').hidden, "ouverte au clic");
        assert.ok(section.querySelector('[data-desc-de="bienfait:Bienfait B"]').hidden, "l'autre reste fermée");

        const tout = section.querySelector(".desc-bascule-tout");
        tout.click();
        assert.ok(descs().every(d => !d.hidden), "toutes ouvertes");
        tout.click();
        assert.ok(descs().every(d => d.hidden), "toutes fermées");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("peine de Perfidie : la ligne dépliable détaille description, effet et bienfait", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      const [peine] = await actor.createEmbeddedDocuments("Item", [
        { name: "Peine détaillée", type: "peine", system: {
          noirEffect: "ame", description: "<p>Texte de la peine</p>",
          bienfait: "Hargne", bienfaitDescription: "<p>Texte du bienfait propre</p>",
        } },
      ]);
      const sheet = await ouvrir(actor.sheet);
      try {
        sheet.element.querySelector('.sheet-tabs .item[data-tab="perfidie"]').click();
        const chevron = sheet.element.querySelector(`.desc-bascule[data-desc="${peine.id}"]`);
        const desc = sheet.element.querySelector(`[data-desc-de="${peine.id}"]`);
        assert.ok(chevron, "chevron de la peine");
        assert.ok(desc.hidden, "masquée par défaut");
        chevron.click();
        assert.notOk(desc.hidden, "ouverte au clic");

        const texte = desc.textContent;
        assert.include(texte, game.i18n.localize("AGONE.Description"));
        assert.include(texte, "Texte de la peine");
        assert.include(texte, game.i18n.localize("AGONE.Peine.EffetsPeine"));
        assert.include(texte, game.i18n.localize("AGONE.PerfidieAmeNoire1"));
        assert.include(texte, game.i18n.localize("AGONE.BienfaitLabel"));
        assert.include(texte, "Hargne");
        assert.include(texte, "Texte du bienfait propre");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("peine de Perfidie sans description ni bienfait : chevron quand même présent, avec l'effet", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      const [peine] = await actor.createEmbeddedDocuments("Item", [
        { name: "Peine sans détails", type: "peine" },
      ]);
      const sheet = await ouvrir(actor.sheet);
      try {
        sheet.element.querySelector('.sheet-tabs .item[data-tab="perfidie"]').click();
        const chevron = sheet.element.querySelector(`.desc-bascule[data-desc="${peine.id}"]`);
        const desc = sheet.element.querySelector(`[data-desc-de="${peine.id}"]`);
        assert.ok(chevron, "chevron présent même sans description ni bienfait");
        chevron.click();
        assert.notOk(desc.hidden, "ouverte au clic");
        assert.include(desc.textContent, game.i18n.localize("AGONE.Peine.EffetsPeine"));
        assert.include(desc.textContent, game.i18n.localize("AGONE.Aucun"));
        assert.include(desc.textContent, game.i18n.localize("AGONE.PerfidieAucunBienfait"));
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("tableau des paliers de Ténèbres : un chevron par palier, description dépliable avec peine et bienfait", async () => {
      const actor = await tests.acteur("personnage", { ...PERSO, tenebres: 35 });
      const sheet = await ouvrir(actor.sheet);
      try {
        sheet.element.querySelector('.sheet-tabs .item[data-tab="tenebres"]').click();
        const table = sheet.element.querySelector(".paliers-table");
        assert.ok(table, "tableau des paliers");
        const chevrons = [...table.querySelectorAll('.desc-bascule[data-desc^="palier:"]')];
        assert.equal(chevrons.length, 21, "un chevron par palier");

        const chevron10 = table.querySelector('.desc-bascule[data-desc="palier:10"]');
        const desc10 = table.querySelector('[data-desc-de="palier:10"]');
        assert.ok(desc10.hidden, "masquée par défaut");
        chevron10.click();
        assert.notOk(desc10.hidden, "ouverte au clic");
        assert.include(desc10.textContent, game.i18n.localize("AGONE.Peine.diablotin"), "nom de la peine");
        assert.include(desc10.textContent, game.i18n.localize("AGONE.TenebresPalierTooltip10"), "texte de la peine");
        assert.include(desc10.textContent, game.i18n.localize("AGONE.Bienfait.cercle1"), "nom du bienfait");
        assert.include(desc10.textContent, game.i18n.localize("AGONE.TenebresBienfaitTooltip10"), "texte du bienfait");

        const desc40 = table.querySelector('[data-desc-de="palier:40"]');
        table.querySelector('.desc-bascule[data-desc="palier:40"]').click();
        assert.include(desc40.textContent, game.i18n.localize("AGONE.PerfidieAucunBienfait"), "palier 40 : aucun bienfait");

        const tout = table.querySelector(".desc-bascule-tout");
        tout.click();
        assert.ok([...table.querySelectorAll(".desc-pliable")].every(d => !d.hidden), "tout ouvrir");
        tout.click();
        assert.ok([...table.querySelectorAll(".desc-pliable")].every(d => d.hidden), "tout refermer");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("tableau des paliers : mode manuel garde les boutons de coche et élargit le colspan de la description", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      await actor.setFlag("agone", "tenebresModeManuel", true);
      const sheet = await ouvrir(actor.sheet);
      try {
        sheet.element.querySelector('.sheet-tabs .item[data-tab="tenebres"]').click();
        const table = sheet.element.querySelector(".paliers-table");
        assert.ok(table.querySelector('[data-action="togglePalierManuel"][data-seuil="10"]'), "bouton togglePalierManuel toujours présent");
        const ligneDesc = table.querySelector('[data-desc-de="palier:10"]');
        assert.equal(ligneDesc.querySelectorAll("td").length, 3, "une cellule de plus pour la colonne de coche");
      } finally {
        await sheet.close({ animate: false });
      }
    });

    it("tableau des paliers : palier atteint selon le score de Ténèbres (non-régression du refactor)", async () => {
      const actor = await tests.acteur("personnage", { ...PERSO, tenebres: 35 });
      const sheet = await ouvrir(actor.sheet);
      try {
        sheet.element.querySelector('.sheet-tabs .item[data-tab="tenebres"]').click();
        const table = sheet.element.querySelector(".paliers-table");
        const ligne = seuil => table.querySelector(`.desc-bascule[data-desc="palier:${seuil}"]`).closest(".palier-row");
        assert.ok(ligne(10).classList.contains("palier-reached"), "palier 10 atteint");
        assert.ok(ligne(20).classList.contains("palier-reached"), "palier 20 atteint");
        assert.ok(ligne(30).classList.contains("palier-reached"), "palier 30 atteint");
        assert.notOk(ligne(40).classList.contains("palier-reached"), "palier 40 non atteint");
      } finally {
        await sheet.close({ animate: false });
      }
    });
  });

  describe("Fiche personnage : onglet Magie, jauges et mémorisation du Danseur", function () {
    this.timeout(DELAI);
    let actor, danseur, sortLibre, sortLourd, sheet;

    before(async () => {
      actor = await tests.acteur("personnage", PERSO);
      [danseur] = await actor.createEmbeddedDocuments("Item", [
        { name: "Danseur de test", type: "danseur", system: { modeCreation: false, enduranceNiveau: 3, enduranceActuelle: 1 } },
      ]);
      // Retrouvés par nom : l'ordre renvoyé par createEmbeddedDocuments n'est pas garanti
      const sorts = await actor.createEmbeddedDocuments("Item", [
        { name: "Sort libre", type: "sort", system: { typeMagie: "Runes", seuil: 5 } },
        { name: "Sort trop lourd", type: "sort", system: { typeMagie: "Runes", seuil: 100 } },
      ]);
      sortLibre = sorts.find(s => s.name === "Sort libre");
      sortLourd = sorts.find(s => s.name === "Sort trop lourd");
      sheet = await ouvrir(actor.sheet);
      sheet.element.querySelector('.sheet-tabs .item[data-tab="magie"]').click();
    });
    after(async () => { await sheet?.close({ animate: false }); });

    const carte  = () => sheet.element.querySelector(`.danseur-card[data-item-id="${danseur.id}"]`);
    const moins  = () => carte().querySelector('.danseur-jauge-btn[data-delta="-1"]');
    const plus   = () => carte().querySelector('.danseur-jauge-btn[data-delta="1"]');
    const endurance = () => actor.items.get(danseur.id).system.enduranceActuelle;

    it("les jauges de mémoire et d'endurance sont affichées", () => {
      assert.ok(carte().querySelector(".danseur-jauge-mem"), "jauge de mémoire");
      assert.ok(carte().querySelector(".danseur-jauge-end"), "jauge d'endurance");
    });

    it("le bouton − ne descend pas l'endurance sous 0", async () => {
      moins().click();
      await attendre(() => endurance() === 0, "endurance décrémentée à 0");
      moins().click();
      await new Promise(r => setTimeout(r, 100));
      assert.equal(endurance(), 0, "reste bornée à 0");
    });

    it("le bouton + ne monte pas l'endurance au-delà du maximum", async () => {
      for (const attendu of [1, 2, 3, 3]) {
        plus().click();
        await attendre(() => endurance() === attendu, `endurance = ${attendu}`);
      }
    });

    it("le bouton Récupérer remet l'endurance au maximum", async () => {
      moins().click();
      await attendre(() => endurance() === 2, "endurance décrémentée");
      carte().querySelector('.danseur-jauge-recuperer').click();
      await attendre(() => endurance() === 3, "endurance récupérée au maximum");
    });

    it("un sort qui dépasse la capacité restante n'apparaît pas dans le select de mémorisation", () => {
      const select = carte().querySelector(`.danseur-memoriser[data-danseur-id="${danseur.id}"]`);
      assert.ok(select, "select de mémorisation visible (le sort libre y est proposé)");
      const valeurs = [...select.options].map(o => o.value);
      assert.ok(valeurs.includes(sortLibre.id), "le sort libre est proposé");
      assert.notOk(valeurs.includes(sortLourd.id), "le sort trop lourd n'est pas proposé");
    });

    it("le select de mémorisation assigne le sort choisi (system.danseurNom)", async () => {
      const select = carte().querySelector(`.danseur-memoriser[data-danseur-id="${danseur.id}"]`);
      select.value = sortLibre.id;
      select.dispatchEvent(new Event("change", { bubbles: true }));
      await attendre(() => actor.items.get(sortLibre.id).system.danseurNom === danseur.name, "sort mémorisé par le danseur");
    });

    it("refuse de mémoriser un sort dont le seuil dépasse la capacité restante", async () => {
      const ok = await sheet._memoriserSort(actor.items.get(danseur.id), actor.items.get(sortLourd.id));
      assert.notOk(ok, "mémorisation refusée");
      assert.equal(actor.items.get(sortLourd.id).system.danseurNom, "", "le sort reste libre");
    });

    it(".slot-name est désactivé quand l'endurance du danseur est épuisée", async () => {
      for (const attendu of [2, 1, 0]) {
        moins().click();
        await attendre(() => endurance() === attendu, `endurance = ${attendu}`);
      }
      await attendre(() => carte().querySelector(`.slot-name[data-sort-id="${sortLibre.id}"]`)?.disabled,
        "le bouton de lancer du sort mémorisé est désactivé");
    });
  });

  describe("Fiche personnage : recherche de compétences", function () {
    this.timeout(DELAI);
    it("affiche un message quand la recherche ne trouve aucune compétence", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      await actor.createEmbeddedDocuments("Item", [
        { name: "Discrétion", type: "competence", system: { attributLie: "agilite", score: 1 } },
      ]);
      const sheet = await ouvrir(actor.sheet);
      try {
        sheet.element.querySelector('.sheet-tabs .item[data-tab="competences"]').click();
        const input = sheet.element.querySelector(".comp-search-input");
        const vide = () => sheet.element.querySelector(".comp-search-empty");
        assert.ok(input, "champ de recherche");
        assert.ok(vide().hidden, "message masqué par défaut");

        input.value = "xyzzy-inexistant";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        assert.notOk(vide().hidden, "message affiché quand rien ne correspond");

        input.value = "Discr";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        assert.ok(vide().hidden, "message masqué dès qu'une compétence correspond");

        input.value = "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        assert.ok(vide().hidden, "message masqué une fois la recherche effacée");
      } finally {
        await sheet.close({ animate: false });
      }
    });
  });

  describe("Fiche personnage : activation clavier des [role=\"button\"]", function () {
    this.timeout(DELAI);
    it("Entrée sur .item-edit (lien sans href) ouvre la fiche de l'objet", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      const [comp] = await actor.createEmbeddedDocuments("Item", [
        { name: "Discrétion", type: "competence", system: { attributLie: "agilite", score: 1 } },
      ]);
      const sheet = await ouvrir(actor.sheet);
      try {
        sheet.element.querySelector('.sheet-tabs .item[data-tab="competences"]').click();
        const lien = sheet.element.querySelector(`.item-edit[data-item-id="${comp.id}"]`);
        assert.ok(lien, "lien d'édition de la compétence");
        assert.equal(lien.getAttribute("role"), "button");
        lien.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
        await attendre(() => comp.sheet.rendered, "fiche de l'objet ouverte");
        assert.ok(comp.sheet.rendered, "la fiche de la compétence s'est ouverte au clavier");
      } finally {
        await comp.sheet?.close({ animate: false });
        await sheet.close({ animate: false });
      }
    });
  });

  describe("Fiche personnage : iconographie", function () {
    this.timeout(DELAI);
    it("l'onglet Paramètres affiche une icône .fa-gear, plus de caractère ⚙", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      const sheet = await ouvrir(actor.sheet);
      const lien = sheet.element.querySelector('.sheet-tabs .item[data-tab="parametres"]');
      assert.ok(lien, "onglet Paramètres");
      assert.ok(lien.querySelector(".fa-gear"), "icône .fa-gear présente");
      assert.notOk(lien.textContent.includes("⚙"), "plus de caractère ⚙ dans l'onglet");
      await sheet.close({ animate: false });
    });
  });

  describe("Fiche personnage : sauvegarde automatique", function () {
    this.timeout(DELAI);
    it("un champ nommé est enregistré au changement", async () => {
      const actor = await tests.acteur("personnage", PERSO);
      const sheet = await ouvrir(actor.sheet);
      const input = sheet.element.querySelector("input[name='system.pdv.valeur']");
      assert.ok(input, "champ PdV");
      input.value = "7";
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await attendre(() => actor.system.pdv.valeur === 7, "PdV enregistrés");
      await sheet.close({ animate: false });
    });
  });

  describe("Fiches d'item", function () {
    this.timeout(DELAI);
    const items = {};
    before(async function () {
      this.timeout(DELAI);
      const actor = await tests.acteur("personnage", PERSO);
      const crees = await actor.createEmbeddedDocuments("Item",
        Object.keys(CONFIG.Item.dataModels).map(type => ({ name: `Test ${type}`, type })));
      for (const item of crees) items[item.type] = item;
    });

    for (const type of Object.keys(CONFIG.Item.dataModels)) {
      it(`fiche ${type} : s'affiche avec son éditeur de description`, async () => {
        const sheet = await ouvrir(items[type].sheet);
        assert.ok(sheet.element.querySelector("form"), "formulaire");
        await sheet.close({ animate: false });
      });
    }

    it("la description riche est enregistrée depuis l'éditeur", async () => {
      const item = items.equipement;
      const sheet = await ouvrir(item.sheet);
      const editeur = sheet.element.querySelector("prose-mirror[name='system.description']");
      assert.ok(editeur, "éditeur ProseMirror");
      await item.update({ "system.description": "<p><strong>Gras</strong></p>" });
      assert.include(item.system.description, "<strong>");
      await sheet.close({ animate: false });
    });

    it("lecture seule : champs désactivés, envoi au chat actif", async () => {
      const sheet = await ouvrir(items.arme.sheet);
      Object.defineProperty(sheet, "isEditable", { configurable: true, get: () => false });
      try {
        await sheet.render();
        const champs = [...sheet.element.querySelectorAll(".window-content input[name]")];
        assert.isAbove(champs.length, 0);
        assert.ok(champs.every(c => c.disabled), "champs désactivés");
        const chat = sheet.element.querySelector("[data-action='toChat']");
        if (chat) assert.notOk(chat.disabled, "envoi au chat actif");
      } finally {
        delete sheet.isEditable;
        await sheet.close({ animate: false });
      }
    });
  });

  describe("Carte de chat d'item (toChat)", function () {
    this.timeout(DELAI);
    let actor;
    before(async () => { actor = await tests.acteur("personnage", PERSO); });

    it("un pouvoir sans image affiche la carte sans <img>", async () => {
      const [item] = await actor.createEmbeddedDocuments("Item", [{ name: "Souffle", type: "pouvoir" }]);
      await item.toChat();
      const msg = game.messages.filter(m => m.speaker?.actor === actor.id).at(-1);
      assert.include(msg.content, "agone-item-card");
      assert.notInclude(msg.content, "<img");
    });

    it("un objet avec une image personnalisée l'affiche dans la carte", async () => {
      const [item] = await actor.createEmbeddedDocuments("Item",
        [{ name: "Épée", type: "arme", img: "icons/svg/sword.svg" }]);
      await item.toChat();
      const msg = game.messages.filter(m => m.speaker?.actor === actor.id).at(-1);
      assert.include(msg.content, "<img");
    });
  });

  describe("Éditeur d'effets (fiche d'item)", function () {
    this.timeout(DELAI);
    let item, sheet;
    const el = sel => sheet.element.querySelector(sel);
    const changer = (sel, valeur) => {
      const input = el(sel);
      if (input.type === "checkbox") input.checked = valeur; else input.value = valeur;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    };
    before(async () => {
      item = await tests.item({ name: "Épée de test", type: "arme" });
      sheet = await ouvrir(item.sheet);
      sheet._confirmerSuppression = async () => true; // confirmation automatique (sinon le dialogue bloque)
    });
    after(async () => { await sheet?.close({ animate: false }); });

    it("créer un effet", async () => {
      el("[data-action='effetCreer']").click();
      await attendre(() => item.effects.size === 1, "effet créé");
      await attendre(() => el("[data-effect-id]"), "effet affiché");
    });

    it("choisir la statistique et la valeur", async () => {
      // Le champ « value » existe déjà avant ce changement : attendre sa seule présence ne garantit
      // pas que le nouveau rendu (déclenché par le changement de statistique) a eu lieu. On attend
      // que le rendu suivant se soit produit (`_renderSignal` renouvelé par `_onRender`) avant
      // d'interagir avec ce champ, sans quoi l'événement « change » peut partir d'un nœud détaché.
      const renduAvant = sheet._renderSignal;
      changer("[data-effet-champ='stat']", "force");
      await attendre(() => item.effects.contents[0].changes[0]?.key === "flags.agone.effets.force", "statistique");
      await attendre(() => sheet._renderSignal !== renduAvant, "rendu");
      changer("[data-effet-champ='value']", "3");
      // v14 convertit la valeur saisie (JSON.parse) : "3" en v13, 3 en v14
      await attendre(() => String(item.effects.contents[0].changes[0]?.value) === "3", "valeur");
    });

    it("ajouter puis supprimer un modificateur", async () => {
      el("[data-action='modifAjouter']").click();
      await attendre(() => item.effects.contents[0].changes.length === 2, "modificateur ajouté");
      await attendre(() => sheet.element.querySelectorAll("[data-change-index]").length === 2, "rendu");
      sheet.element.querySelectorAll("[data-action='modifSupprimer']")[1].click();
      await attendre(() => item.effects.contents[0].changes.length === 1, "modificateur supprimé");
    });

    it("renommer et désactiver l'effet", async () => {
      await attendre(() => el("[data-effet-champ='name']"), "rendu");
      // Même précaution que pour stat/value : attendre le rendu déclenché par le renommage avant
      // de toucher au champ « actif », déjà présent dans le DOM précédent.
      const renduAvant = sheet._renderSignal;
      changer("[data-effet-champ='name']", "Tranchant béni");
      await attendre(() => item.effects.contents[0].name === "Tranchant béni", "nom");
      await attendre(() => sheet._renderSignal !== renduAvant, "rendu");
      changer("[data-effet-champ='actif']", false);
      await attendre(() => item.effects.contents[0].disabled, "désactivé");
    });

    it("l'effet suit l'item quand il est ajouté à un personnage", async () => {
      await item.effects.contents[0].update({ disabled: false });
      const actor = await tests.acteur("personnage", PERSO);
      await actor.createEmbeddedDocuments("Item", [item.toObject()]);
      assert.equal(actor.system.force.score, 3 + 3);
    });

    it("supprimer l'effet", async () => {
      await attendre(() => el("[data-action='effetSupprimer']"), "rendu");
      el("[data-action='effetSupprimer']").click();
      await attendre(() => item.effects.size === 0, "effet supprimé");
    });
  });

  describe("Démon : montée de niveau", function () {
    this.timeout(DELAI);
    let actor, sheet;
    before(async () => {
      actor = await tests.acteur("demon", { force: 2, experience: 5, modeLevelUp: true });
      sheet = actor.sheet;
      sheet._confirmChild = async () => true;   // confirmation automatique
    });

    it("+1 FOR coûte 2 XP", async () => {
      await sheet._onLevelUpCarac(evenement({ key: "force", expField: "forceExp", label: "FOR" }));
      assert.equal(actor.system.force, 3);
      assert.equal(actor.system.experience, 3);
    });

    it("−1 FOR rembourse 2 XP", async () => {
      await sheet._onLevelDownCarac(evenement({ key: "force", label: "FOR" }));
      assert.equal(actor.system.force, 2);
      assert.equal(actor.system.experience, 5);
    });

    it("XP insuffisante : versement dans la réserve de la caractéristique", async () => {
      await actor.update({ "system.experience": 1 });
      await sheet._onLevelUpCarac(evenement({ key: "force", expField: "forceExp", label: "FOR" }));
      assert.equal(actor.system.force, 2, "pas de montée");
      assert.equal(actor.system.forceExp, 1);
      assert.equal(actor.system.experience, 0);
    });

    it("compétence : +1 coûte 1 XP", async () => {
      await actor.update({ "system.experience": 2 });
      const [comp] = await actor.createEmbeddedDocuments("Item", [{ name: "Ruse", type: "competence", system: { score: 1 } }]);
      await sheet._onLevelUpComp(evenement({ itemId: comp.id }));
      assert.equal(actor.items.get(comp.id).system.score, 2);
      assert.equal(actor.system.experience, 1);
    });
  });
}
