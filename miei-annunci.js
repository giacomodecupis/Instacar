import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { collection, query, where, onSnapshot, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

onAuthStateChanged(auth, (user) => {
    if (!user) { 
        alert("Devi accedere per visualizzare gli annunci.");
        window.location.href = "index.html"; 
        return; 
    }
    
    const contenitore = document.getElementById('lista-personale');
    const q = query(collection(db, "annunci"), where("id_venditore", "==", user.uid));

    onSnapshot(q, (snapshot) => {
        contenitore.innerHTML = "";
        if (snapshot.empty) { 
            contenitore.innerHTML = "<p style='color:gray; padding: 20px 0;'>Nessun annuncio pubblicato al momento.</p>"; 
            return; 
        }
        
        snapshot.forEach((annuncioDoc) => {
            const data = annuncioDoc.data();
            const id = annuncioDoc.id;
            
            const card = document.createElement('div');
            card.className = 'card-auto';
            card.style.cursor = 'pointer';

            const prezzoFormattato = Number(data.prezzo || 0).toLocaleString('it-IT');

            card.innerHTML = `
                <img src="${data.immagini && data.immagini[0] ? data.immagini[0] : 'https://placehold.co/300x180?text=No+Foto'}">
                <h3>${data.marca} ${data.modello}</h3>
                <p style="color:cyan; font-weight:bold; font-size: 1.15em;">${prezzoFormattato} €</p>
                <button id="del-${id}" class="btn-normale" style="background: #dc3545; color: white; width: 100%; margin-top: 15px;">Elimina Annuncio</button>
            `;
            
            card.addEventListener('click', (e) => {
                if (e.target.id === `del-${id}`) {
                    return; 
                }
                window.location.href = `auto.html?id=${id}`;
            });

            contenitore.appendChild(card);
            
            const btnElimina = document.getElementById(`del-${id}`);
            if (btnElimina) {
                btnElimina.addEventListener('click', async (e) => {
                    e.stopPropagation(); 
                    
                    if (confirm("Sei sicuro di voler eliminare definitivamente questo annuncio?")) {
                        try {
                            await deleteDoc(doc(db, "annunci", id));
                            alert("Annuncio eliminato con successo.");
                        } catch (error) {
                            console.error("Errore durante l'eliminazione:", error);
                            alert("Impossibile eliminare l'annuncio: " + error.message);
                        }
                    }
                });
            }
        });
    });
});