# Halisi

Halisi est une application mobile en français qui accompagne les entrepreneurs dans une démarche d’évaluation de financement. Elle réunit la vérification biométrique, les informations du projet, un questionnaire et la consultation du résultat dans un même parcours.

## Fonctionnalités

- Vérification biométrique avec l’API Halisi.
- Saisie du montant de financement demandé et du revenu annuel.
- Questionnaire de dix questions sur le projet.
- Affichage des informations de risque et de financement retournées par Halisi.
- Historique des évaluations conservé sur l’appareil.
- Profil avec enregistrement du nom et choix du thème clair, sombre ou automatique.

## Comment la solution est appliquée

L’application guide l’utilisateur étape par étape. Lors d’une première démarche, elle envoie une image à Halisi pour inscrire le visage. Pour les démarches suivantes, elle transmet une nouvelle image avec les informations de référence enregistrées afin de vérifier la correspondance.

Après la vérification, l’utilisateur indique le montant demandé et son revenu annuel, puis répond aux dix questions. Les choix sont présentés en français dans l’application et transmis dans le format attendu par l’API. Le résultat affiche les informations présentes dans la réponse de Halisi, sans inventer de score, de motif ou de conseil.

Le nom, le thème et l’historique sont conservés localement sur l’appareil. La référence biométrique est stockée de manière sécurisée sur l’appareil.

## Installation et démarrage

### Prérequis

- Node.js et npm
- Expo Go installé sur un téléphone
- Une connexion Internet
- Une clé API Halisi

### Installer et lancer l’application

1. Installer les dépendances à la racine du projet :

   ```powershell
   npm install
   ```

2. Créer un fichier `.env` à la racine du projet et y ajouter la clé fournie par Halisi :

   ```env
   EXPO_PUBLIC_HALISI_API_KEY=votre_cle_api
   ```

3. Démarrer le serveur Expo :

   ```powershell
   npm run start -- --tunnel
   ```

4. Scanner le code QR affiché dans le terminal avec Expo Go.

Si la clé API est ajoutée ou modifiée pendant que le serveur Expo est lancé, redémarrer le serveur pour que la configuration soit prise en compte.

## Utiliser l’application

1. Ouvrir l’application dans Expo Go et appuyer sur « Entrer dans mon espace ».
2. Appuyer sur « Nouvelle démarche ».
3. Accepter l’accès à la caméra et suivre les indications pour la vérification du visage.
4. Saisir le montant de financement demandé et le revenu annuel en USD.
5. Répondre aux dix questions, puis appuyer sur « Terminer ».
6. Consulter le résultat affiché par l’application.
7. Ouvrir « Historique » pour retrouver les évaluations enregistrées.
8. Ouvrir « Profil » pour enregistrer son nom ou modifier le thème.

Lors de la première démarche, l’application procède à l’inscription biométrique. Pour les démarches suivantes, elle effectue une vérification à partir de la référence déjà enregistrée.

## Utilisation de l’API Halisi

Les requêtes sont envoyées directement à `https://api.halisi.ai/v1`. La clé définie dans `.env` est transmise dans l’en-tête `Ocp-Apim-Subscription-Key`.

### Inscription biométrique

`POST /biometric-enrollment`

L’application envoie une image JPEG redimensionnée et encodée en Base64. Halisi retourne un identifiant et une signature que l’application conserve pour les vérifications ultérieures.

### Vérification biométrique

`POST /biometric-verification`

L’application envoie une nouvelle image, ainsi que l’identifiant et la signature retournés lors de l’inscription. La démarche continue si Halisi confirme la correspondance.

### Évaluation du risque de crédit

`POST /credit-risk-assessment`

L’application envoie la devise USD, le montant demandé, le revenu annuel et les réponses aux questions sous les identifiants `q001` à `q010`. Les libellés affichés sont en français; les valeurs transmises respectent le format attendu par l’API.

Lorsque ces données sont présentes dans la réponse, l’écran de résultat affiche le niveau de risque, le taux indicatif, le motif de décision et les conseils retournés par Halisi.

## Configuration de la clé API

La clé doit être placée dans le fichier `.env` et ne doit pas être écrite directement dans le code source. La variable `EXPO_PUBLIC_HALISI_API_KEY` est intégrée à l’application par Expo; utiliser une clé adaptée aux essais et aux démonstrations.
