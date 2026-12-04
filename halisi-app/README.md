# Halisi

Application mobile en français pour accompagner une évaluation de financement.

## Fonctionnalités

- Accueil et présentation de Halisi.
- Inscription et vérification du visage.
- Saisie du montant demandé et du revenu annuel.
- Questionnaire de dix questions et affichage du résultat fourni par Halisi.
- Historique des évaluations et profil avec choix du thème.

## Installation

Prérequis : Node.js, npm et Expo Go installé sur le téléphone.

1. Installer les dépendances :

   ```powershell
   npm install
   ```

2. Créer un fichier `.env` à la racine du projet et y ajouter la clé fournie par Halisi :

   ```env
   EXPO_PUBLIC_HALISI_API_KEY=votre_cle
   ```

3. Démarrer l’application :

   ```powershell
   npm run start -- --tunnel
   ```

4. Scanner le code QR affiché avec Expo Go.

## Utilisation

1. Appuyer sur « Entrer dans mon espace ».
2. Dans Profil, enregistrer son nom et choisir un thème si souhaité.
3. Depuis l’accueil, appuyer sur « Nouvelle démarche » et accepter la vérification du visage.
4. Inscrire son visage lors de la première démarche ou le vérifier lors des suivantes.
5. Saisir le montant demandé et le revenu annuel en USD.
6. Répondre aux dix questions, puis appuyer sur « Terminer ».
7. Consulter le résultat et retrouver les démarches précédentes dans Historique.
