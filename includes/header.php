<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($titulo) ?> | <?= e(SITIO) ?></title>
  <link rel="stylesheet" href="assets/css/estilos.css">
</head>
<body>
<header class="barra">
  <a class="logo" href="index.php"><?= e(SITIO) ?></a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
  <nav id="menu">
    <a href="index.php">Inicio</a>
    <?php if (conectado()): ?>
      <a href="tema.php?t=depresion">Depresión</a>
      <a href="tema.php?t=ansiedad">Ansiedad</a>
      <a href="tema.php?t=estres">Estrés</a>
    <?php endif; ?>
    <a href="ayuda.php">Pedir ayuda</a>
    <?php if (conectado()): ?>
      <form action="logout.php" method="post">
        <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
        <button class="enlace" type="submit">Salir</button>
      </form>
    <?php else: ?>
      <a href="login.php">Ingresar</a>
      <a class="boton" href="registro.php">Crear cuenta</a>
    <?php endif; ?>
  </nav>
</header>
<main>
