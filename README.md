# Peter & Mako

Le tamagotchi à deux. Peter et Mako, deux petits avatars 3D, vivent dans une coque en forme d'œuf.
Chacun note ses repas et son humeur, voit la barre de vie et les repas du jour de l'autre, et lui envoie des câlins.

- **Messages** écrits et **vocaux** (jusqu'à 1 min), affichés en bulles de BD au-dessus de l'écran ; l'avatar bouge la bouche au rythme de la voix.
- **Statut 24 h** : une bulle de pensée au-dessus de chaque personnage, qui disparaît d'elle-même après 24 h.
- Fil de discussion façon BD sous les fiches, avec pastille des messages non lus.

## Utilisation

1. Ouvrir l'appli sur chaque téléphone et choisir « Je suis Peter » ou « Je suis Mako ».
2. L'un des deux touche « Créer notre espace » et envoie le lien à l'autre.
3. L'autre ouvre ce lien sur son téléphone : vous êtes connectés.

Sur iPhone : Safari > Partager > « Sur l'écran d'accueil ». Sur Android : menu > « Installer l'application ».

## Barre de vie

- Repas : 60 points pendant 3 h après le dernier repas, puis −10 points par heure.
- Humeur du jour : Super 40, Bien 32, Bof 20, Pas bien 10, Malade 4 (20 si rien n'est dit depuis 24 h).

## Partage (Firebase)

Les données passent par une base Firebase Realtime Database gratuite.

1. Créer un projet sur https://console.firebase.google.com (Analytics inutile).
2. Créer une **Realtime Database** (région Europe), en mode verrouillé.
3. Onglet **Règles** : coller le contenu de `database.rules.json`, puis Publier.
4. Copier l'adresse de la base (par ex. `https://xxx-default-rtdb.europe-west1.firebasedatabase.app`) dans `firebase-config.js`.

L'appli parle directement à la base (REST et flux en direct), sans SDK ni clé.

Sans configuration, l'appli fonctionne sur un seul téléphone.

**Confidentialité** : chaque couple a son propre espace, désigné par une clé aléatoire de 24 caractères contenue dans le lien partagé.
La base refuse toute lecture en dehors d'un espace précis : seule une personne qui a le lien peut voir les données.
Ne publiez jamais ce lien.

## Fichiers

- `index.html` : l'interface, la barre de vie, la synchronisation
- `avatars.js` + `avatars/` : les deux personnages 3D (three.js + three-vrm), expressions et animations
- `firebase-config.js` : configuration Firebase
- `database.rules.json` : règles de sécurité de la base
- `sw.js`, `manifest.json`, `icons/` : installation sur l'écran d'accueil et usage hors ligne
- `vendor/` : three.js 0.169 et @pixiv/three-vrm 3.4 (licence MIT)

## Crédits

Les personnages partent des modèles d'exemple VRoid « HairSample_Male » et « Sendagaya Shino » (VRoid Project, licence CC0), recolorés et adaptés : peau, cheveux, yeux, barbe, vêtements, bonnet en crochet.
