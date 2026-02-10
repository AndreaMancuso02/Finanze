import { auth } from './firebase-config.js';
import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword,
    updateProfile 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const signUpButton = document.getElementById('signUp');
const signInButton = document.getElementById('signIn');
const container = document.getElementById('main-container');

// Switch schermate
signUpButton.addEventListener('click', () => {
    container.classList.add("active");
});

signInButton.addEventListener('click', () => {
    container.classList.remove("active");
});

// LOGIN
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;
    const msg = document.getElementById('login-message');

    try {
        msg.style.color = "#64ffda";
        msg.textContent = "Verifica credenziali...";
        await signInWithEmailAndPassword(auth, email, password);
        msg.textContent = "Accesso eseguito!";
        setTimeout(() => window.location.href = "dashboard.html", 1000);
    } catch (error) {
        msg.style.color = "#ff4d4d";
        msg.textContent = "Errore: Email o Password errata.";
        setTimeout(() => { msg.textContent = ""; }, 3000);
    }
});

// REGISTRAZIONE
document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inputs = e.target.querySelectorAll('input');
    const nome = inputs[0].value;
    const email = inputs[1].value;
    const password = inputs[2].value;
    const msg = document.getElementById('login-message');

    try {
        msg.style.color = "#64ffda";
        msg.textContent = "Creazione account...";
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: nome });
        msg.textContent = "Registrazione completata!";
        setTimeout(() => { 
            msg.textContent = ""; 
            container.classList.remove("active"); 
        }, 2000);
    } catch (error) {
        msg.style.color = "#ff4d4d";
        msg.textContent = "Errore: " + error.message;
    }
});