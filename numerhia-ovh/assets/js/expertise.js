// --- LOGIQUE DOSSIERS EXEMPLES ---
function openDossier(type) {
    let modalId = '';
    if (type === 'cse') modalId = 'modalDossierCSE';
    if (type === 'onboarding') modalId = 'modalDossierOnboarding';
    if (type === 'entretiens') modalId = 'modalDossierEntretiens';
    if (type === 'attestations') modalId = 'modalDossierAttestations';
    if (modalId) document.getElementById(modalId).classList.add('active');
}

function closeDossier(type) {
    let modalId = '';
    if (type === 'cse') modalId = 'modalDossierCSE';
    if (type === 'onboarding') modalId = 'modalDossierOnboarding';
    if (type === 'entretiens') modalId = 'modalDossierEntretiens';
    if (type === 'attestations') modalId = 'modalDossierAttestations';
    if (modalId) document.getElementById(modalId).classList.remove('active');
}

function rotateModalDocs(event) {
    if (event.target.tagName === 'BUTTON' || event.target.closest('.doc-body-mock')) return;
    const stack = document.getElementById('modalDocStack');
    const docs = stack.querySelectorAll('.modal-doc-item');
    const firstDoc = docs[0];
    firstDoc.classList.add('animating-out');
    setTimeout(() => {
        firstDoc.classList.remove('animating-out');
        stack.appendChild(firstDoc);
        void stack.offsetWidth; 
    }, 500);
}

// --- LOGIQUE AUDIT RH ---
// --- MINI-DIAGNOSTIC RH (questionnaire guidé, 6 questions) ---
const AUDIT_QUESTIONS = [
    { label: "Registre du personnel et contrats", q: "Votre registre unique du personnel est-il à jour, et vos contrats et avenants sont-ils signés et classés ?", hint: "Le registre est obligatoire dès le premier salarié." },
    { label: "Affichages et document unique", q: "Vos affichages obligatoires et votre document unique d’évaluation des risques sont-ils en place et à jour ?", hint: "Le document unique est obligatoire dès le premier salarié." },
    { label: "Entretiens professionnels", q: "Vos entretiens professionnels sont-ils organisés régulièrement et tracés par écrit ?", hint: "Un entretien tous les 2 ans, avec un bilan tous les 6 ans." },
    { label: "Congés payés", q: "Le calcul de vos congés payés (règle du dixième ou maintien de salaire) est-il maîtrisé et vérifié ?", hint: "La méthode la plus favorable au salarié doit s’appliquer." },
    { label: "Échéances RH", q: "Suivez-vous vos échéances (fins de CDD, périodes d’essai, renouvellements) avec des alertes ?", hint: "Un CDD qui se poursuit sans avenant peut devenir un CDI." },
    { label: "Visites médicales et formations obligatoires", q: "Les visites médicales et les formations obligatoires de sécurité sont-elles planifiées et suivies ?", hint: "Le suivi médical et certaines habilitations sont obligatoires selon les postes." }
];
const AUDIT_CHOICES = [ { txt: "Oui, c’est en place", pts: 2 }, { txt: "En partie", pts: 1 }, { txt: "Non, ou je ne sais pas", pts: 0 } ];
let auditAnswers = [];

function openAuditRH() {
    auditAnswers = [];
    document.getElementById('auditModalRH').classList.add('active');
    auditRender();
}
function closeAuditRH() { document.getElementById('auditModalRH').classList.remove('active'); }
function auditAnswer(pts) { auditAnswers.push(pts); auditRender(); }
function auditBack() { auditAnswers.pop(); auditRender(); }

function auditRender() {
    const stage = document.getElementById('auditStage');
    const n = AUDIT_QUESTIONS.length, i = auditAnswers.length;
    if (i < n) {
        const q = AUDIT_QUESTIONS[i];
        stage.innerHTML =
            '<div class="audit-header"><h3>Mini-diagnostic RH</h3>' +
            '<p class="audit-step">Question ' + (i + 1) + ' sur ' + n + '</p>' +
            '<div class="audit-progress"><span style="width:' + (i / n * 100) + '%"></span></div></div>' +
            '<div class="audit-content"><p class="audit-question">' + q.q + '</p>' +
            '<p class="audit-hint">' + q.hint + '</p>' +
            '<div class="audit-choices">' + AUDIT_CHOICES.map(c => '<button class="audit-choice" onclick="auditAnswer(' + c.pts + ')">' + c.txt + '</button>').join('') + '</div>' +
            (i > 0 ? '<button class="audit-back" onclick="auditBack()">← Question précédente</button>' : '') + '</div>';
        const first = stage.querySelector('.audit-choice'); if (first) first.focus();
        return;
    }
    const score = auditAnswers.reduce((a, b) => a + b, 0), max = n * 2;
    let lvl;
    if (score <= 4) lvl = { cls: 'low', t: 'Priorités', m: 'Plusieurs fondamentaux sont à structurer. Le plus simple est de commencer par les obligations légales.' };
    else if (score <= 8) lvl = { cls: 'mid', t: 'Marge de progression', m: 'Les bases sont là. Quelques points sont à fiabiliser pour éviter les mauvaises surprises.' };
    else lvl = { cls: 'high', t: 'Pratiques solides', m: 'Votre gestion RH est bien structurée. Un contrôle régulier suffira à la maintenir.' };
    const todo = [], partial = [];
    auditAnswers.forEach((p, k) => { if (p === 0) todo.push(AUDIT_QUESTIONS[k].label); else if (p === 1) partial.push(AUDIT_QUESTIONS[k].label); });
    const list = (title, items) => items.length ? '<h4>' + title + '</h4><ul>' + items.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '';
    stage.innerHTML =
        '<div class="audit-header"><h3>Mini-diagnostic RH</h3></div>' +
        '<div class="audit-content"><div class="audit-result ' + lvl.cls + '"><p class="audit-score">' + score + ' / ' + max + '</p><h4>' + lvl.t + '</h4><p>' + lvl.m + '</p></div>' +
        '<div class="audit-points">' + list('À mettre en place', todo) + list('À compléter', partial) + (todo.length + partial.length === 0 ? '<p>Aucun point à signaler sur ces 6 thèmes.</p>' : '') + '</div>' +
        '<div class="audit-actions"><button class="btn btn-terracotta" onclick="auditToContact()">Parler de mes résultats</button>' +
        '<button class="audit-back" onclick="openAuditRH()">Refaire le test</button></div>' +
        '<p class="audit-note">Résultat indicatif, qui ne remplace pas un état des lieux complet : c’est le rôle du diagnostic RH &amp; organisation.</p></div>';
    stage.dataset.todo = todo.concat(partial).join(' ; ');
    stage.dataset.score = score + '/' + max;
}

function auditToContact() {
    const st = document.getElementById('auditStage');
    const txt = 'Bonjour, j’ai fait le mini-diagnostic RH (score ' + st.dataset.score + ')' + (st.dataset.todo ? '. Points à traiter : ' + st.dataset.todo + '.' : '.') + ' Pouvons-nous en parler ?';
    try { sessionStorage.setItem('sc_message_diagnostic', txt); } catch (e) {}
    closeAuditRH();
    location.href = '/contact/';
}
