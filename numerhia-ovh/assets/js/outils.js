// --- DÉMOS : une seule table à modifier ---
// inline : modale déjà présente dans cette page ; url : fichier du dossier outils/ affiché dans une modale
const DEMOS = {
    'La Parenthèse':    { url: '/outils/demo-parenthese.html' },
    'Cabinet des Lois': { url: '/outils/demo-cabinet.html' },
    'Secrétariat':      { url: '/outils/demo-secretariat.html' },
    "L'Ardoise":        { url: '/outils/demo-ardoise.html' }
};
let lastTrigger = null;

function launchDemo(name) {
    const d = DEMOS[name];
    if (!d) return;
    lastTrigger = document.activeElement;
    if (d.open) d.open(); else openDemoFrame(d.url, name);
}
function openDemoFrame(url, name) {
    document.getElementById('demoFrameTitle').textContent = name;
    document.getElementById('demoFrameExternal').href = url;
    const f = document.getElementById('demoFrame');
    f.title = 'Démo ' + name;
    // Échap doit aussi fonctionner quand le clavier est dans la démo (même site = accès autorisé)
    f.onload = function () {
        if (f.getAttribute('src') === 'about:blank') return;
        try { f.contentDocument.addEventListener('keydown', e => { if (e.key === 'Escape') closeDemoFrame(); }); } catch (err) {}
    };
    f.src = url;
    document.getElementById('demoFrameModal').classList.add('active');
    document.querySelector('#demoFrameModal .modal-close').focus();
}
function closeDemoFrame() {
    document.getElementById('demoFrameModal').classList.remove('active');
    document.getElementById('demoFrame').src = 'about:blank';
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
}
// Échap ferme la fenêtre ouverte (toutes les modales)
document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('demoFrameModal').classList.contains('active')) { closeDemoFrame(); return; }
    document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
});

// --- LOGIQUE OUTILS & SECURITE ---
const MAX_FREE_TRIES = 1;

let targetName = "";

async function handleDemoClick(name) {
    targetName = name;
    let tries = parseInt(localStorage.getItem('demo_tries_' + name) || "0");
    const logData = { outil: name, date: new Date().toISOString(), action: "" };

    if (tries >= MAX_FREE_TRIES) {
        logData.action = "Bloqué (limite atteinte)";
        sendLogToServer(logData);
        document.getElementById('demoPassword').value = '';
        document.getElementById('errorMsg').style.display = 'none';
    resetAccessRequest();
        document.getElementById('securityModal').classList.add('active');
        document.getElementById('demoPassword').focus();
    } else {
        tries++;
        localStorage.setItem('demo_tries_' + name, tries);
        logData.action = "Accès Direct (Essai " + tries + ")";
        sendLogToServer(logData);
        launchDemo(name);
    }
}

// --- VÉRIFICATION DU MOT DE PASSE VIA GOOGLE SCRIPT ---
function verifyPassword() {
    const input = document.getElementById('demoPassword').value;
    const btn = document.getElementById('btnVerify');
    const originalText = btn.innerText;
    
    if(!input) return;

    btn.innerText = "Vérification...";
    btn.disabled = true;

    // On prépare les données à envoyer au serveur
    const formData = new URLSearchParams();
    formData.append('password', input);
    formData.append('tool', targetName);

    // Le code est vérifié par le fichier verifier-code.php, sur le serveur du site
    fetch('/verifier-code.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.text())
    .then(result => {
        btn.innerText = originalText;
        btn.disabled = false;
        const answer = result.trim();
        const err = document.getElementById('errorMsg');

        if (answer === "OK") {
            closeSecurityModal();
            sendLogToServer({ outil: targetName, date: new Date().toISOString(), action: "Accès Débloqué (Code Serveur)" });
            localStorage.setItem('demo_tries_' + targetName, "0");
            launchDemo(targetName);
        } else if (answer === "KO") {
            err.textContent = "Code incorrect. Veuillez réessayer.";
            err.style.display = 'block';
        } else {
            err.textContent = "Vérification momentanément indisponible. Écrivez-moi à contact@numerhia.fr.";
            err.style.display = 'block';
        }
    })
    .catch(error => {
        btn.innerText = originalText;
        btn.disabled = false;
        console.error("Erreur:", error);
        const err = document.getElementById('errorMsg');
        err.textContent = "Erreur de connexion. Veuillez vérifier votre réseau.";
        err.style.display = 'block';
    });
}

function closeSecurityModal() { document.getElementById('securityModal').classList.remove('active'); }

function resetAccessRequest() {
    const msg = document.getElementById('requestMsg');
    msg.className = 'access-msg'; msg.textContent = '';
    document.getElementById('demoEmail').value = '';
    ['demoEmail', 'btnRequest', 'accessNote'].forEach(id => { document.getElementById(id).style.display = ''; });
}
function showRequestMsg(text, ok) {
    const msg = document.getElementById('requestMsg');
    msg.textContent = text;
    msg.className = 'access-msg ' + (ok ? 'ok' : 'err');
}
function requestAccess() {
    const email = document.getElementById('demoEmail');
    const btn = document.getElementById('btnRequest');
    if (!email.value.trim() || !email.checkValidity()) {
showRequestMsg('Merci de saisir une adresse e-mail valide.', false);
email.focus();
return;
    }
    const originalText = btn.innerText;
    btn.innerText = 'Envoi en cours...';
    btn.disabled = true;

    const formData = new URLSearchParams();
    formData.append('formType', 'contact');
    formData.append('nom', "Demande d'accès démo");
    formData.append('email', email.value.trim());
    formData.append('entreprise', '');
    formData.append('message', "Demande d'accès à la démo : " + targetName + ". Merci de m'envoyer un code d'accès.");

    fetch(LOG_WEBHOOK_URL, { method: 'POST', body: formData })
    .then(response => response.text())
    .then(result => {
btn.innerText = originalText;
btn.disabled = false;
if (result.trim() === 'OK') {
    ['demoEmail', 'btnRequest', 'accessNote'].forEach(id => { document.getElementById(id).style.display = 'none'; });
    showRequestMsg('Merci, votre demande est bien envoyée. Je vous réponds rapidement avec votre code.', true);
    sendLogToServer({ outil: targetName, date: new Date().toISOString(), action: "Demande d'accès envoyée" });
} else {
    showRequestMsg("L'envoi n'a pas abouti. Vous pouvez m'écrire directement à contact@numerhia.fr.", false);
}
    })
    .catch(() => {
btn.innerText = originalText;
btn.disabled = false;
showRequestMsg("Erreur de connexion. Vous pouvez m'écrire directement à contact@numerhia.fr.", false);
    });
}
function copyMail(btn) {
    const done = () => { btn.textContent = 'Copié ✓'; setTimeout(() => { btn.textContent = 'Copier'; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText('contact@numerhia.fr').then(done).catch(() => {});
}

function sendLogToServer(data) {
    if (LOG_WEBHOOK_URL.includes("TON_ID_SCRIPT")) return;
    fetch(LOG_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    }).catch(err => console.log("Erreur de log:", err));
}
