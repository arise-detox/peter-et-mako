// Base Firebase Realtime Database qui partage les données entre les deux téléphones.
// La protection vient des règles de la base (database.rules.json) : on ne peut lire ou écrire
// qu'un espace précis, désigné par la clé secrète du lien « espace à deux ».
window.PM_FIREBASE = {
  databaseURL: "https://peter-et-mako-default-rtdb.europe-west1.firebasedatabase.app"
};
