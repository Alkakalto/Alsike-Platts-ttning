<?php
declare(strict_types=1);
ini_set('display_errors', '0');
ini_set('log_errors', '1');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
function respond(int $status, array $body): void { http_response_code($status); echo json_encode($body, JSON_UNESCAPED_UNICODE); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); respond(405, ['success' => false, 'message' => 'Använd formuläret för att skicka din förfrågan.']); }
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
$fetchSite = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? '';
if ($fetchSite === 'cross-site') respond(403, ['success' => false, 'message' => 'Begäran kunde inte godkännas.']);
if ($origin !== '') {
    $originHost = parse_url($origin, PHP_URL_HOST);
    if (!$originHost || strcasecmp((string)$originHost, preg_replace('/:\\d+$/', '', $host)) !== 0) respond(403, ['success' => false, 'message' => 'Begäran kunde inte godkännas.']);
} elseif (!empty($_SERVER['HTTP_REFERER'])) {
    $refererHost = parse_url($_SERVER['HTTP_REFERER'], PHP_URL_HOST);
    if (!$refererHost || strcasecmp((string)$refererHost, preg_replace('/:\\d+$/', '', $host)) !== 0) respond(403, ['success' => false, 'message' => 'Begäran kunde inte godkännas.']);
}
if (session_status() !== PHP_SESSION_ACTIVE) {
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Strict']);
    session_start();
}
$token = isset($_POST['csrf_token']) && is_string($_POST['csrf_token']) ? $_POST['csrf_token'] : '';
if (empty($_SESSION['csrf_token']) || !hash_equals((string)$_SESSION['csrf_token'], $token)) respond(403, ['success' => false, 'message' => 'Formuläret har gått ut. Ladda om sidan och försök igen.']);
if (!empty($_SESSION['last_contact']) && time() - (int)$_SESSION['last_contact'] < 60) respond(429, ['success' => false, 'message' => 'Vänta en liten stund innan du skickar en ny förfrågan.']);
if (!empty($_POST['website']) || (isset($_POST['website']) && !is_string($_POST['website']))) respond(422, ['success' => false, 'message' => 'Formuläret kunde inte skickas. Kontakta oss gärna via e-post.']);
function field(string $key, int $max): string {
    $raw = $_POST[$key] ?? '';
    if (!is_string($raw)) respond(422, ['success' => false, 'message' => 'Kontrollera att alla fält är korrekt ifyllda.']);
    $value = trim($raw);
    if (strlen($value) > $max || preg_match('/[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]/', $value)) respond(422, ['success' => false, 'message' => 'Kontrollera att alla fält är korrekt ifyllda.']);
    return $value;
}
$name = field('name', 100); $phone = field('phone', 40); $email = field('email', 254); $type = field('project_type', 100); $message = field('message', 5000);
if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) respond(422, ['success' => false, 'message' => 'Kontrollera namn, e-postadress och meddelande.']);
$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) respond(500, ['success' => false, 'message' => 'Formuläret är inte färdigkonfigurerat. Mejla oss gärna direkt.']);
try { $config = require $configFile; } catch (Throwable $error) { respond(500, ['success' => false, 'message' => 'Formuläret kunde inte skicka din förfrågan. Mejla oss gärna direkt.']); }
foreach (['to_email', 'from_email', 'from_name'] as $required) if (empty($config[$required]) || !is_string($config[$required])) respond(500, ['success' => false, 'message' => 'Formuläret kunde inte skicka din förfrågan. Mejla oss gärna direkt.']);
if (!filter_var($config['to_email'], FILTER_VALIDATE_EMAIL) || !filter_var($config['from_email'], FILTER_VALIDATE_EMAIL)) respond(500, ['success' => false, 'message' => 'Formuläret kunde inte skicka din förfrågan. Mejla oss gärna direkt.']);
$safeName = str_replace(["\r", "\n"], ' ', $name);
$safeEmail = str_replace(["\r", "\n"], '', $email);
$subject = 'Ny projektförfrågan från webbplatsen';
$body = "Ny förfrågan från webbplatsen\n\nNamn: {$safeName}\nTelefon: {$phone}\nE-post: {$safeEmail}\nTyp av projekt: {$type}\n\nMeddelande:\n{$message}\n\nDatum/tid: " . date('Y-m-d H:i:s');
$fromName = str_replace(["\r", "\n", '"'], ['', '', "'"], $config['from_name']);
$headers = "From: \"{$fromName}\" <{$config['from_email']}>\r\nReply-To: {$safeEmail}\r\nContent-Type: text/plain; charset=UTF-8";
if (!mail($config['to_email'], '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers)) respond(500, ['success' => false, 'message' => 'Det gick inte att skicka just nu. Mejla oss gärna direkt.']);
$_SESSION['last_contact'] = time();
unset($_SESSION['csrf_token']);
respond(200, ['success' => true, 'message' => 'Tack, din förfrågan har skickats.']);
