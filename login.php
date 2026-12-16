<?php
require __DIR__ . '/includes/init.php';
if (conectado()) { header('Location: index.php'); exit; }

const MAX_INTENTOS = 5;
const BLOQUEO = 900; // 15 minutos

$error = '';
$usuario = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verificar();
    $usuario = strtolower(trim(campo('usuario')));

    $q = db()->prepare('SELECT id, nombre, clave_hash, intentos, ultimo_intento FROM usuarios WHERE usuario = ?');
    $q->execute([$usuario]);
    $u = $q->fetch();

    $reciente  = $u && (time() - (int) $u['ultimo_intento']) < BLOQUEO;
    $bloqueado = $reciente && (int) $u['intentos'] >= MAX_INTENTOS;

    if (!$bloqueado && $u && password_verify(campo('clave'), $u['clave_hash'])) {
        db()->prepare('UPDATE usuarios SET intentos = 0 WHERE id = ?')->execute([$u['id']]);
        iniciar_sesion((int) $u['id'], $u['nombre']);
        header('Location: index.php');
        exit;
    }
    if ($u && !$bloqueado) {
        $n = $reciente ? (int) $u['intentos'] + 1 : 1;
        db()->prepare('UPDATE usuarios SET intentos = ?, ultimo_intento = ? WHERE id = ?')->execute([$n, time(), $u['id']]);
    }
    $error = 'Usuario o contraseña incorrectos. Tras 5 fallos hay que esperar 15 minutos.';
}

$titulo = 'Ingresar';
require __DIR__ . '/includes/header.php';
?>
<form class="formulario" method="post">
  <h1>Ingresar</h1>
  <?php if ($error): ?><p class="error" role="alert"><?= e($error) ?></p><?php endif; ?>
  <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
  <label>Usuario <input name="usuario" required autocomplete="username" value="<?= e($usuario) ?>"></label>
  <label>Contraseña <input type="password" name="clave" required autocomplete="current-password"></label>
  <label class="check"><input type="checkbox" class="ver-clave"> Mostrar contraseña</label>
  <button class="boton" type="submit">Entrar</button>
  <p>¿No tienes cuenta? <a href="registro.php">Créala aquí</a>.</p>
</form>
<?php require __DIR__ . '/includes/footer.php';
