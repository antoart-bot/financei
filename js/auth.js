import { auth, db } from "../firebase.js";
import { onAuthStateChanged, signInAnonymously, signOut } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { toast } from "./utils.js";

// Abre uma sessão anônima automaticamente. O Firebase mantém o mesmo UID
// neste navegador, permitindo que as regras do Firestore continuem privadas.
export function requireUser(onReady) {
  let creatingSession = false;
  let readyUid = null;

  return onAuthStateChanged(auth, async user => {
    if (!user) {
      if (creatingSession) return;
      creatingSession = true;
      try {
        await signInAnonymously(auth);
      } catch (error) {
        console.error("Falha ao iniciar sessão anônima:", error);
        toast("Não foi possível iniciar o FINANCI. Habilite o login anônimo no Firebase Authentication.", "error");
      } finally {
        creatingSession = false;
      }
      return;
    }

    // O FINANCI usa somente sessão anônima; não exige e-mail ou senha.
    if (!user.isAnonymous) {
      if (creatingSession) return;
      creatingSession = true;
      try {
        await signOut(auth);
        await signInAnonymously(auth);
      } catch (error) {
        console.error("Não foi possível trocar para sessão anônima:", error);
        toast("Não foi possível iniciar uma sessão sem login.", "error");
      } finally {
        creatingSession = false;
      }
      return;
    }

    if (readyUid === user.uid) return;
    try {
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, { name: "Meu FINANCI", email: "", anonymous: true, createdAt: serverTimestamp() });
      }
      readyUid = user.uid;
      document.querySelectorAll("[data-user-email]").forEach(el => el.textContent = "Meu FINANCI");
      onReady?.(user);
    } catch (error) {
      console.error("Erro ao carregar os dados:", error);
      toast("Não foi possível carregar seus dados. Verifique sua conexão e as regras do Firestore.", "error");
    }
  });
}

// Não há botão de sair no modo pessoal; a sessão anônima é mantida pelo Firebase.
export async function logout() {
  toast("O FINANCI está configurado para abrir automaticamente, sem login.");
}
