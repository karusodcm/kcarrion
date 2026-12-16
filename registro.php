<?php
require __DIR__ . '/includes/init.php';
if (conectado()) { header('Location: index.php'); exit; }

$errores = [];
$nombre = $usuario = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verificar();
    $nombre  = trim(campo('nombre'));
    $usuario = strtolower(trim(campo('usuario')));
    $clave   = campo('clave');

    if (!preg_match('/^.{2,60}$/u', $nombre)) $errores[] = 'Escribe tu nombre (2 a 60 caracteres).';
    if (!preg_match('/^[a-z0-9_.]{4,30}$/', $usuario)) $errores[] = 'El usuario debe tener de 4 a 30 letras sin tilde, números, punto o guion bajo.';
    if (strlen($clave) < 8 || strlen($clave) > 72) $errores[] = 'La contraseña debe tener entre 8 y 72 caracteres.';
    if ($clave !== campo('clave2')) $errores[] = 'Las contraseñas no coinciden.';
    if (!isset($_POST['acepto'])) $errores[] = 'Debes aceptar el uso de tus datos.';

    if (!$errores) {
        try {
            $q = db()->prepare('INSERT INTO usuarios (nombre, usuario, clave_hash) VALUES (?, ?, ?)');
            $q->execute([$nombre, $usuario, password_hash($clave, PASSWORD_DEFAULT)]);
            iniciar_sesion((int) db()->lastInsertId(), $nombre);
            header('Location: index.php');
            exit;
        } catch (PDOException $ex) {
            if ($ex->getCode() !== '23000') throw $ex;
            $errores[] = 'Ese usuario ya existe. Elige otro.';
        }
    }
}

$titulo = 'Crear cuenta';
require __DIR__ . '/includes/header.php';
?>
<form class="formulario" method="post">
  <h1>Crear cuenta</h1>
  <?php foreach ($errores as $er): ?><p class="error" role="alert"><?= e($er) ?></p><?php endforeach; ?>
  <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
  <label>Nombre <input name="nombre" required maxlength="60" value="<?= e($nombre) ?>"></label>
  <label>Usuario <input name="usuario" required minlength="4" maxlength="30" autocomplete="username" value="<?= e($usuario) ?>"></label>
  <label>Contraseña <input type="password" name="clave" required minlength="8" maxlength="72" autocomplete="new-password"></label>
  <label>Repite la contraseña <input type="password" name="clave2" required autocomplete="new-password"></label>
  <label class="check"><input type="checkbox" class="ver-clave"> Mostrar contraseñas</label>
  <label class="check"><input type="checkbox" name="acepto" required> Acepto que se guarden mi nombre y usuario para darme acceso.</label>
  <button class="boton" type="submit">Registrarme</button>
</form>
<?php require __DIR__ . '/includes/footer.php';
