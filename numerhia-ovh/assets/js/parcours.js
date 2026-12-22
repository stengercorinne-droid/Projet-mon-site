// --- MODALE PARCOURS (paginée) ---
let parcoursIdx = 0;
function showParcours(i) {
    const pages = document.querySelectorAll('#modalParcours .parcours-page');
    parcoursIdx = Math.max(0, Math.min(pages.length - 1, i));
    pages.forEach((pg, k) => pg.classList.toggle('active', k === parcoursIdx));
    document.querySelectorAll('#parcoursDots button').forEach((d, k) => d.classList.toggle('on', k === parcoursIdx));
    document.getElementById('parcoursPrev').style.visibility = parcoursIdx === 0 ? 'hidden' : 'visible';
    document.getElementById('parcoursNext').style.visibility = parcoursIdx === pages.length - 1 ? 'hidden' : 'visible';
    document.querySelector('#modalParcours .modal-content-exemples').scrollTop = 0;
}
function openParcours() {
    const dots = document.getElementById('parcoursDots');
    if (!dots.children.length) {
        document.querySelectorAll('#modalParcours .parcours-page').forEach((_, k) => {
            const d = document.createElement('button');
            d.setAttribute('aria-label', 'Page ' + (k + 1));
            d.onclick = () => showParcours(k);
            dots.appendChild(d);
        });
    }
    showParcours(0);
    document.getElementById('modalParcours').classList.add('active');
}
function closeParcours() { document.getElementById('modalParcours').classList.remove('active'); }
document.addEventListener('keydown', e => {
    if (!document.getElementById('modalParcours').classList.contains('active')) return;
    if (e.key === 'Escape') closeParcours();
    if (e.key === 'ArrowRight') showParcours(parcoursIdx + 1);
    if (e.key === 'ArrowLeft') showParcours(parcoursIdx - 1);
});
