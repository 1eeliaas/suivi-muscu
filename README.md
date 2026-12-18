# Suivi muscu

App perso (iPhone d'abord) pour suivre les séances de muscu, les calories, les steps et le poids.
Les données sont stockées dans le Google Sheet « Suivi muscu - données ».

- **Next.js** (export statique) + Tailwind, police Geist, thème sombre, hébergé sur **GitHub Pages**.
- Chiffres animés avec `@number-flow/react`, graphiques SVG maison (lecture au doigt).
- `apps-script/Code.gs` : petite API Google Apps Script qui lit et écrit dans le Sheet.
  L'app l'appelle directement depuis le téléphone, avec une clé secrète gardée sur le téléphone (jamais dans ce dépôt).

## 1. Brancher le Google Sheet

1. Ouvre le Sheet, puis **Extensions > Apps Script**.
2. Remplace tout le contenu par `apps-script/Code.gs`, et remplace `REMPLACE_MOI` par une longue phrase secrète (la « clé »).
3. **Déployer > Nouveau déploiement**, type **Application Web** : exécuter en tant que **moi**, accès **Tout le monde**.
4. Autorise, puis copie l'URL qui finit par `/exec`.

> Après chaque modification du script : **Déployer > Gérer les déploiements > Modifier > Nouvelle version**.

## 2. Ouvrir l'app

À la première ouverture, l'app demande le lien `/exec` et la clé. On peut aussi l'ouvrir une fois avec
`https://1eeliaas.github.io/suivi-muscu/?url=LIEN_EXEC&key=CLE` : l'app retient les deux et efface ce lien.

Sur l'iPhone : ouvre l'app dans Safari, **Partager > Sur l'écran d'accueil**.

## 3. Steps automatiques (Raccourci iPhone)

App **Raccourcis > Automatisation > Nouvelle automatisation > Heure de la journée**
(par ex. 23:30, tous les jours, **Exécuter immédiatement**). Actions :

1. **Rechercher des échantillons de santé** : Type = *Nombre de pas*, Date de début = *aujourd'hui*.
2. **Calculer les statistiques** : *Somme* des échantillons.
3. **Obtenir le contenu de l'URL** :
   - URL : le lien `/exec`
   - Méthode : **POST**
   - Corps de la requête : **JSON** avec `token` = la clé, `action` = `setSteps`, `steps` = *Statistiques*

La valeur du jour est remplacée à chaque envoi, pas additionnée.

## Publier

```bash
npm install
BASE_PATH=/suivi-muscu npm run build   # génère out/
```

Le contenu de `out/` (plus un fichier `.nojekyll`) est publié sur la branche `gh-pages`.
