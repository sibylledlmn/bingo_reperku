# Bingo Festival

Application web de bingo multijoueur en temps réel conçue pour animer un festival entre amis.
Chaque joueur reçoit une grille 4×4 personnalisée et valide ses cases en soumettant des preuves (photos ou déclarations). Un·e administrateur·rice valide les soumissions en direct.

## Aperçu

- Grilles générées automatiquement selon un niveau de difficulté par case
- Soumission de preuves avec ou sans photo
- Validation en temps réel par l'administrateur·rice
- Classement live avec gestion des points et des pénalités
- Détection automatique des bingos (lignes, colonnes, diagonales)
- Défi "sosie" : soumission photo bonus
- Connexion par sélection de prénom + code PIN à 4 chiffres

## Stack technique

- **Vue 3** — Composition API (`<script setup>`)
- **Vite** — build et dev server
- **Firebase Firestore** — base de données temps réel
- **Firebase Storage** — stockage des photos
- **Firebase Hosting** — hébergement

## Structure du projet

```
src/
├── components/
│   ├── AdminPanel.vue       # Interface de validation (admin uniquement)
│   ├── BingoGrid.vue        # Grille 4×4 du joueur
│   ├── Leaderboard.vue      # Classement en temps réel
│   ├── Login.vue            # Authentification par PIN
│   ├── LookalikeModal.vue   # Soumission du défi sosie
│   ├── SplashScreen.vue     # Écran de chargement
│   └── ValidationModal.vue  # Soumission d'une case
├── firebase/
│   ├── config.js            # Initialisation Firebase
│   ├── data.js              # Participants et propositions
│   └── firestore.js         # Opérations base de données
└── App.vue                  # Composant racine
```

## Règles du jeu

| Événement | Points |
|---|---|
| Case validée | +1 / +2 / +3 pts selon difficulté |
| Premier·e à faire valider une case partagée (sans photo) | +1 pt bonus |
| Premier·e à faire valider une case partagée (avec photo) | +2 pts bonus |
| Bingo — 1er joueur à compléter une ligne | +5 pts |
| Bingo — 1er joueur à compléter une colonne | +5 pts |
| Bingo — 1er joueur à compléter une diagonale | +5 pts |
| Défi sosie approuvé | +3 pts |
| Pénalité | −1 pt |
| 3 pénalités | Exclusion du jeu |

> Plusieurs joueurs peuvent avoir la même case dans leur grille. Le bonus de première soumission revient au premier qui la fait valider. Les +5 pts de bingo sont attribués **une seule fois par catégorie** (ligne, colonne, diagonale) à l'échelle de toute la partie.

### Pénalités et exclusion

L'administrateur·rice peut infliger des pénalités à un joueur (par exemple pour une soumission abusive ou un comportement contraire aux règles). Chaque pénalité retire **1 point**. À **3 pénalités**, le joueur est **exclu de la partie** : sa grille disparaît et il ne peut plus soumettre de cases. Les pénalités peuvent être annulées par l'administrateur·rice à tout moment.

Les cases sont réparties par difficulté : **8 faciles**, **7 moyennes**, **1 difficile** par grille.
Un joueur ne reçoit jamais une case qui mentionne son propre prénom.

## Lancer le projet en local

Ce projet nécessite un projet Firebase personnel. Voici les étapes :

1. Créer un projet sur [console.firebase.google.com](https://console.firebase.google.com)
2. Activer **Firestore Database**, **Storage** et **Authentication**
3. Copier le fichier `.env.example` en `.env` et y renseigner les clés de ton projet Firebase
4. Installer les dépendances et lancer le serveur :

```bash
npm install
npm run dev
```

## Déployer sur Firebase Hosting

```bash
npm run build
firebase deploy --only hosting
```

## Configuration Firebase

Les clés Firebase sont chargées depuis un fichier `.env` (non versionné). Un fichier `.env.example` est fourni comme modèle.
Le projet cible pour le déploiement est défini dans `.firebaserc`.

## Lancer / cacher le jeu

Depuis le panneau admin, un bouton permet de contrôler la visibilité des grilles :

- **🚀 Lancer le jeu** — rend les grilles visibles pour tous les joueurs
- **🔒 Cacher les grilles** — remet les joueurs en écran d'attente sans perdre leurs données

Cet état est synchronisé en temps réel via Firestore : dès que l'admin bascule le bouton, tous les joueurs connectés voient le changement instantanément.

## Ajouter des participants ou des propositions

Tout se passe dans `src/firebase/data.js` :

- **`participants`** — liste des joueurs avec nom, PIN, et rôle admin
- **`propositions`** — cases du bingo avec texte, difficulté, besoin de photo, et mentions