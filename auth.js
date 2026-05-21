import { auth } from './firebase-config.js';
import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    onAuthStateChanged, 
    signOut 
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

const btnLoginSubmit = document.getElementById('btn-login-submit');
const btnRegSubmit = document.getElementById('btn-reg-submit');
const btnLogout = document.getElementById('btn-logout');
const wrapper = document.querySelector('.wrapper');


if (btnLoginSubmit) {
    btnLoginSubmit.onclick = () => {
        const email = document.getElementById('email-login').value;
        const pass = document.getElementById('pass-login').value;
        signInWithEmailAndPassword(auth, email, pass)
            .then(() => {
                alert("Login effettuato!");
                wrapper.classList.remove('active-popup');
            })
            .catch(err => alert("Errore: " + err.message));
    };
}


if (btnRegSubmit) {
    btnRegSubmit.onclick = () => {
        const email = document.getElementById('email-reg').value;
        const pass = document.getElementById('pass-reg').value;
        createUserWithEmailAndPassword(auth, email, pass)
            .then(() => {
                alert("Registrato con successo!");
                wrapper.classList.remove('active-popup');
            })
            .catch(err => alert("Errore: " + err.message));
    };
}


onAuthStateChanged(auth, (user) => {
    const authSection = document.getElementById('auth-section');
    const userSection = document.getElementById('user-logged');

    if (user) {
        authSection.style.display = 'none';
        userSection.style.display = 'block';
    } else {
        authSection.style.display = 'block';
        userSection.style.display = 'none';
    }
});

if (btnLogout) {
    btnLogout.onclick = () => signOut(auth);
}