# TileFinder

Moteur de recherche de références de carrelage, pensé pour le mobile.

Application web (PWA) sans dépendance ni backend : installez-la sur votre téléphone
(« Ajouter à l'écran d'accueil ») et retrouvez les références par recherche texte ou
par filtres (matière, couleur, format, finition, usage, marque). Fonctionne hors ligne.

## Lancer en local

```bash
python3 -m http.server 8080
```

Puis ouvrir http://localhost:8080.

> Un serveur HTTP est nécessaire pour le service worker ; ouvrir le fichier
> directement (`file://`) ne suffit pas.

## Déploiement

C'est un site statique : déposez le dossier sur n'importe quel hébergeur statique
(GitHub Pages, Netlify, Vercel…). Avec GitHub Pages, activer Pages sur la branche
principale suffit.

## Données

`data/tiles.json` contient un catalogue de démarrage indicatif de références des
grands fabricants (Marazzi, Porcelanosa, Atlas Concorde, Florim, Casalgrande Padana,
Iris Ceramica, Ragno, Cerim, Vives, Grespania, Saloni, Tau, Daltile, Villeroy & Boch,
Lea Ceramiche, Refin, Panaria…).

Chaque fiche renvoie vers le site officiel de la marque : vérifiez toujours la
référence et la disponibilité auprès du fabricant.

### Enrichir le catalogue

Ajoutez un objet par référence dans `data/tiles.json` :

```json
{
  "ref": "Nom de la référence",
  "marque": "Marque",
  "gamme": "Gamme",
  "matiere": "grès cérame",
  "couleur": "blanc",
  "format": "60x120",
  "finition": "mat",
  "usage": "sol et mur",
  "url": "https://site-du-fabricant"
}
```

Les listes des filtres se construisent automatiquement à partir des données.

## Structure

```
index.html            Interface (recherche + filtres)
styles.css            Design mobile-first
app.js                Moteur de recherche et rendu
sw.js                 Service worker (mode hors ligne)
manifest.webmanifest  Manifest PWA (installation)
data/tiles.json       Catalogue de références
icons/icon.svg        Icône de l'application
outils/               Outils internes H&C (CRM, simulateur…)
```

## Outils internes H&C

Les outils internes H&C Paris / H&C Trading (gestion des prospects et
partenaires, simulateur de rentabilité Trading…) sont documentés dans
[`outils/README.md`](outils/README.md), avec leur historique de versions dans
[`outils/CHANGELOG.md`](outils/CHANGELOG.md).
