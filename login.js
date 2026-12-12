
import {
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "./firebase.js";

const form = document.getElementById("authForm");
const title = document.getElementById("authTitle");
const description = document.getElementById("authDescription");
const submit = document.getElementById("authSubmit");
const toggle = document.getElementById("authToggle");
const message = document.getElementById("authMessage");

let creatingAccount = false;

onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "index.html";
  }
});

toggle.addEventListener("click", () => {
  creatingAccount = !creatingAccount;

  title.textContent = creatingAccount
    ? "Crie sua conta."
    : "Bem-vindo de volta.";

  description.textContent = creatingAccount
    ? "Comece a organizar sua vida financeira."
    : "Entre para acessar sua organização financeira.";

  submit.textContent = creatingAccount
    ? "Criar minha conta"
    : "Entrar na minha conta";

  toggle.textContent = creatingAccount
    ? "Já tenho uma conta"
    : "Criar conta";

  message.textContent = "";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;

  submit.disabled = true;
  submit.textContent = "Aguarde...";
  message.textContent = "";

  try {
    if (creatingAccount) {
      await createUserWithEmailAndPassword(auth, email, password);
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }

    message.style.color = "#91c6a0";
    message.textContent = "Acesso confirmado!";

  } catch (error) {
    const errors = {
      "auth/invalid-email": "Digite um e-mail válido.",
      "auth/user-not-found": "Conta não encontrada.",
      "auth/wrong-password": "Senha incorreta.",
      "auth/invalid-credential": "E-mail ou senha incorretos.",
      "auth/email-already-in-use": "Este e-mail já está cadastrado.",
      "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
      "auth/network-request-failed": "Verifique sua conexão com a internet."
    };

    message.style.color = "#ed679e";
    message.textContent = errors[error.code] || "Não foi possível realizar a operação.";

  } finally {
    submit.disabled = false;
    submit.textContent = creatingAccount
      ? "Criar minha conta"
      : "Entrar na minha conta";
  }
});
