// Éléments communs à toutes les pages : menu replié sur téléphone, touche Échap, filigrane à la copie
function toggleNav() {
    const nav = document.getElementById('siteNav'), open = nav.classList.toggle('open');
    document.getElementById('navToggle').setAttribute('aria-expanded', open);
}
function closeNav() {
    document.getElementById('siteNav').classList.remove('open');
    document.getElementById('navToggle').setAttribute('aria-expanded', 'false');
}

// Échap ferme la fenêtre ouverte, quelle qu'elle soit
document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('.modal-overlay.active .modal-close');
    if (open) open.click();
});

// --- FILIGRANE À LA COPIE ---
document.addEventListener('copy', function(e) {
    const selection = window.getSelection().toString();
    if (selection) {
        const watermark = "\n\n© Corinne Stenger - Conseil RH & organisation. Tous droits réservés. Source : " + window.location.hostname;
        e.clipboardData.setData('text/plain', selection + watermark);
        e.preventDefault();
    }
});
