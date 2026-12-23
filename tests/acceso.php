<?php
// Prueba de integración sin red. Ejecutar con "php -n" después de compilar.
declare(strict_types=1);
if (PHP_SAPI !== 'cli' || extension_loaded('curl')) {
    exit(1);
}
const CURLOPT_HTTPHEADER = 1, CURLOPT_USERAGENT = 2, CURLOPT_CONNECTTIMEOUT = 3,
    CURLOPT_TIMEOUT = 4, CURLOPT_RETURNTRANSFER = 5, CURLOPT_POSTFIELDS = 6, CURLINFO_HTTP_CODE = 7;

function curl_init(string $url): object { return (object)['url' => $url]; }
function curl_setopt_array(object $req, array $args): void { $req->headers = $args[CURLOPT_HTTPHEADER]; }
function curl_setopt(object $req, int $option, string $arg): void { parse_str($arg, $req->form); }
function curl_getinfo(object $req, int $option): int { return 200; }
function curl_exec(object $req): string {
    global $scenario, $host;
    if ($req->url === 'https://github.com/login/oauth/access_token') {
        if ($req->form['redirect_uri'] !== "https://$host/auth/callback.php" ||
            $req->form['client_secret'] !== 'ficticio' || $req->form['code_verifier'] !== str_repeat('b', 64)) {
            throw new RuntimeException('Configuración incorrecta');
        }
        return '{"access_token":"test-access","refresh_token":"test-refresh"}';
    }
    if (!in_array('Authorization: Bearer test-access', $req->headers, true)) {
        throw new RuntimeException('Falta la autorización');
    }
    if ($req->url === 'https://api.github.com/user') {
        return json_encode(['id' => $scenario === 'otra-cuenta' ? 1 : 206944456]);
    }
    if ($req->url === 'https://api.github.com/repos/Aimecuador/aime-website') {
        return json_encode(['permissions' => ['push' => $scenario !== 'solo-lectura']]);
    }
    throw new RuntimeException('Solicitud inesperada');
}

$env = $argv[1] ?? 'produccion';
$host = $env === 'produccion' ? 'www.aimecuador.org' : 'pruebas.aimecuador.org';
$scenario = $argv[2] ?? null;
if (!$scenario) {
    foreach (['correcto', 'otra-cuenta', 'solo-lectura', 'estado-invalido', 'caducado', 'sin-codigo', 'denegado'] as $case) {
        $command = escapeshellarg(PHP_BINARY) . ' -n ' . escapeshellarg(__FILE__) . ' ' .
            escapeshellarg($env) . ' ' . escapeshellarg($case);
        $output = shell_exec($command) ?? '';
        $ok = $case === 'correcto';
        if (!str_contains($output, 'authorization:github:' . ($ok ? 'success:' : 'error:')) ||
            str_contains($output, 'test-access') !== $ok || str_contains($output, 'test-refresh') ||
            str_contains($output, 'ficticio')) {
            throw new RuntimeException('Falló la prueba de acceso ' . $case);
        }
        echo "OK $case\n";
    }
    exit;
}

$tmp = sys_get_temp_dir() . '/aime-' . bin2hex(random_bytes(8));
mkdir($tmp . '/web/auth', 0700, true);
$script = $tmp . '/web/auth/callback.php';
$ini = $tmp . '/aime-decap-' . $env . '.ini';
copy(__DIR__ . '/../dist/auth/callback.php', $script);
file_put_contents($ini, "client_id=ejemplo\nclient_secret=ficticio\n");
session_save_path($tmp);
session_name('__Host-AimeDecap');
session_start();
$_COOKIE[session_name()] = session_id();
$session = $tmp . '/sess_' . session_id();
register_shutdown_function(static function () use ($ini, $session, $script, $tmp) {
    session_write_close();
    foreach ([$ini, $session, $script] as $path) {
        if (is_file($path)) unlink($path);
    }
    rmdir($tmp . '/web/auth');
    rmdir($tmp . '/web');
    rmdir($tmp);
});
$_SESSION['oauth'] = ['state' => 'ejemplo', 'verifier' => str_repeat('b', 64), 'expires' => time() + ($scenario === 'caducado' ? -1 : 60)];
session_write_close();
$_SERVER['HTTP_HOST'] = $host;
$_SERVER['REQUEST_METHOD'] = 'GET';
$_SERVER['HTTPS'] = 'on';
$_GET = ['state' => $scenario === 'estado-invalido' ? 'incorrecto' : 'ejemplo', 'code' => 'ejemplo'];
if ($scenario === 'sin-codigo') unset($_GET['code']);
if ($scenario === 'denegado') $_GET['error'] = 'access_denied';
require $script;
