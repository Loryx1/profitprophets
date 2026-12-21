<?php
/**
 * Terminanfrage – Formular-Handler
 *
 * - Nur POST, Honeypot + Mindestausfüllzeit gegen Spam
 * - Serverseitige Validierung aller Felder (Client-Prüfung ist nur Komfort)
 * - Schutz gegen E-Mail-Header-Injection (alle Kopfzeilen einzeilig, Betreff kodiert)
 * - Antwort als JSON (fetch) oder Weiterleitung (ohne JavaScript)
 * - Meldet nur Erfolg, wenn mail() die Nachricht übernommen hat
 *
 * TODO vor Livegang:
 *   RECIPIENT und FROM eintragen (Absender auf der eigenen Domain anlegen, SPF/DKIM prüfen).
 *   Solange RECIPIENT leer ist, antwortet das Skript ehrlich mit einem Fehler.
 */

declare(strict_types=1);

const RECIPIENT   = '';                       // z. B. 'anfrage@ihre-domain.de'
const FROM        = '';                       // z. B. 'noreply@ihre-domain.de'
const FROM_NAME   = 'Website-Terminanfrage';
const MIN_SECONDS = 3;
const TOPICS = [
    'vermoegensaufbau' => 'Vermögensaufbau',
    'zukunftsplanung'  => 'Zukunftsplanung',
    'absicherung'      => 'Absicherung',
    'altersvorsorge'   => 'Altersvorsorge',
    'strategien'       => 'Individuelle Strategien',
    'begleitung'       => 'Langfristige Begleitung',
    'erstgespraech'    => 'Erst einmal kennenlernen',
    'bestandskunde'    => 'Bestandskunde',
    'bewerbung'        => 'Bewerbung',
    'sonstiges'        => 'Etwas anderes',
];
const DAYTIMES = ['' => 'egal', 'vormittag' => 'Vormittag', 'nachmittag' => 'Nachmittag', 'abend' => 'Abend'];

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Cache-Control: no-store');

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json');

function respond(bool $ok, string $message, int $status = 200): never
{
    global $wantsJson;
    http_response_code($status);
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($ok ? '/kontakt/danke/' : '/kontakt/?fehler=1#anfrage'), true, 303);
    }
    exit;
}

function field(string $key, int $max): string
{
    $v = trim((string)($_POST[$key] ?? ''));
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    return mb_substr($v, 0, $max);
}

function oneLine(string $v): string
{
    return trim(preg_replace('/[\r\n\t\x00-\x1F\x7F]+/', ' ', $v) ?? '');
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Methode nicht erlaubt', 405);
}

if (RECIPIENT === '' || FROM === '') {
    error_log('[kontakt.php] RECIPIENT/FROM nicht eingerichtet');
    respond(false, 'Das Formular ist noch nicht eingerichtet.', 503);
}

// Spamschutz: Honeypot leer, Formular nicht in unter MIN_SECONDS abgeschickt.
$ts = (int)($_POST['t'] ?? 0);
if (!empty($_POST['website']) || $ts <= 0 || (time() - $ts) < MIN_SECONDS) {
    // Bots erhalten keine Hinweise, woran es lag.
    respond(true, 'ok');
}

$firstName = oneLine(field('vorname', 80));
$lastName  = oneLine(field('nachname', 80));
$email     = oneLine(field('email', 160));
$phone     = oneLine(field('telefon', 40));
$topicKey  = (string)($_POST['anliegen'] ?? '');
$date      = oneLine(field('wunschtermin', 10));
$daytime   = (string)($_POST['tageszeit'] ?? '');
$message   = field('nachricht', 5000);
$privacy   = ($_POST['datenschutz'] ?? '') === 'ja';

$errors = [];
if ($firstName === '') $errors[] = 'Vorname';
if ($lastName === '') $errors[] = 'Nachname';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'E-Mail-Adresse';
if ($phone !== '' && !preg_match('/^[0-9 +()\/\-]{6,40}$/', $phone)) $errors[] = 'Telefonnummer';
if (!isset(TOPICS[$topicKey])) $errors[] = 'Anliegen';
if ($date !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) $errors[] = 'Wunschtermin';
if (!array_key_exists($daytime, DAYTIMES)) $errors[] = 'Tageszeit';
if (mb_strlen(trim($message)) < 10) $errors[] = 'Nachricht';
if (!$privacy) $errors[] = 'Datenschutzhinweis';
if ($errors) {
    respond(false, 'Bitte prüfen: ' . implode(', ', $errors) . '.', 422);
}

$topic = TOPICS[$topicKey];
$name  = $firstName . ' ' . $lastName;
$wish  = $date !== '' ? date('d.m.Y', strtotime($date)) . ($daytime !== '' ? ', ' . DAYTIMES[$daytime] : '') : ($daytime !== '' ? DAYTIMES[$daytime] : '–');

$subject = 'Terminanfrage: ' . $topic . ' (' . $name . ')';
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

$body  = "Neue Terminanfrage über die Website\n";
$body .= str_repeat('-', 56) . "\n";
$body .= "Anliegen:     {$topic}\n";
$body .= "Name:         {$name}\n";
$body .= "E-Mail:       {$email}\n";
$body .= "Telefon:      " . ($phone !== '' ? $phone : '–') . "\n";
$body .= "Wunschtermin: {$wish}\n";
$body .= "Datenschutz:  bestätigt\n";
$body .= str_repeat('-', 56) . "\n\n";
$body .= $message . "\n\n";
$body .= str_repeat('-', 56) . "\n";
$body .= 'Gesendet am ' . date('d.m.Y \u\m H:i') . " Uhr\n";

$headers = [
    'From: =?UTF-8?B?' . base64_encode(FROM_NAME) . '?= <' . FROM . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
];

$sent = mail(RECIPIENT, $encodedSubject, chunk_split(base64_encode($body)), implode("\r\n", $headers), '-f' . FROM);

if (!$sent) {
    error_log('[kontakt.php] mail() fehlgeschlagen');
    respond(false, 'Versand fehlgeschlagen', 500);
}
respond(true, 'ok');
