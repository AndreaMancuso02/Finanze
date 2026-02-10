import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBPNt89myhmPmT8YbApyjpOWAJkGCQlk0Q",
  authDomain: "finanze-6f107.firebaseapp.com",
  projectId: "finanze-6f107",
  storageBucket: "finanze-6f107.firebasestorage.app",
  messagingSenderId: "283852791063",
  appId: "1:283852791063:web:997796a4b362619523ab52",
  measurementId: "G-9ZYBMS81P7"
};

const app = initializeApp(firebaseConfig);

// Esportiamo i servizi pronti all'uso
export const auth = getAuth(app);
export const db = getFirestore(app);