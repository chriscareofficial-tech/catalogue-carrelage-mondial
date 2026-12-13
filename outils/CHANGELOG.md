# CHANGELOG — Outils internes H&C

Toutes les versions sont conservées dans l'historique git du dépôt.

## [1.0.0] — Outils CRM et Simulateur

### Ajouté

- **CRM prospects & partenaires (v1.0.0)** — `outils/crm-prospects/`
  - Fiches contacts : prospect, partenaire, fournisseur, client ; statuts
    nouveau / contacté / négociation / gagné / perdu.
  - Recherche, filtres, compteurs, modification et suppression avec confirmation.
  - Export JSON et CSV, import JSON validé, jeu de données fictives intégré.
  - Stockage local navigateur (localStorage), aucun serveur.
- **Simulateur de rentabilité H&C Trading (v1.0.0)** — `outils/simulateur-rentabilite/`
  - Calcul du coût de revient unitaire (achat, fret, assurance, droits de douane
    sur la valeur en douane) et des coûts fixes (dédouanement, transport intérieur,
    autres).
  - Résultats : CA net, coût total, résultat, taux de marge, taux de marque,
    seuil de rentabilité en unités.
  - Trois scénarios fictifs préchargés et historique local archivable.
  - Moteur de calcul pur (`calc.js`) partagé avec les tests.
- **Charte graphique noir et or** — feuille de style commune `outils/assets/theme.css`.
- **Tests automatisés** — `outils/tests/test-simulateur.test.mjs` : 10 tests
  sur données fictives (Node.js test runner), exécution :
  `node --test "outils/tests/*.test.mjs"`.
- **Documentation** — `outils/README.md` (usage, données, feuille de route).

### Notes

- Aucun service payant, aucune dépendance ajoutée.
- Aucun déploiement : outils à lancer en local.
- Données 100 % fictives ; données Pillaud Matériaux exclues du périmètre.
