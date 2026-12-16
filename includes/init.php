<?php
require __DIR__ . '/config.php';

session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Lax',
    'secure'   => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
]);
session_start();

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(DB_DSN, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $e) {
            error_log($e->getMessage());
            http_response_code(500);
            exit('No se pudo conectar con la base de datos. Revisa includes/config.php');
        }
    }
    return $pdo;
}

function e(string $t): string { return htmlspecialchars($t, ENT_QUOTES, 'UTF-8'); }

function csrf_token(): string {
    return $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
}

function csrf_verificar(): void {
    $t = $_POST['csrf'] ?? '';
    if (!is_string($t) || !hash_equals(csrf_token(), $t)) {
        http_response_code(400);
        exit('La sesión del formulario venció. Vuelve atrás y recarga la página.');
    }
}

function campo(string $nombre): string {
    $v = $_POST[$nombre] ?? '';
    return is_string($v) ? $v : '';
}

function conectado(): bool { return isset($_SESSION['uid']); }

// Poner en true cuando se quiera exigir inicio de sesión para ver los temas.
const LOGIN_OBLIGATORIO = false;

function puede_ver(): bool { return !LOGIN_OBLIGATORIO || conectado(); }

function exigir_login(): void {
    if (LOGIN_OBLIGATORIO && !conectado()) { header('Location: login.php'); exit; }
}

function iniciar_sesion(int $id, string $nombre): void {
    session_regenerate_id(true);
    $_SESSION['uid'] = $id;
    $_SESSION['nombre'] = $nombre;
}
