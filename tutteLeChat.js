import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { collection, query, onSnapshot, getDoc, doc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

onAuthStateChanged(auth, (user) => {
    if (user) {
        caricaCentroMessaggi(user);
    } else {
        alert("Devi accedere per visualizzare le chat.");
        window.location.href = "index.html";
    }
});

async function caricaCentroMessaggi(user) {
    const contenitore = document.getElementById('lista-completa-chat');
    const q = query(collection(db, "messaggi"));

    onSnapshot(q, async(snapshot) => {
        const conversazioniMap = {};

        snapshot.forEach((msgDoc) => {
            const m = msgDoc.data();
            if (m.id_venditore === user.uid || m.id_compratore === user.uid) {
                const chatKey = `${m.id_annuncio}_${m.id_venditore}_${m.id_compratore}`;
                if (!conversazioniMap[chatKey]) {
                    const idAltroUtente = (user.uid === m.id_venditore) ? m.id_compratore : m.id_venditore;

                    conversazioniMap[chatKey] = {
                        id_annuncio: m.id_annuncio,
                        id_venditore: m.id_venditore,
                        id_compratore: m.id_compratore,
                        id_altro: idAltroUtente,
                        email_compratore: m.email_compratore || "",
                        nonLetti: 0
                    };
                }
                if (m.destinatario === user.uid && m.letto === false) {
                    conversazioniMap[chatKey].nonLetti++;
                }
            }
        });

        contenitore.innerHTML = "";

        if (Object.keys(conversazioniMap).length === 0) {
            contenitore.innerHTML = "<p style='color:gray; padding: 40px 0; text-align:center;'>Nessuna chat attiva presente.</p>";
            return;
        }

        for (let key in conversazioniMap) {
            const chat = conversazioniMap[key];

            const annuncioSnap = await getDoc(doc(db, "annunci", chat.id_annuncio));
            const datiAnnuncio = annuncioSnap.exists() ? annuncioSnap.data() : null;

            let nomeVisualizzato = "Utente";
            let stringaAuto = "Veicolo non disponibile";
            let immagineAuto = "https://placehold.co/100x100?text=No+Foto";

            if (datiAnnuncio) {
                stringaAuto = `${datiAnnuncio.marca} ${datiAnnuncio.modello}`;
                immagineAuto = datiAnnuncio.immagini && datiAnnuncio.immagini[0] ? datiAnnuncio.immagini[0] : immagineAuto;

                if (chat.id_altro === datiAnnuncio.id_venditore) {
                    nomeVisualizzato = datiAnnuncio.contatto || datiAnnuncio.email_venditore || "Venditore";
                } else {
                    nomeVisualizzato = chat.email_compratore || "Acquirente Privato";
                }
            }

            const chatLink = document.createElement('a');
            chatLink.className = 'chat-item-link';
            chatLink.href = `chat.html?annuncio=${chat.id_annuncio}&venditore=${chat.id_venditore}&compratore=${chat.id_compratore}&email_compratore=${encodeURIComponent(chat.email_compratore)}`;

            chatLink.innerHTML = `
                <img src="${immagineAuto}" class="chat-img-piccola">
                <div style="flex-grow: 1; text-align: left;">
                    <div class="chat-nome-utente">${nomeVisualizzato}</div>
                    <div style="font-size: 0.8em; color: gray;">Oggetto: ${stringaAuto}</div>
                </div>
                ${chat.nonLetti > 0 ? `<span class="badge-notifica"></span>` : ''}
            `;

            contenitore.appendChild(chatLink);
        }
    });
}