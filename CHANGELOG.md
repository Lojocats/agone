# Changelog

Toutes les évolutions notables du système Agone pour Foundry VTT.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) ; les versions suivent la numérotation de `system.json`.

## [1.12.1] — 2026-12-09

### Corrigé
- **Accessibilité — onglets** : les onglets des fiches se parcourent au clavier (Tab pour entrer, flèches, Début/Fin, Entrée ou Espace pour ouvrir), les onglets masqués sont sautés, et le focus reste sur l'onglet quand la fiche se rafraîchit. Les lecteurs d'écran les annoncent comme des onglets.
- **Accessibilité — champs** : chaque champ des fiches, des navigateurs, du calendrier et du tracker de combat a un nom lu par les lecteurs d'écran (« Agilité – Expérience », « PdV (actuel) »…), au lieu de « zone de texte, 12 ».
- **Accessibilité — images et badges** : l'image de fiche s'ouvre au clavier ; portraits avec texte alternatif ; portrait et nom du combattant utilisables au clavier dans le tracker ; les badges de réserve et de bonus/malus se lisent au clavier et au lecteur d'écran ; icônes décoratives ignorées par les lecteurs d'écran.
- **Contraste en mode clair** : les textes dorés sur parchemin (titres d'aspect, boutons d'ajout, « Apprendre », descriptions dépliées, onglet actif…) et les compétences non acquises étaient trop pâles ; ils passent à une teinte lisible (WCAG AA). Le mode sombre est inchangé.

### Tests
- Tests unitaires d'accessibilité des templates (nom accessible de chaque champ, `alt` des images, éléments cliquables focalisables) et du contraste du doré ; tests Quench des onglets au clavier et de l'image de fiche. Quench : la suppression d'un effet ou d'un modificateur dans l'éditeur d'effets ne reste plus bloquée sur le dialogue de confirmation.

## [1.12.0] — 2026-12-08

### Ajouté
- **Fenêtres** : taille du texte réglable pour toutes les fenêtres Agone (fiches, navigateurs de compendium, calendrier, tracker de combat…), de 80 à 150 %, par joueur. Boutons loupe dans la barre d’outils Agone et réglage « Taille du texte des fenêtres Agone » dans les paramètres.
- **Compétences** : l’XP mise en réserve sur une compétence s’affiche sur sa carte (badge tirelire), comme pour les attributs et les aspects.

### Tests
- Tests unitaires du calcul de la taille du texte (`tailleTexteSuivante`) ; test Quench des boutons de la barre d’outils.

## [1.11.1] — 2026-12-08

### Corrigé
- **Magie** : seuil d'un sort improvisé augmenté : le seuil de base est doublé d'abord, puis l'augmentation s'ajoute (10 augmenté de 5 → 10 × 2 + 5 = 25, et non (10 + 5) × 2 = 30). Même règle pour un sort à la fois instantané et improvisé (10 × 2 × 2 + 5). La carte de chat affiche le calcul dans cet ordre.

### Tests
- Tests unitaires du calcul du seuil de sort (`seuilSort`).

## [1.11.0] — 2026-11-18

Revue complète du système : corrections de jeu, protections contre les pertes de données, sécurité, accessibilité, outillage. Deux migrations s'appliquent à la première connexion du MJ.

### Corrigé
- **Jetons** : la barre de points de vie s'affiche enfin (attribut `pdv`, `densite` pour un démon) et se modifie depuis le HUD du jeton ; elle est proposée dans la configuration du jeton. Une migration répare les tokens prototypes et les tokens déjà placés dans les scènes.
- **Armes** : les totaux d'initiative, d'attaque, de parade et de dommages (fiche, fiche d'arme, chat) sont calculés après les effets actifs et utilisent la même caractéristique que le jet d'attaque ; ils n'étaient justes qu'après une modification de l'arme elle-même.
- **Danseurs** : les sorts mémorisés sont liés au danseur par son identifiant. Renommer un danseur ne fait plus disparaître ses sorts, le supprimer les libère (migration automatique ; si deux danseurs portent le même nom, les sorts vont au premier).
- **Armures et boucliers** : la protection et les malus sont lus sur l'armure portée et le bouclier équipé ; supprimer ou modifier l'objet ne laisse plus de protection fantôme (migration : les anciennes copies sont effacées).
- **Portraits et icônes** : un clic sur l'image d'une fiche d'acteur ou d'objet ouvre de nouveau le sélecteur de fichiers.
- **Fiche d'arme** : le style « Bouclier » est proposé, avec ses champs Protection et Malus AGI.
- **Surcharge** : le malus tient compte de la charge maximale modifiée par les avantages et les effets.
- **Initiative** : le jet est toujours fermé (ni fumble ni critique) ; le total de la carte est celui reporté dans le tracker, et le bon combattant est mis à jour quand plusieurs partagent le même acteur.
- **Ténèbres** : le démon apparu au franchissement d'un palier est créé par le MJ connecté (les joueurs n'ont pas le droit de créer des acteurs) et hérite des droits du personnage ; un palier manuel n'est plus coché si la création échoue.
- **Magie** : les bonus personnalisés d'Art, d'Emprise et d'Initiative comptent dans les potentiels d'Arts Magiques et d'Emprise et dans l'initiative magique ; un sort d'Accord improvisé depuis le navigateur respecte la contrainte d'instrument ; l'endurance du danseur est relue au moment du jet.
- **Effets actifs** : PH max et PdV max suivent la Flamme et la Résistance modifiées ; une caractéristique ne peut plus devenir négative. Compagnons et démons : plus de ligne « Bonus d'aspect » fantôme.
- **Peuple** : les minimums et maximums raciaux d'un Peuple personnalisé sont respectés ; vider un minimum ou un maximum l'efface au lieu d'écrire 0 ; la fiche d'un Peuple s'ouvre sur ses statistiques. Coût de création au-delà de la table d'achat : même calcul partout.
- **Fiches** : le focus et le curseur sont conservés après la modification d'un champ ; vider un champ texte modifié en ligne n'écrit plus « 0 » ; glisser-déposer correct dans les grilles à plusieurs colonnes ; origine chromatique des démons liés affichée ; descriptions dépliables avec liens actifs et secrets masqués aux non-propriétaires.
- **Jetons à la création** : seuls les personnages et les compagnons sont liés à leur acteur ; les réglages de token d'un acteur importé ou dupliqué sont conservés.
- **Météo** : l'application automatique ne supprime plus les effets FXMaster posés à la main, ne relance les effets que si la météo change, ne modifie la scène que si nécessaire et ne tourne que chez le MJ actif.
- **Calendrier** : deux clics rapides avancent bien deux fois ; le premier changement de date ou de météo d'un monde rafraîchit le widget.
- **Navigateurs** : la recherche ne mange plus les espaces ni les caractères tapés pendant le rafraîchissement, la liste garde son défilement, un double-clic n'ajoute plus deux objets, deux fiches peuvent ouvrir le même navigateur ; refuser la confirmation d'un peuple n'affiche plus « peuple appliqué ».
- **Tracker de combat** : une seule confirmation en fin de combat ; les saisies d'initiative et de PdV en cours ne sont plus effacées par un rafraîchissement.
- **Barre de raccourcis** : le glisser-déposer d'un objet fonctionne de nouveau.
- **Migrations et compendiums** : exécutés par le seul MJ actif ; un échec de génération ne laisse plus un compendium déverrouillé.
- Foundry v14 : plus d'avertissement `CONST.ACTIVE_EFFECT_MODES` venant du système.
- Les grilles des fiches se replient selon la largeur de la fenêtre de la fiche et non plus celle de l'écran.

### Sécurité
- Noms de token, d'objet, de compétence, de spécialité et de danseur échappés dans l'infobulle de santé, les dialogues de jet et les cartes de chat.

### Modifié
- **Foundry v13 n'est plus pris en charge** : le système demande Foundry v14 (`compatibility.minimum`). Les branches de compatibilité v13 (modes de jet, menu contextuel du chat) sont retirées.
- Appliquer ou retirer un peuple demande confirmation dès que le personnage a déjà un peuple ou n'est plus en création ; supprimer un effet ou un modificateur aussi.
- Création manuelle d'un démon réservée aux utilisateurs autorisés à créer des acteurs ; sinon un message invite à demander au MJ.
- Polices Crimson Text et MedievalSharp embarquées (dossier `fonts/`, licence SIL OFL 1.1) : plus de requête vers Google Fonts, les parties hors ligne gardent les polices.
- Palette claire définie une seule fois dans `:root` : nuances de rouge, vert, brun, bleu et orange harmonisées ; jauges et tracker sur des jetons de thème.
- Accessibilité : indicateur de focus sur le nom du personnage et les champs de recherche ; noms d'arme, d'équipement et d'Art magique activables au clavier ; `prefers-reduced-motion` coupe toutes les animations ; icônes de météo et de lune en Font Awesome.
- Textes de santé par défaut et abréviations (PdV, SBG, SBC, BG, attributs liés) traduits.
- Compétences Démonologie, Danseurs, Résonance, Esquive et Arts Magiques reconnues sans tenir compte des accents ni de la casse.
- Tests Quench chargés seulement quand Quench est actif.
- Nettoyage : CSS, clés de traduction et helpers Handlebars inutilisés supprimés.

### Outillage
- Manifeste : l'URL de manifeste devient `…/releases/latest/download/system.json` ; une version n'est annoncée qu'une fois sa release publiée et chaque release fournit son propre `system.json`. Licence, suivi des bugs, FXMaster recommandé, grille de 1 m et barre de PdV par défaut déclarés.
- Release : `LICENSE`, `README.md`, `CHANGELOG.md` et les polices dans l'archive, `packs/` retiré ; échec si le tag ne correspond pas à la version ; Node 22 minimum, Dependabot mensuel, `npm run test:couverture`.
- Tests : dérivations et modificateurs de jet extraits en fonctions pures testées, mécanique des migrations, modes de jet, barres de jeton, armures, danseurs, coût de création, météo, calendrier, tracker, santé ; vérifications statiques des partials, des classes CSS, des clés de traduction et des helpers utilisés.

## [1.10.0] — 2026-11-17

### Corrigé
- Fiche de personnage : le badge de réserve d'expérience (tirelire) d'un aspect débordait sur le bloc voisin quand la fiche était étroite. Il passe désormais à la ligne, dans son propre bloc.

## [1.9.14] — 2026-09-30

### Corrigé
- Foundry v14 : le mode de jet choisi dans le chat (MJ, aveugle, privé) était ignoré par les jets, les envois d'objets et les maladresses, qui partaient tous en public. Le système lit désormais le nouveau réglage de v14, et reste compatible avec v13.
- Les méthodes de jet renvoient désormais le jet réellement affiché dans le chat (avec le +5 d'Héroïsme ou le relancer d'un jet fermé), et non un jet intermédiaire. Les macros et modules qui lisent le résultat obtiennent donc le bon total.

### Modifié
- Tests : bonus d'Héroïsme lu sur le jet renvoyé, formule du sort improvisé (ART, seuil × 2), sorts du Danseur retrouvés par leur nom, mode de jet réglé via `core.messageMode` en v14, jet de sort bonifié tolérant au fumble et au critique (Quench) ; conversion des modes de jet v13/v14 (tests unitaires).

## [1.9.13] — 2026-09-30

### Ajouté
- **Points d'Héroïsme** : deux usages, un seul par jet. **+5 au jet** : case « Dépenser 1 point d'Héroïsme : +5 » dans la fenêtre du jet, à cocher avant le résultat (proposée seulement s'il reste un point ; le point n'est dépensé que si le jet part). **Relance** : clic droit sur une carte de jet dans le chat, puis « Relancer (1 point d'Héroïsme) » ; le jet est refait avec exactement les mêmes paramètres (modificateur, type de jet, spécialité…) sans rouvrir la fenêtre, et garde son mode (un jet MJ reste MJ). L'ancienne carte est grisée avec la mention « Relancé ». Un jet fait avec le +5 ou issu d'une relance ne peut pas être relancé. Le point de la relance n'est dépensé que si le nouveau jet aboutit. Une relance de sort de danseur ne consomme pas d'endurance une seconde fois. La relance concerne tous les jets sauf le jet de maladresse.
- **Domaines d'Arts Magiques personnalisés sur une autre base que l'ART** : dans la fenêtre MJ des domaines, chaque domaine personnalisé peut remplacer l'ART par un attribut (avec son bonus d'aspect) et Arts Magiques par une autre compétence. Le jet de sort, le potentiel de l'onglet Magie et sa carte de chat utilisent cette base. Les domaines standards et existants ne changent pas.

### Corrigé
- Initiative en jet fermé : l'ordre du combat pouvait reprendre un autre total que celui affiché sur la carte.

### Modifié
- Fiches : sur les cartes de compétences et de sorts, les boutons éditer/supprimer/déplacer passent sur leur propre ligne en bas de la carte, et le nom prend toute la largeur. Dans les listes d'avantages, de défauts, de pouvoirs et d'armures, ils passent sous le nom seulement quand il est trop long.
- README : relance et +5 par point d'Héroïsme, domaines personnalisés.
- Tests : relance et +5 d'Héroïsme (drapeaux, exclusivité, bonus avant le jet, dépense, refus, double relance, verrou, échec remboursé, mode de jet, danseur, type de magie mémorisé) et domaines personnalisés (base attribut/compétence, refus, potentiel et carte) (Quench) ; résolution des domaines, liste des méthodes relançables, disposition des actions de ligne (tests unitaires).

## [1.9.12] — 2026-09-28

### Ajouté
- **Fiches compagnon, démon et PNJ plus complètes** : elles reprennent les automatismes de la fiche personnage. Esquive et Défense naturelle se lancent d'un clic sur les trois fiches. Le PNJ gagne des boutons de jet d'Emprise et d'initiative magique. Les compétences, armes, manœuvres et équipements se réordonnent par glisser-déposer.
- **Manœuvres** sur les fiches PNJ et compagnon (navigateur du compendium, envoi au chat), et **pouvoirs de Flamme** utilisables sur la fiche PNJ.
- **Compagnon** : onglet Équipement (charge actuelle et surcharge, affichée sans malus aux jets) et bloc Notes. Son armure portée compte désormais (protection et malus d'AGI).
- Cocher la 3e blessure grave d'un PNJ ou d'un démon lance le jet de VOL, comme pour un personnage (pas pour un compagnon, qui n'a pas de VOL).
- **Badges de bonus/malus sur les fiches compagnon, démon et PNJ**, comme sur la fiche personnage : un badge par origine (peuple, effets d'items avec leur nom dans l'infobulle, malus d'AGI de l'armure) à côté des caractéristiques, des aspects du PNJ, de l'Art, du BD et des stats de combat. L'infobulle des stats de combat donne aussi leur formule détaillée.
- **Modificateurs raciaux du PNJ** : une race reconnue dans le champ Race (Nain, Géant, Fée noire…, avec suggestions) applique les bonus et malus du peuple aux caractéristiques et aspects saisis, qui deviennent les valeurs de base. La Fée noire calcule son Art sur la seule Créativité. Les PNJ existants dont la race est reconnue voient donc leurs caractéristiques modifiées.
- Les effets d'items sur le BD s'appliquent désormais aux démons et aux PNJ.

### Corrigé
- Fiche personnage : le bouton d'initiative d'une ligne d'arme ignorait le bonus de l'arme.
- Jet d'Emprise : le bonus Esprit était affiché sur la carte sans être ajouté au total (personnage compris).
- PNJ : l'Esprit était compté deux fois dans l'Emprise et l'aptitude d'Emprise.
- PNJ : le malus d'AGI de l'armure n'était pas appliqué en parade, esquive, défense naturelle ni aux compétences d'AGI.
- Compagnon : une arme de trait tombait à 0 faute de score de Tir.
- PNJ : le bloc Danseurs permettait de créer des danseurs qui n'apparaissaient nulle part ; il est retiré de la fiche.
- Jet d'Agilité ou de Perception avec une armure portée (tous les types d'acteur) : le malus d'armure était retiré une seule fois du total au lieu de réduire la caractéristique avant le ×2. Le jet utilise désormais la valeur effective affichée sur la fiche (AGI 12 avec un malus de 4 : 8 × 2 = 16).
- Dommages des armes : le bonus aux dommages s'affichait comme un « + » vide ; la surcharge s'affichait « --3 ».

### Modifié
- Santé, stats de combat, armes, armures et manœuvres des fiches compagnon, démon et PNJ partagent désormais les mêmes blocs que la fiche personnage (affichage homogène, plus de styles en ligne).
- README : fiches compagnon, démon et PNJ.
- Tests : esquive, défense et malus d'armure des acteurs simples, Emprise et initiative magique du PNJ, jet de VOL à la 3e blessure grave, Tir et armure du compagnon, boutons et cartes des fiches, initiative par arme du personnage (Quench), modificateurs raciaux du PNJ, effet BD, badges d'effets, de race et d'armure sur les fiches simples, malus d'armure appliqué à AGI/PER avant le ×2 (Quench) ; jauges, tri, surcharge et stats de combat des fiches simples, partials chargés, badges, formules et reconnaissance de la race (tests unitaires).

## [1.9.11] — 2026-09-26

### Ajouté
- **Jauges des danseurs** : chaque danseur affiche une jauge d'endurance (boutons − et +, et bouton « Récupérer » qui la remet au maximum) et une jauge de mémoire (seuils utilisés sur la capacité, en alerte quand elle est pleine).
- **Mémoriser un sort sans glisser-déposer** : une liste « Mémoriser un sort… » sous les sorts du danseur propose les sorts qui tiennent dans sa mémoire restante (en indiquant ceux déjà confiés à un autre danseur). Elle fonctionne au clavier et sur tablette.

### Modifié
- **Statistiques des danseurs lisibles** : les abréviations de l'en-tête (EMP+, Pot., Impro., Emp) sont remplacées par des pastilles avec icône et libellé complet traduit.
- Sorts mémorisés : le seuil s'affiche en badge, le bouton de lancer est désactivé quand l'endurance du danseur est épuisée, et le bouton de retrait a une icône et un libellé accessible.
- README : jauges et mémorisation des danseurs.
- Tests : jauges, bornes de l'endurance, bouton Récupérer, mémorisation par la liste et refus au-delà de la capacité, lancer désactivé sans endurance (Quench) ; calcul de mémoire et d'endurance des danseurs (tests unitaires).

## [1.9.10] — 2026-09-25

### Modifié
- Cartes de sorts : la zone transparente des actions (modifier, supprimer, déplacer), visible en permanence depuis la 1.9.8, ne capte plus les clics en dehors de ses icônes.
- Tests : les tests du badge d'écart des cartes de jet suivent le signe de l'écart (positif ou négatif) plutôt que l'issue du jet ; le test du chevron des cartes de sorts fait défiler la carte dans la zone visible avant de vérifier qu'elle est cliquable, le panneau de progression ayant repoussé l'onglet Magie vers le bas (Quench) ; zone d'actions des cartes de sorts (tests unitaires).

## [1.9.9] — 2026-09-25

### Ajouté
- **Panneau de création et de progression** en haut de la fiche personnage. Pendant la création, il affiche les points de caractéristiques et de compétences restants sous forme de jauges (en or à zéro, en rouge en cas de dépassement), le nombre de caractéristiques sous le minimum racial (détaillées en infobulle) et le bouton « Valider la création », jusqu'ici rangé dans l'onglet Paramètres. Après la création, il affiche l'XP disponible, le total des réserves locales et l'interrupteur « Progression ». Il n'apparaît qu'aux joueurs qui peuvent modifier la fiche.
- **Récapitulatif avant de valider la création** : la confirmation liste les points non dépensés par budget, les caractéristiques encore sous le minimum racial (simple avertissement, la validation reste possible) et les malus raciaux qui vont s'appliquer.
- **Réserves d'XP locales visibles** : un petit compteur à côté du score de chaque caractéristique indique la réserve locale disponible.

### Modifié
- **Achats plus clairs** : les boutons d'amélioration indiquent leur unité (« ↑ 2 pts » en création, « ↑ 35 XP » en progression, avec deux couleurs distinctes). Ils sont désactivés quand l'achat est impossible (budget épuisé, maximum racial atteint, plus aucune XP ni réserve locale suffisante), et leur infobulle en donne la raison. Quand il reste de l'XP mais pas assez, le bouton reste actif et son infobulle propose de verser cette XP dans la réserve locale. Les caractéristiques sous le minimum racial sont plus visibles.
- **Flamme et Flamme noire en couleur** : leurs libellés et valeurs s'affichent en orange feu et en violet (teintes claires sur le fond foncé de l'en-tête, adaptées au mode sombre), et leurs valeurs ont un léger halo, dans l'en-tête, l'onglet Attributs, l'onglet Flamme et la fiche PNJ. La Flamme noire de l'en-tête n'a plus une couleur différente de celle de l'onglet Attributs.
- README : panneau de création et de progression.
- Tests : panneau en création et hors création, bouton désactivé à budget épuisé ou sans XP, bouton actif pour la mise en réserve quand l'XP est insuffisante, récapitulatif de création, validation (Quench) ; nouveau partial chargé, couleurs de la Flamme et de la Flamme noire (tests unitaires).

## [1.9.8] — 2026-09-25

### Ajouté
- **Cartes de jet plus lisibles** : un liseré coloré signale l'issue du jet (vert pour un succès, rouge pour un échec, or pour un critique, rouge sombre pour un fumble), le total est plus grand, et un badge indique l'écart au seuil (« +12 », « −3 »). Les badges de sort et d'arme tiennent sur une ligne compacte.
- **Couleur d'accent par onglet** sur la fiche personnage : Ténèbres et Perfidie en noir bleuté, Magie en bleu, Combat en rouge, les autres en or. Elle souligne l'onglet actif et les titres de section.
- **Animations discrètes** : apparition des cartes de jet, ouverture des descriptions et changement d'onglet. Elles ne se déclenchent qu'au clic (pas lors des mises à jour de la fiche) et sont désactivées si le système demande moins d'animations.

### Corrigé
- Jet fermé : la carte de jet pouvait afficher « Succès » avec un total sous le seuil (ou l'inverse), car le résultat était calculé sur un premier jet différent de celui affiché. Le résultat suit maintenant le total affiché.
- Objets envoyés dans le chat : un objet sans image propre affichait l'icône par défaut de Foundry (le sac) en pleine largeur, et les pouvoirs, sorts, armures et dons avaient une carte sans mise en forme. Tous les objets utilisent maintenant la même carte stylée, sans image quand l'objet n'en a pas.

### Modifié
- **Mode sombre revu en profondeur** : toutes les couleurs passent par les couleurs du thème au lieu de corrections au cas par cas. Les écrans restent cohérents et lisibles en sombre, y compris le widget du calendrier et les boutons du tracker de combat, dont le texte était sombre sur fond sombre. Le mode clair est inchangé.
- **Boutons et actions plus faciles à viser** : boutons icône agrandis (26 px), corbeille, crayon et poignée de glisser-déposer visibles en permanence (atténués, pleins au survol de la ligne), survol des lignes marqué. Sur les cartes de compétences et de sorts, les actions ne recouvrent plus le nom. Un nom long passe sur deux lignes sans déborder sur la ligne du domaine.
- Titres de section harmonisés, scores alignés en colonnes.
- Icônes : les pictogrammes en caractères (⚙, 🎲, ★, ↻, ✕) sont remplacés par des icônes Font Awesome, nettes et adaptées au thème.
- README : cartes de jet, accent des onglets, animations.
- Tests : issue et écart au seuil (fonction pure), absence de couleurs codées en dur et de `!important` dans le mode sombre, pictogrammes interdits dans les templates, accent des onglets, taille des boutons, couleur de l'onglet actif, hauteur des noms de cartes, fichier d'animations et `prefers-reduced-motion` (tests unitaires) ; classe d'issue et badge d'écart des cartes de jet, onglet Paramètres, aucune animation rejouée après une mise à jour de fiche, carte de chat d'un objet avec ou sans image (Quench).

## [1.9.7] — 2026-09-25

### Ajouté
- **Navigation au clavier** : tous les boutons des fiches, des fiches d'objet et des navigateurs sont atteignables avec Tab et s'activent avec Entrée ou Espace, y compris les icônes modifier et supprimer. Le bouton qui a le focus est entouré d'un contour doré.
- **Recherche de compétences sans résultat** : quand la recherche ne trouve aucune compétence, la fiche l'indique par un message au lieu d'afficher une liste vide.

### Corrigé
- Mode sombre : le bouton Fumble des cartes de jet, les couleurs de saison du calendrier, les pastilles de type (démon, compagnon, PNJ…) et le bouton de bonus de PdV à la création restent lisibles sur fond sombre. Le mode clair est inchangé.
- Mode sombre : dans le tableau des paliers de l'onglet Ténèbres, les paliers non atteints étaient presque invisibles (numéro, peine, case et bienfait). Ils restent atténués mais lisibles.
- Mode sombre : le texte brun était peu lisible sur fond sombre, dans les fiches comme dans les cartes de jet du chat (seuil, détails du calcul, badges et description du sort). Le brun du thème sombre est éclairci, la description et les badges des cartes de jet prennent la couleur du texte courant, et les mentions volontairement pâles (valeurs nulles, « aucun… ») restent lisibles.
- Un sort lancé en improvisé depuis le navigateur de sorts, sans être sur la fiche, n'affichait sur la carte de jet ni sa description ni ses badges (portée, durée, danse).
- Foundry v14 : les icônes de tri des en-têtes de colonnes des navigateurs de compendium s'affichaient comme des carrés vides.

### Modifié
- **Infobulles uniformisées** : les infobulles des boutons et icônes utilisent désormais celles de Foundry (plus rapides et au style du thème) au lieu des bulles natives du navigateur. Les boutons composés d'une seule icône ont un libellé lu par les lecteurs d'écran.
- Fenêtres : la fiche d'objet s'ouvre plus grande (560 × 620) pour les longues descriptions, et les navigateurs de compendium s'ouvrent tous à la même taille (sauf celui des manœuvres, plus large).
- README : accessibilité et navigation au clavier.
- Tests : boutons icône sans libellé accessible, règle de focus, couleurs du mode sombre sans valeur codée en dur, tailles des fenêtres, contraste des couleurs de texte du mode sombre, police des icônes de tri (tests unitaires) ; message de recherche de compétences vide, activation au clavier d'un bouton modifier, description et badges d'un sort improvisé depuis le navigateur (Quench).

## [1.9.6] — 2026-09-24

### Corrigé
- Jet de sort : quand le sort est introuvable, `rollSort` renvoie `null` comme ses autres sorties (au lieu de `undefined`).
- Tests : 16 tests Quench remis à jour. Dans les navigateurs, la recherche lit la colonne du nom (la première colonne est désormais le chevron), et le chevron des descriptions pliables est retrouvé après chaque rendu. Le seuil maximal des sorts est testé sur un seuil existant. Le test des puces de couverture des armures et celui de l'éditeur d'effets attendent la fin du rendu, et l'éditeur d'effets accepte la valeur numérique qu'enregistre Foundry v14. Le jet de sort retrouve le sort créé par son type (Quench).

## [1.9.5] — 2026-09-24

### Ajouté
- **Détails des peines de Perfidie lisibles sans survol** (onglet Perfidie et navigateur des peines) : la description dépliable de chaque peine est organisée en trois sous-sections. **Description** donne le texte de la peine, **Effet de la peine** l'aspect noirci en toutes lettres (et, sur la fiche, les effets automatisés de la peine), **Bienfait** son nom et sa description (et, sur la fiche, s'il est acquis ou non), ou « Aucun bienfait ». Ces informations n'étaient jusqu'ici visibles qu'en infobulle.
- **Paliers de Ténèbres dépliables** : dans le tableau des paliers de l'onglet Ténèbres, chaque palier a son chevron, qui affiche la description de la peine et celle du bienfait (ou « Aucun bienfait »). Un bouton en tête du tableau ouvre ou ferme tous les paliers. Ces textes n'étaient visibles qu'en infobulle.

### Modifié
- **Descriptions dépliables plus ergonomiques** (fiches et navigateurs de compendium) : la ligne « ▶ Voir la description » sous chaque objet est remplacée par un chevron dans la ligne elle-même. La description s'ouvre juste sous l'objet et, dans les navigateurs, un clic n'importe où sur la ligne suffit. Un bouton en tête des tableaux ouvre ou ferme toutes les descriptions. Les descriptions ouvertes le restent après une mise à jour de la fiche, un filtre ou un tri, et le chevron reste utilisable en lecture seule. Les bienfaits acquis de l'onglet Perfidie se replient aussi, avec leur propre bouton « tout ouvrir ». Sur les cartes de sorts, le chevron précède le nom pour ne pas être recouvert par les boutons qui apparaissent au survol.
- README : descriptions repliables, détails des peines de Perfidie, paliers de Ténèbres dépliables.
- Tests : appariement chevron / description dans les templates (tests unitaires), ouverture, conservation et « tout ouvrir » dans chaque navigateur et sur la fiche personnage, chevron des cartes de sorts cliquable malgré les actions au survol, bienfaits acquis, sous-sections des peines sur la fiche et dans le navigateur, paliers de Ténèbres (dépliage, tout ouvrir, mode manuel, paliers atteints) (Quench) ; position du chevron des cartes de sorts (tests unitaires).

## [1.9.4] — 2026-09-24

### Ajouté
- **Vue limitée des fiches d'acteur** : avec la permission « Limité », un joueur ne voit plus que le portrait, le nom, le peuple (ou l'espèce, l'origine, la race) et la description publique, au lieu de la fiche complète.
- **Peines et bienfaits modifiables** : la fiche de peine sépare les effets de la peine (appliqués dès qu'elle est possédée) et les **effets du bienfait**, suspendus tant que le bienfait n'est pas acquis puis appliqués automatiquement. La description du bienfait est modifiable (le texte du livre sert par défaut et peut être repris pour être adapté), avec suggestions de noms de bienfaits. L'onglet Perfidie affiche cette description et ouvre la fiche de la peine d'un clic sur son nom.
- **Recherche des navigateurs de compendium** : sans accent ni majuscule, plusieurs mots dans n'importe quel ordre et n'importe quel champ, `"expression exacte"`, `-mot` pour exclure, `nom:mot` pour ne chercher que dans le nom. Sans résultat exact, une faute de frappe par mot est tolérée (bandeau « résultats approchants »). Résultats classés par pertinence, correspondances surlignées dans les noms, aide au survol du champ. Les armes se cherchent aussi par style et type, les armures par type, les compétences par famille, les sorts par type de magie.
- Calendrier : la météo se choisit avec un bouton par type de météo (au lieu d'une liste déroulante).
- Instructions pour les messages de commit générés par Copilot (`.github/copilot-instructions.md`).
- **Tag et release automatiques** : quand la version de `system.json` change sur `main`, une GitHub Action lance le lint et les tests, crée le tag `vX.Y.Z` puis publie la release (`agone.zip`). Pousser un tag à la main fonctionne toujours.
- **Nouveaux filtres des navigateurs de compendium** : armes (dommages minimum, AGI requise maximum, à distance / sans portée), armures (couverture, protection minimum, malus d'AGI maximum), avantages (avec / sans prérequis, avec / sans effet automatisé), compétences (caractéristique liée), manœuvres (sans condition, réaction, réservée à un peuple, autre condition), peines (possédées ou non), peuples (saison, volants), sorts (Emprise / Arts magiques, instrument ou saison selon le type, seuil maximum).
- **Bouton « Créer un objet personnalisé »** (marteau) dans la barre d'outils Agone : crée un objet du monde de n'importe quel type, rangé dans le dossier « Objets personnalisés », qui apparaît ensuite dans le navigateur correspondant.

### Corrigé
- Fiches en lecture seule (permission « Observateur ») : les champs restaient modifiables et une modification provoquait une erreur de permission, parce que les champs des templates échappaient à la désactivation automatique de Foundry. Champs et jets sont désormais désactivés ; ouvrir un objet (en lecture), l'envoyer au chat, la recherche de compétences et les filtres de sorts restent disponibles.
- Fiches d'objet en lecture seule (objet d'un acteur observé, compendium verrouillé) : mêmes corrections.

### Modifié
- **Barre de filtres des navigateurs repensée** : recherche, effacement et nombre de résultats sur une seule ligne, filtres regroupés et étiquetés, cases à cocher en pastilles. Le bouton d'effacement des compétences remet désormais tous les filtres à zéro ; la colonne Caractéristique des compétences est traduite.
- README : permissions des fiches, peines et bienfaits, syntaxe de recherche des navigateurs.
- Tests : moteur de recherche (tests unitaires), vue limitée et lecture seule de chaque fiche, effets de bienfait, recherche des navigateurs (Quench) ; filtres des navigateurs (tests unitaires et Quench), bouton de création d'objet personnalisé (Quench).

### Supprimé
- Template inutilisé `templates/actors/creature-sheet.hbs`.

## [1.9.3] — 2026-09-24

### Ajouté
- **Description des bienfaits de Perfidie avant acquisition** : icône d'information (infobulle) à côté de chaque bienfait dans l'onglet Perfidie et dans le navigateur des peines, texte complet dans « Voir description » de la peine, et rappel dans la confirmation d'acquisition (+1 Perfidie).
- **Tracker de combat repensé** : bandeau « Au tour de… » avec le numéro de tour, navigation par tour et par round, barre d'outils MJ (initiative de tous / des PNJ, réinitialisation, ajout des tokens sélectionnés, fin du combat), alerte des combattants sans initiative, suivi automatique du combattant actif. Par combattant : clic sur le nom pour centrer la carte, repères DEF / ESQ / Mêlée, malus de blessure, blessures graves et critique, statuts rapides, combattants cachés aux joueurs (MJ).
- Tracker : un joueur ne voit ni les combattants cachés ni les PdV exacts des acteurs qu'il ne possède pas, seulement l'état de santé descriptif (comme au survol des tokens).
- **Calendrier repensé** : en-tête teinté selon la saison, date longue traduite, moment de la journée (aube, matin, midi, après-midi, soir, nuit) avec barre horaire, phases principales de la lune dans la grille, notes visibles au survol d'un jour, liste des notes du mois (clic pour y aller), navigation regroupée date / heure. Le widget en haut d'écran affiche l'icône du moment de la journée.

### Corrigé
- Les textes à paramètres affichaient leur modèle brut (« Seuil {n} », « Bienfait acquis : {nom} », info-bulles de montée de niveau, mémoire des danseurs, marges de qualité…) : le système remplaçait le helper `localize` de Foundry par une version qui ignorait les paramètres.
- Info-bulle des PdV max et notification de points de création des danseurs incomplètes.
- Tracker de combat : l'initiative d'un combattant était lancée deux fois ; les tokens non liés modifiaient l'acteur du monde au lieu de leur propre acteur ; les démons affichaient des PdV au lieu de leur Densité (tracker et info-bulle des tokens) ; le tracker ne se rafraîchissait pas quand un token changeait.
- Calendrier : la note du jour est enregistrée automatiquement en quittant le champ ; le calendrier ouvert se met à jour quand la date, la météo ou les notes changent (y compris chez les joueurs) ; rouvrir le calendrier ou le tracker ramène la fenêtre existante au lieu d'en créer une seconde.

- Navigateur de sorts : un sort est identifié par son nom **et** son type de magie. Les sorts homonymes de domaines différents (« Créer un familier », « Bénédiction ») n'étaient plus proposés une fois l'un d'eux appris, et le lancer improvisé pouvait utiliser la mauvaise version.

### Modifié
- README mis à jour (effets actifs, navigateurs, thème automatique, développement).
- Tests : suite unitaire Node (`npm test`, exécutée en CI) et suite Quench étendue à ~200 tests (formule de chaque jet, chaque statistique d'effet, fiches, éditeur d'effets, navigateurs, intégration).

## [1.9.2] — 2026-09-24

### Ajouté
- **Navigateurs de compendium** : section « Objets personnalisés » qui liste les objets du même type créés dans le monde ou dans vos compendiums (avec leurs effets actifs) ; ajout à la fiche en un clic et ouverture de leur fiche.
- Navigateurs : tri en cliquant sur les en-têtes de colonnes, focus automatique sur la recherche, Échap pour effacer la recherche.
- Thème **automatique** : sans choix explicite, le thème Agone suit le thème des applications Foundry (ou celui du système). Le bouton 🌙 fixe un choix clair/sombre.

### Corrigé
- **Mode sombre** : plus de 600 couleurs codées en dur passent par des jetons de thème ; les éléments qui restaient clairs (cartes, bordures, badges, textes colorés, nouvelles sections d'effets et de caractéristiques) s'adaptent au mode sombre. Le mode clair est inchangé.
- Les cartes de jet du chat, le widget calendrier et le tracker de combat suivent désormais le mode sombre.

## [1.9.1] — 2026-09-24

### Ajouté
- **Effets actifs sur les objets** : avantages, défauts, armes, armures, équipements, pouvoirs et peines peuvent donner des bonus ou malus sur les caractéristiques, les aspects et les stats dérivées (Initiative, Mêlée, Tir, Défense, Esquive, Art, Emprise, BD…). Un éditeur dans la fiche de l'objet permet d'ajouter, modifier, désactiver ou supprimer ces modificateurs, y compris sur les objets de compendium. Les effets sont de vrais Active Effects Foundry, compatibles avec l'éditeur avancé (durées, statuts).
- Les effets s'appliquent aussi aux **compagnons, démons et PNJ**.
- **Jets de caractéristique** sur les fiches compagnon, démon et PNJ : le nom de la caractéristique lance le jet, comme sur la fiche personnage.
- Caractéristiques des compagnons, démons et PNJ **regroupées par aspect** (Corps, Esprit, Âme). La Résistance du démon (Densité max ÷ 5) est affichée.
- **Descriptions des objets en texte riche** : éditeur de mise en forme (gras, listes, liens, tableaux…) sur toutes les fiches d'objet ; le HTML est rendu dans les fiches, les navigateurs et le chat. Les descriptions existantes sont converties automatiquement.
- Fiches pour les objets **Peine de Perfidie** et **Démon**, qui ne s'ouvraient pas faute de modèle.
- Traduction anglaise complète des cartes de jet, notifications, infobulles, calendrier et fiches.
- **Migrations de données** automatiques au chargement du monde (MJ) : les avantages existants reçoivent leurs effets.
- Tests d'intégration avec le module **Quench** (fiches, jets, effets).
- Vérification du code par ESLint à chaque push (GitHub Actions).

### Modifié
- Fiches compagnon, démon et PNJ réécrites sur une base commune avec la fiche personnage (sauvegarde automatique, objets, navigateurs, jets, onglet Magie).
- Les jets d'Art par domaine, d'aptitude magique et de conjuration sont calculés par l'acteur, identiques sur toutes les fiches.
- Navigateurs de compendium (armes, sorts, compétences…) réécrits sur une base commune.
- Fiche personnage découpée par onglet ; suppression de jQuery.

### Corrigé
- Le solde de **Charges** n'était pas calculé quand aucun avantage ne modifiait de statistique.
- Le filtre par type de magie de l'onglet Magie des PNJ masquait tous les sorts.
- Les jets d'attaque, de compétence non apprise, d'instrument et d'improvisation des PNJ, compagnons et démons ignoraient la caractéristique liée.
- Un fumble sur un sort lancé via un danseur ne recalculait pas le succès.
- Deux jets rapprochés pouvaient mélanger leur type (ouvert / fermé) ou leur bonus de spécialité.
- Le bouton de configuration des domaines d'Arts Magiques ne réagissait pas sur la fiche PNJ.
- Utilisation de l'API `TextEditor` dépréciée en v13.

### Supprimé
- Navigateur de dons et fenêtre de configuration de saison, qui n'étaient plus accessibles.

## [1.8.4] — 2026-09-01
### Corrigé
- Clés de traduction manquantes pour la défense.

## [1.8.3] — 2026-09-01
### Ajouté
- Option « sort instantané » (seuil doublé) dans le dialogue de jet de sort.

## [1.8.2] — 2026-09-01
### Ajouté
- Arme : Corne.

## [1.8.1] — 2026-08-25
### Ajouté
- Bienfaits cochables en mode manuel dans le tableau des Ténèbres.

## [1.8.0] — 2026-08-13
### Modifié
- Choix de la compétence liée amélioré sur la fiche d'arme.
- Accord : une entrée par instrument connu dans l'onglet Magie.

## [1.7.5] — 2026-08-04
### Ajouté
- Réglages séparés pour les couleurs et les particules météo.
### Modifié
- Malus de Perception distincts selon le type d'armure.

## [1.7.4] — 2026-07-07
### Ajouté
- Alias PdV `attributes.hp` (compatibilité modules) et statut « Ralenti ».

## [1.7.3] — 2026-06-24
### Modifié
- L'attaque utilise la caractéristique de la compétence liée.

## [1.7.2] — 2026-06-09
### Ajouté
- Caractéristiques Mêlée et Tir, et leurs traductions.

## [1.7.1] — 2026-06-02
### Ajouté
- Montée de niveau des démons ; éditeurs prose-mirror.

## [1.7.0] — 2026-05-30
### Ajouté
- Réserves d'XP et rétrogradation des danseurs.

## [1.6.9] — 2026-05-19
### Modifié
- Les messages de jet respectent le mode de jet choisi.

## [1.6.8] — 2026-05-19
### Modifié
- Champs de texte riche en prose-mirror avec sauvegarde automatique.

## [1.6.7] — 2026-05-16
### Modifié
- Position de défilement des fiches conservée.

## [1.6.6] — 2026-05-12
### Ajouté
- Jet d'Emprise depuis la caractéristique.

## [1.6.5] — 2026-05-12
### Ajouté
- Carte de chat pour les objets ; informations d'arme dans les jets.

## [1.6.4] — 2026-05-12
### Corrigé
- Le seuil est recalculé en cas de fumble.

## [1.6.3] — 2026-05-05
### Ajouté
- Informations du sort (portée, durée…) dans les cartes de jet.

## [1.6.2] — 2026-05-05
### Ajouté
- Résultat, seuil et description du sort dans les cartes de jet.

## [1.6.1] — 2026-04-30
### Ajouté
- Réglage d'application automatique de la météo.

## [1.6.0] — 2026-04-30
### Ajouté
- Météo avec effets FXMaster et luminosité de scène selon l'heure.

## [1.5.3] — 2026-04-21
### Ajouté
- Sauvegarde automatique des fiches ; nouveaux sorts.

## [1.5.2] — 2026-04-16
### Modifié
- Défilement interne des fiches.

## [1.5.1] — 2026-04-16
### Modifié
- Fiches migrées vers ApplicationV2 (Foundry v14).

## [1.5.0] — 2026-04-14
### Modifié
- Traductions anglaises mises à jour.

## [1.4.2] — 2026-04-14
### Ajouté
- Mode manuel des Ténèbres.

## [1.4.1] — 2026-04-14
### Ajouté
- Nouveaux sorts.

## [1.4.0] — 2026-04-03
### Ajouté
- Widget de calendrier et thème sombre par joueur.

## [1.2.0] — 2026-03-29
### Ajouté
- Bonus/malus d'attributs personnalisés ; bonus des avantages visibles sur les stats dérivées.

## [1.1.3] — 2026-03-24
### Ajouté
- Choix de la caractéristique pour les compétences non apprises ; augmentation du seuil des sorts.

## [1.1.2] — 2026-03-23
### Ajouté
- Défense et traits sur les fiches d'acteur.

## [1.1.1] — 2026-03-22
### Modifié
- Fée Noire : Art = CRÉ.

## [1.1.0] — 2026-03-19
### Ajouté
- Tracker de combat MJ ; configuration des domaines d'Arts Magiques.

## [1.0.0] — 2026-03-15
Première version publique : personnages, peuples, création et progression, compétences, magie (Arts Magiques et Emprise), danseurs, démons, Ténèbres et Perfidie, compagnons et PNJ, calendrier d'Harmonde, navigateurs de compendium.
