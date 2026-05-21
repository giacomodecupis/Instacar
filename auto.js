import { auth, db } from './firebase-config.js';
import { doc, getDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

const params = new URLSearchParams(window.location.search);
const id = params.get('id');

async function caricaDettaglio() {
    if (!id) {
        document.getElementById('marca-modello').innerText = "Annuncio non trovato";
        return;
    }

    const docRef = doc(db, "annunci", id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const auto = docSnap.data();

        document.getElementById('marca-modello').innerText = `${auto.marca} ${auto.modello}`;
        document.getElementById('prezzo-auto').innerText = `${toLocaleStringSafe(auto.prezzo)} €`;
        document.getElementById('val-anno').innerText = auto.anno || "N/D";
        document.getElementById('val-km').innerText = `${toLocaleStringSafe(auto.km)} km`;
        document.getElementById('val-carb').innerText = auto.carburante || "N/D";
        document.getElementById('val-prop').innerText = auto.proprietari || "1";
        document.getElementById('val-cambio').innerText = auto.cambio || "N/D";
        
        if (auto.potenza) {
            const kw = Number(auto.potenza);
            const cv = Math.round(kw * 1.35962);
            document.getElementById('val-potenza').innerHTML = `${kw} kW <span style="font-size: 0.85em; color: #aaa; font-weight: 500;">(${cv} CV)</span>`;
        } else {
            document.getElementById('val-potenza').innerText = "N/D";
        }

        document.getElementById('descrizione-auto').innerText = auto.descrizione || "Nessuna descrizione fornita dal venditore.";
        document.getElementById('email-venditore').innerText = auto.contatto || auto.email_venditore;

        const containerImg = document.getElementById('contenitore-immagini');
        if (auto.immagini && auto.immagini.length > 0) {
            let indiceImmagine = 0;

            containerImg.innerHTML = `
                <div class="carousel-wrapper">
                    <button id="prev-img" class="carousel-btn">&#10094;</button>
                    <img id="main-img" src="${auto.immagini[0]}" alt="Immagine Auto">
                    <button id="next-img" class="carousel-btn">&#10095;</button>
                </div>
                <div id="contatore-img">1 / ${auto.immagini.length}</div>
            `;

            const imgElement = document.getElementById('main-img');
            const contatore = document.getElementById('contatore-img');

            document.getElementById('prev-img').onclick = () => {
                indiceImmagine = (indiceImmagine > 0) ? indiceImmagine - 1 : auto.immagini.length - 1;
                imgElement.src = auto.immagini[indiceImmagine];
                contatore.innerText = `${indiceImmagine + 1} / ${auto.immagini.length}`;
            };

            document.getElementById('next-img').onclick = () => {
                indiceImmagine = (indiceImmagine < auto.immagini.length - 1) ? indiceImmagine + 1 : 0;
                imgElement.src = auto.immagini[indiceImmagine];
                contatore.innerText = `${indiceImmagine + 1} / ${auto.immagini.length}`;
            };
        } else {
            containerImg.innerHTML = `<div class="carousel-wrapper" style="display:flex; align-items:center; justify-content:center; background:#1a1a1a;"><p style="color: gray;">Nessuna immagine disponibile</p></div>`;
        }

        onAuthStateChanged(auth, (user) => {
            const box = document.getElementById('contatto-box');

            if (user && user.uid === auto.id_venditore) {
                const actionDiv = document.createElement('div');
                actionDiv.innerHTML = `
                    <button id="elimina-annuncio" class="btn-normale" style="background:#dc3545; color:white;">Elimina Annuncio</button>
                `;
                box.appendChild(actionDiv);
                
                document.getElementById('elimina-annuncio').onclick = async() => {
                    if (confirm("Sei sicuro di voler eliminare definitivamente questo annuncio?")) {
                        await deleteDoc(docRef);
                        window.location.href = "annunci.html";
                    }
                };
            } else {
                const btnChat = document.createElement('button');
                btnChat.id = 'btn-chat';
                btnChat.className = 'btn-pubblica';
                btnChat.innerText = '💬 Avvia Chat';
                box.appendChild(btnChat);

                btnChat.addEventListener('click', () => {
                    if (!user) {
                        alert("Devi effettuare l'accesso per contattare il venditore!");
                    return;
                    }
                window.location.href = `chat.html?annuncio=${id}&venditore=${auto.id_venditore}&compratore=${user.uid}&email_compratore=${encodeURIComponent(user.email)}`;
                });
            }
        });
    } else {
        document.getElementById('marca-modello').innerText = "Annuncio non trovato";
    }
}

function toLocaleStringSafe(val) {
    if(!val) return "0";
    return Number(val).toLocaleString('it-IT');
}

caricaDettaglio();