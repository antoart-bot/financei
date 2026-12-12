
import { auth, db, onAuthStateChanged } from "./firebase.js";

onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("Firebase conectado!");
    console.log("Usuário autenticado:", user.uid);
  } else {
    console.log("Firebase conectado, mas nenhum usuário está logado.");
  }
});

console.log("Firestore inicializado:", !!db);
