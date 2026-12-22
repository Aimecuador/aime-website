<?php
declare(strict_types=1);

// La compilación fija un único origen y un archivo privado por entorno.
const EDITOR_HOST = 'pruebas.aimecuador.org';
const CONFIG_FILE = 'aime-decap-pruebas.ini';
const EDITOR_ID = 206944456; // Aimecuador
const EDITOR_ORIGIN = 'https://' . EDITOR_HOST;
const CALLBACK = EDITOR_ORIGIN . '/auth/callback.php';
const REPOSITORY = 'Aimecuador/aime-website';

ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');

if (($_SERVER['HTTP_HOST'] ?? '') !== EDITOR_HOST ||
    ($_SERVER['HTTPS'] ?? '') !== 'on' || $_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(403);
    exit;
}

// Decap responde al saludo desde la ventana que abrió el inicio de sesión.
function replyToEditor(string $status, array $payload): void
{
    $nonce = base64_encode(random_bytes(18));
    $message = 'authorization:github:' . $status . ':' . json_encode($payload);
    header('Content-Type: text/html; charset=utf-8');
    header("Content-Security-Policy: default-src 'none'; script-src 'nonce-$nonce'; base-uri 'none'; frame-ancestors 'none'");
    ?>
    <!doctype html>
    <html lang="es">
    <meta charset="utf-8">
    <title>Acceso al editor de AIME</title>
    <p>Vuelve a la ventana del editor de AIME para continuar.</p>
    <script nonce="<?= $nonce ?>">
      history.replaceState(null, '', location.pathname)
      const editor = window.opener
      const expectedOrigin = <?= json_encode(EDITOR_ORIGIN) ?>;
      const greeting = 'authorizing:github'
      if (editor) {
        window.addEventListener('message', function confirm(event) {
          if (event.origin !== expectedOrigin || event.source !== editor || event.data !== greeting) return
          window.removeEventListener('message', confirm)
          editor.postMessage(<?= json_encode($message, JSON_HEX_TAG | JSON_HEX_AMP) ?>, expectedOrigin)
        })
        editor.postMessage(greeting, expectedOrigin)
      }
    </script>
    </html>
    <?php
    exit;
}

function failLogin(string $message): void
{
    replyToEditor('error', ['message' => $message]);
}

function githubRequest(string $url, array $headers, array $fields = []): array
{
    $request = curl_init($url);
    curl_setopt_array($request, [
        CURLOPT_HTTPHEADER => array_merge(['Accept: application/json'], $headers),
        CURLOPT_USERAGENT => 'AIME-Decap',
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_RETURNTRANSFER => true,
    ]);
    if ($fields) {
        curl_setopt($request, CURLOPT_POSTFIELDS, http_build_query($fields));
    }
    $response = curl_exec($request);
    $status = curl_getinfo($request, CURLINFO_HTTP_CODE);
    if ($response === false || $status !== 200) {
        failLogin('No se pudo verificar el acceso con GitHub. Revisa los permisos e inténtalo de nuevo.');
    }
    $data = json_decode($response, true);
    if (!is_array($data)) {
        failLogin('GitHub devolvió una respuesta inesperada.');
    }
    return $data;
}

// El inicio de cPanel contiene public_html y el directorio del subdominio.
$path = dirname(__DIR__, 2) . '/' . CONFIG_FILE;
$settings = is_readable($path) ? parse_ini_file($path, false, INI_SCANNER_RAW) : [];
$clientId = $settings['client_id'] ?? '';
$clientSecret = $settings['client_secret'] ?? '';
if (!is_string($clientId) || $clientId === '' || !is_string($clientSecret) || $clientSecret === '' ||
    !function_exists('curl_init')) {
    failLogin('Falta completar la configuración de GitHub en el alojamiento.');
}

session_name('__Host-AimeDecap');
session_set_cookie_params([
    'path' => '/', 'domain' => '', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax',
]);
if (!session_start(['use_strict_mode' => 1, 'use_only_cookies' => 1, 'cache_limiter' => ''])) {
    failLogin('No se pudo iniciar la sesión del editor.');
}

if (($_GET['provider'] ?? '') === 'github' && ($_GET['site_id'] ?? '') === EDITOR_HOST) {
    $state = bin2hex(random_bytes(32));
    $verifier = bin2hex(random_bytes(32));
    $_SESSION['oauth'] = ['state' => $state, 'verifier' => $verifier, 'expires' => time() + 600];
    session_write_close();
    $challenge = rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=');
    $params = http_build_query([
        'client_id' => $clientId,
        'redirect_uri' => CALLBACK,
        'state' => $state,
        'code_challenge' => $challenge,
        'code_challenge_method' => 'S256',
    ]);
    header('Location: https://github.com/login/oauth/authorize?' . $params);
    exit;
}

$login = $_SESSION['oauth'] ?? null;
$state = $_GET['state'] ?? '';
if (!$login || !is_string($state) || !hash_equals($login['state'], $state) || time() >= $login['expires']) {
    failLogin('La solicitud de acceso caducó o no es válida. Inicia sesión otra vez desde el editor.');
}
unset($_SESSION['oauth']);
session_write_close();
$code = $_GET['code'] ?? '';
if (isset($_GET['error']) || !is_string($code) || $code === '') {
    failLogin('GitHub no autorizó el acceso. Puedes volver a intentarlo desde el editor.');
}

$grant = githubRequest('https://github.com/login/oauth/access_token', [], [
    'client_id' => $clientId,
    'client_secret' => $clientSecret,
    'redirect_uri' => CALLBACK,
    'code' => $code,
    'code_verifier' => $login['verifier'],
]);
$token = $grant['access_token'] ?? '';
if (!is_string($token) || $token === '') {
    failLogin('GitHub no completó el inicio de sesión. Revisa la configuración de la aplicación.');
}
$authorization = ['Authorization: Bearer ' . $token];
$editor = githubRequest('https://api.github.com/user', $authorization);
if (($editor['id'] ?? null) !== EDITOR_ID) {
    failLogin('Esta cuenta de GitHub no está autorizada para administrar la web de AIME.');
}
$repository = githubRequest('https://api.github.com/repos/' . REPOSITORY, $authorization);
if (($repository['permissions']['push'] ?? false) !== true) {
    failLogin('Tu cuenta de GitHub necesita permiso de escritura en ' . REPOSITORY . '.');
}
replyToEditor('success', ['provider' => 'github', 'token' => $token]);
