import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

if (!firebaseConfig?.apiKey || firebaseConfig.apiKey === "SUA_API_KEY") {
  throw new Error("Configure o firebase-config.js antes de usar o FINANCI.");
}
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
