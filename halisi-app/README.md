# Halisi

Application mobile en français qui guide les entrepreneurs dans une évaluation de financement.

## Solution mise en place

L’application rassemble les étapes dans un parcours simple : vérification du visage, informations du projet, questionnaire et résultat. L’accueil, le profil et l’historique sont accessibles séparément.

À la première démarche, le visage est inscrit auprès de Halisi. Pour les démarches suivantes, l’application envoie une nouvelle image afin de vérifier qu’il s’agit de la même personne. L’utilisateur saisit ensuite le montant demandé et son revenu annuel, puis répond aux dix questions. Le résultat affiche les informations retournées par Halisi, sans créer de score ou de motif absent de la réponse.

Le nom, le thème et l’historique sont conservés sur l’appareil.

## Installation et utilisation

Prérequis : Node.js, npm et Expo Go installé sur le téléphone.

1. Installer les dépendances à la racine du projet :

   ```powershell
   npm install
   ```

2. Créer un fichier `.env` à la racine et y placer la clé fournie par Halisi :

   ```env
   EXPO_PUBLIC_HALISI_API_KEY=votre_cle
   ```

3. Démarrer l’application :

   ```powershell
   npm run start -- --tunnel
   ```

4. Scanner le code QR avec Expo Go.
5. Appuyer sur « Entrer dans mon espace », puis sur « Nouvelle démarche ».
6. Accepter la vérification du visage et suivre les indications de la caméra.
7. Saisir le montant demandé et le revenu annuel en USD.
8. Répondre aux dix questions, puis appuyer sur « Terminer ».
9. Consulter le résultat dans l’application ou retrouver la démarche dans « Historique ».

Dans « Profil », l’utilisateur peut enregistrer son nom et choisir le thème clair, sombre ou automatique.

## Utilisation de l’API Halisi

Les appels sont envoyés à `https://api.halisi.ai/v1`. La clé du fichier `.env` est transmise dans l’en-tête `Ocp-Apim-Subscription-Key`.

- `POST /biometric-enrollment` reçoit une image JPEG redimensionnée et encodée en Base64. L’application conserve l’identifiant et la signature retournés pour les vérifications suivantes.
- `POST /biometric-verification` reçoit une nouvelle image, l’identifiant et la signature de l’inscription. L’application continue le parcours uniquement si Halisi confirme la correspondance.
- `POST /credit-risk-assessment` reçoit la devise USD, le montant demandé, le revenu annuel et les réponses `q001` à `q010`. Les choix sont affichés en français; les valeurs envoyées suivent le format attendu par l’API.

L’écran de résultat affiche le niveau de risque, le taux indicatif, le motif ou le conseil uniquement lorsque ces informations sont présentes dans la réponse Halisi.
