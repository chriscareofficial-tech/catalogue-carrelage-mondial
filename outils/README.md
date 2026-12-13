# Outils internes H&C Paris / H&C Trading

Suite d'outils numériques internes, gratuits et sans backend : chaque outil est une
page web statique fonctionnant en local, avec les données stockées dans le navigateur
(localStorage) ou dans des fichiers JSON versionnés dans le dépôt.

**Charte graphique commune** : noir (#0b0b0d) et or (#d4af37) — feuille de style
partagée [`assets/theme.css`](assets/theme.css).

**Règles de conduite**

- Aucun service payant, aucune dépendance externe.
- Aucune donnée réelle dans le dépôt : les jeux de données fournis sont fictifs
  (suffixe « FICTIF ») et servent aux tests.
- Aucun déploiement ni publication sans autorisation explicite.
- Les données Pillaud Matériaux sont exclues du périmètre.
- Toute version est conservée dans l'historique git ; chaque évolution est
  consignée dans le [CHANGELOG](CHANGELOG.md).

## Lancer les outils en local

```bash
python3 -m http.server 8080
```

Puis ouvrir :

- CRM prospects & partenaires : http://localhost:8080/outils/crm-prospects/
- Simulateur de rentabilité : http://localhost:8080/outils/simulateur-rentabilite/

> Un serveur HTTP est nécessaire pour le simulateur (modules ES). Ouvrir les
> fichiers en `file://` ne suffit pas pour cet outil.

---

## 1. CRM — Gestion des prospects et partenaires

**Dossier** : [`crm-prospects/`](crm-prospects/) · **Version** : 1.0.0

Fiche d'un contact :

- Type : prospect, partenaire, fournisseur, client.
- Statut de l'affaire : nouveau, contacté, négociation, gagné, perdu.
- Coordonnées, pays, produit/activité, notes (historique, prochaine action…).

Fonctions :

- Ajout, modification, suppression de contacts (suppression avec confirmation).
- Recherche plein texte et filtres par type et par statut.
- Compteurs : total, prospects, partenaires, fournisseurs, clients, affaires gagnées.
- Export JSON (sauvegarde complète) et CSV (filtre courant, compatible Excel).
- Import JSON avec validation (schéma, e-mails, déduplication par société).
- Chargement du jeu de données fictives pour les tests ; bouton « Vider ».

**Données** : stockées dans `localStorage` (clé `hc-crm-contacts-v1`), jamais
transmises. Jeu de test : [`data/contacts-fictifs.json`](data/contacts-fictifs.json).

## 2. Simulateur de rentabilité H&C Trading

**Dossier** : [`simulateur-rentabilite/`](simulateur-rentabilite/) · **Version** : 1.0.0

Hypothèses saisies :

- Quantité, prix d'achat unitaire, fret unitaire.
- Assurance (% de la valeur d'achat), droits de douane (% de la valeur en douane,
  où valeur en douane = achat + fret + assurance).
- Coûts fixes de l'opération : dédouanement, transport intérieur, autres.
- Prix de vente unitaire et remise client.

Résultats calculés :

- Coût de revient unitaire détaillé (achat, fret, assurance, douane).
- Prix de vente net, marge variable unitaire.
- Chiffre d'affaires net, coût total, résultat de l'opération.
- Taux de marge (résultat / coûts) et taux de marque (résultat / CA).
- Seuil de rentabilité en unités et position de l'opération par rapport au seuil.

Trois scénarios fictifs préchargés (référence, pessimiste, optimiste) et un
historique local des simulations archivables et rechargeables.

**Moteur de calcul** : [`simulateur-rentabilite/calc.js`](simulateur-rentabilite/calc.js),
fonctions pures partagées entre l'interface et les tests automatisés.

## Tests

```bash
node --test "outils/tests/*.test.mjs"
```

Les tests couvrent : formules du simulateur (3 scénarios fictifs chiffrés),
validation des hypothèses, cohérence interne (CA − coût total = résultat) et
schéma du jeu de données fictif du CRM.

## Feuille de route

1. ✅ CRM prospects & partenaires (v1.0.0)
2. ✅ Simulateur de rentabilité H&C Trading (v1.0.0)
3. Tableau de bord financier (consolidation marges et trésorerie)
4. Site internet H&C trilingue (français, anglais, arabe)
5. Automatisation des échanges documentaires (devis, BL, factures)
6. Contrôles automatiques des calculs et des données (en partie couverts par les tests)
