# Suivi muscu

App perso (iPhone d'abord) pour suivre les séances de muscu, les calories, les steps et le poids.
Les données sont stockées dans le Google Sheet « Suivi muscu - données ».

- **Next.js** (App Router) + Tailwind, police Geist, thème sombre.
- Chiffres animés avec `@number-flow/react`, graphiques SVG maison (lecture au doigt).
- `apps-script/Code.gs` : petite API Google Apps Script qui lit/écrit dans le Sheet.
- `src/app/api/data` : relaie l'app vers le script (le jeton reste côté serveur).
- `src/app/api/steps` : point d'entrée du Raccourci iPhone pour envoyer les pas de Santé.

## 1. Brancher le Google Sheet

1. Ouvre le Sheet, puis **Extensions > Apps Script**.
2. Remplace tout le contenu de `Code.gs` par le fichier `apps-script/Code.gs`.
3. En haut du fichier, remplace `REMPLACE_MOI` par une longue phrase secrète.
4. **Déployer > Nouveau déploiement**, type **Application Web** :
   - Exécuter en tant que : **moi**
   - Qui a accès : **Tout le monde**
5. Autorise l'accès quand Google le demande, puis copie l'URL qui finit par `/exec`.

> Après chaque modification du script : **Déployer > Gérer les déploiements > Modifier > Nouvelle version**.

## 2. Mettre en ligne sur Vercel

1. Importe ce dépôt sur [vercel.com/new](https://vercel.com/new).
2. Ajoute les variables d'environnement (voir `.env.example`) :
   - `SHEET_API_URL` : l'URL `/exec` de l'étape 1
   - `SHEET_TOKEN` : la phrase secrète mise dans `Code.gs`
   - `APP_PIN` : le code à taper à l'ouverture de l'app
3. Déploie.

Sur l'iPhone : ouvre l'URL dans Safari, **Partager > Sur l'écran d'accueil**.

## 3. Steps automatiques (Raccourci iPhone)

App **Raccourcis > Automatisation > Nouvelle automatisation > Heure de la journée**
(par ex. 23:30, tous les jours, **Exécuter immédiatement**). Actions :

1. **Rechercher des échantillons de santé** : Type = *Nombre de pas*, Date de début = *aujourd'hui*.
2. **Calculer les statistiques** : *Somme* des échantillons.
3. **Obtenir le contenu de l'URL** :
   - URL : `https://TON-APP.vercel.app/api/steps`
   - Méthode : **POST**
   - En-têtes : `x-pin` = ton `APP_PIN`
   - Corps de la requête : **JSON**, clé `steps` = *Statistiques*

Tu peux créer plusieurs automatisations dans la journée : la valeur du jour est remplacée, pas additionnée.

## Développement

```bash
npm install
cp .env.example .env.local   # puis remplis les valeurs
npm run dev
```
