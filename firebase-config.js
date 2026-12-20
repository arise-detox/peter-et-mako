// Configuration Firebase (Realtime Database) pour partager les données entre les deux téléphones.
// Ces valeurs ne sont pas secrètes : la protection vient des règles de la base (database.rules.json)
// et du lien privé « espace à deux » que seuls Peter et Mako possèdent.
// Laisser à null tant que le projet Firebase n'est pas créé : l'appli marche alors sur un seul téléphone.
window.PM_FIREBASE = null;
/* Exemple :
window.PM_FIREBASE = {
  apiKey: "...",
  authDomain: "....firebaseapp.com",
  databaseURL: "https://...-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "...",
  appId: "..."
};
*/
