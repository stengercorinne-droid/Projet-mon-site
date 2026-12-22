<?php
// numerhia.fr — vérification des codes d'accès aux démos.
// Les codes restent ici, sur le serveur : ils ne sont jamais envoyés au navigateur.
// Pour retirer un accès : supprimez la ligne. Pour en ajouter : ajoutez une ligne
// (entre apostrophes, avec une virgule à la fin). Enregistrez et envoyez le fichier : c'est immédiat.

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');

$codes = [
    'brume-tilleul-8793',
    'bruyere-corail-6520',
    'cerise-olivier-3571',
    'corail-dune-3346',
    'corail-orage-2286',
    'dune-ardoise-6224',
    'dune-olivier-4342',
    'erable-raisin-4892',
    'galet-erable-1429',
    'genet-romarin-7755',
    'jasmin-cedre-1691',
    'jasmin-romarin-3319',
    'lilas-figuier-7967',
    'marais-prune-2526',
    'nacre-menthe-9582',
    'olivier-lavande-3441',
    'sable-orage-4452',
    'sarrasin-sable-6617',
    'tulipe-figuier-2000',
    'violette-prune-4042',
];

// Ouvrir ce fichier dans le navigateur affiche seulement le nombre de codes (contrôle rapide)
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo 'Service actif - ' . count($codes) . ' codes';
    exit;
}

$saisi = isset($_POST['password']) ? trim((string) $_POST['password']) : '';
$ok = false;
foreach ($codes as $code) {
    if (hash_equals($code, $saisi)) { $ok = true; }
}

if ($ok) {
    echo 'OK';
} else {
    sleep(1);   // ralentit les essais au hasard
    echo 'KO';
}
