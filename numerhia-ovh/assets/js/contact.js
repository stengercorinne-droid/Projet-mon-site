// --- ENVOI DU FORMULAIRE DE CONTACT VIA GOOGLE SCRIPT ---
function envoyerFormulaire(e) {
    e.preventDefault(); // Empêche le rechargement de la page
    
    const btn = document.getElementById('btnSubmitForm');
    const status = document.getElementById('formStatus');
    
    // On récupère les valeurs
    const formData = new URLSearchParams();
    formData.append('formType', 'contact');
    formData.append('nom', document.getElementById('formNom').value);
    formData.append('email', document.getElementById('formEmail').value);
    formData.append('entreprise', document.getElementById('formEntreprise').value);
    formData.append('message', document.getElementById('formMessage').value);

    btn.innerText = "Envoi en cours...";
    btn.disabled = true;
    status.style.display = 'none';

    fetch(LOG_WEBHOOK_URL, {
        method: 'POST',
        body: formData
    })
    .then(response => response.text())
    .then(result => {
        btn.innerText = "Envoyer mon message";
        btn.disabled = false;
        
        if (result.trim() === "OK") {
            status.style.display = 'block';
            status.style.color = '#166534'; // Vert
            status.innerText = "Merci ! Votre message a bien été envoyé.";
            document.getElementById('contactForm').reset(); // Vide le formulaire
        } else {
            status.style.display = 'block';
            status.style.color = 'red';
            status.innerText = "Erreur lors de l'envoi. Veuillez réessayer.";
        }
    })
    .catch(error => {
        btn.innerText = "Envoyer mon message";
        btn.disabled = false;
        status.style.display = 'block';
        status.style.color = 'red';
        status.innerText = "Erreur de connexion. Vérifiez votre réseau.";
    });
}

// Arrivée depuis le mini-diagnostic RH : le message est pré-rempli
(function () {
    try {
        const t = sessionStorage.getItem('sc_message_diagnostic');
        const m = document.getElementById('formMessage');
        if (t && m && !m.value.trim()) m.value = t;
        sessionStorage.removeItem('sc_message_diagnostic');
    } catch (e) {}
})();
