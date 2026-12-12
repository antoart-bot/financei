
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDYn639MVHjq9jf7CnPflYiEKR8D9lRjaI",
  authDomain: "fina-72f2d.firebaseapp.com",
  projectId: "fina-72f2d",
  storageBucket: "fina-72f2d.firebasestorage.app",
  messagingSenderId: "101359811473",
  appId: "1:101359811473:web:9bb2e30c276ec1b2467830",
  measurementId: "G-33C2XFWPTC"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
};
