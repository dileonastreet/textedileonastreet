# SouqCopy — source du site

## Lancer localement

Prérequis : Node.js 18 ou supérieur. Le site n’utilise aucune dépendance npm.

```bash
node server.js
```

Ouvrir ensuite http://localhost:3000. Le serveur utilise le port indiqué par la variable d’environnement `PORT` ou, par défaut, le port 3000.

## Fichiers principaux

- `public/index.html` : interface arabe RTL.
- `public/styles.css` : styles adaptatifs.
- `public/app.js` : génération locale des textes, scores heuristiques et analyse locale d’images/vidéos.
- `server.js` : serveur statique Node.js.
- `app.config.ts` : métadonnée logo du projet Manus.
- `public/manus-routes.json` : manifeste de route.

La génération des textes et l’analyse des fichiers sont locales et fondées sur des règles; elles ne constituent pas une prédiction des ventes. Les fichiers téléversés restent dans le navigateur.
