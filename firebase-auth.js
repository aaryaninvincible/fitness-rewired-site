import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const USER_KEY = "pt_user";

const config = window.FIREBASE_CONFIG;
const statusEl = document.getElementById("auth-status");
const signedInEl = document.getElementById("signed-in-box");
const signedInEmailEl = document.getElementById("signed-in-email");
const signOutBtn = document.getElementById("sign-out-btn");

const setMessage = (msg, isError = false) => {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "#fb7185" : "#9ca3af";
};

if (!config || !config.apiKey || config.apiKey.includes("YOUR_FIREBASE")) {
  setMessage("Add your Firebase config in firebase-config.js to enable login/signup.", true);
} else {
  const app = initializeApp(config);
  const auth = getAuth(app);

  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = document.getElementById("login-email")?.value || "";
      const password = document.getElementById("login-password")?.value || "";
      try {
        await signInWithEmailAndPassword(auth, email, password);
        setMessage("Login successful.");
      } catch (err) {
        setMessage(err?.message || "Unable to login.", true);
      }
    });
  }

  if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = document.getElementById("signup-email")?.value || "";
      const password = document.getElementById("signup-password")?.value || "";
      try {
        await createUserWithEmailAndPassword(auth, email, password);
        setMessage("Account created and signed in.");
      } catch (err) {
        setMessage(err?.message || "Unable to create account.", true);
      }
    });
  }

  if (signOutBtn) {
    signOutBtn.addEventListener("click", async () => {
      await signOut(auth);
    });
  }

  onAuthStateChanged(auth, (user) => {
    if (user?.email) {
      localStorage.setItem(USER_KEY, JSON.stringify({ email: user.email }));
      if (signedInEl) signedInEl.hidden = false;
      if (signedInEmailEl) signedInEmailEl.textContent = user.email;
    } else {
      localStorage.removeItem(USER_KEY);
      if (signedInEl) signedInEl.hidden = true;
      if (signedInEmailEl) signedInEmailEl.textContent = "";
    }
  });
}

const loginTab = document.querySelector("[data-auth-tab='login']");
const signupTab = document.querySelector("[data-auth-tab='signup']");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const showTab = (tab) => {
  const loginActive = tab === "login";
  loginForm?.classList.toggle("is-active", loginActive);
  signupForm?.classList.toggle("is-active", !loginActive);
  loginTab?.classList.toggle("primary-btn", loginActive);
  loginTab?.classList.toggle("secondary-btn", !loginActive);
  signupTab?.classList.toggle("primary-btn", !loginActive);
  signupTab?.classList.toggle("secondary-btn", loginActive);
};

loginTab?.addEventListener("click", () => showTab("login"));
signupTab?.addEventListener("click", () => showTab("signup"));
showTab("login");

