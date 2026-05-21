import { auth, db } from './firebase-config.js';
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

let utenteAttivo = null;
let arrayImmagini = [];

onAuthStateChanged(auth, (user) => {
    if (user) {
        utenteAttivo = user;
        const contattoInput = document.getElementById('contatto');
        if (contattoInput && !contattoInput.value) {
            contattoInput.value = user.email;
        }
    } else {
        alert("Attenzione: devi essere loggato per pubblicare un annuncio.");
        window.location.href = 'index.html';
    }
});

const inputPotenza = document.getElementById('potenza');
const spanCv = document.getElementById('cv-preview');

if (inputPotenza && spanCv) {
    inputPotenza.addEventListener('input', () => {
        const kw = Number(inputPotenza.value);
        if (kw > 0) {
            const cv = Math.round(kw * 1.35962);
            spanCv.innerText = `(~ ${cv} CV)`;
        } else {
            spanCv.innerText = "";
        }
    });
}

const fotoInput = document.getElementById('foto');
if (fotoInput) {
    fotoInput.addEventListener('change', function(e) {
        const previewArea = document.getElementById('preview-area');
        previewArea.innerHTML = '';
        arrayImmagini = [];

        const files = e.target.files;
        for (let file of files) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const imgData = event.target.result;
                arrayImmagini.push(imgData);

                const imgThumb = document.createElement('img');
                imgThumb.src = imgData;
                previewArea.appendChild(imgThumb);
            };
            reader.readAsDataURL(file);
        }
    });
}

const carForm = document.getElementById('car-form');
if (carForm) {
    carForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!utenteAttivo) {
            alert("Errore: Utente non identificato.");
            return;
        }

        const annoVal = Number(document.getElementById('anno').value);
        if (annoVal < 1930) {
            alert("Attenzione: il sistema non accetta veicoli immatricolati prima del 1930.");
            return;
        }

        const datiAuto = {
            id_venditore: utenteAttivo.uid,
            email_venditore: utenteAttivo.email,
            marca: document.getElementById('marca').value.trim(),
            modello: document.getElementById('modello').value.trim(),
            prezzo: Number(document.getElementById('prezzo').value),
            km: Number(document.getElementById('km').value),
            anno: annoVal,
            proprietari: Number(document.getElementById('proprietari').value),
            cambio: document.getElementById('cambio').value,
            potenza: Number(document.getElementById('potenza').value),
            carburante: document.getElementById('carburante').value,
            contatto: document.getElementById('contatto').value.trim(),
            descrizione: document.getElementById('descrizione').value.trim(),
            immagini: arrayImmagini,
            creatoIl: serverTimestamp()
        };

        try {
            const btnSubmit = document.querySelector('.btn-pubblica');
            btnSubmit.disabled = true;
            btnSubmit.innerText = "Pubblicazione in corso...";

            await addDoc(collection(db, "annunci"), datiAuto);
            alert("Annuncio pubblicato con successo su InstaCar!");
            window.location.href = 'annunci.html';
        } catch (error) {
            console.error("Errore durante la pubblicazione:", error);
            alert("Errore: " + error.message);
            const btnSubmit = document.querySelector('.btn-pubblica');
            btnSubmit.disabled = false;
            btnSubmit.innerText = "Pubblica Inserzione";
        }
    });
}