<?php
require __DIR__ . '/includes/init.php';
$titulo = 'Inicio';
require __DIR__ . '/includes/header.php';
?>
<section class="portada">
  <h1>Entender lo que sientes es un primer paso</h1>
  <p>Información sobre depresión, ansiedad y estrés: cifras, causas, teorías, pronóstico, tratamiento y terapias.</p>
  <?php if (conectado()): ?>
    <p>Hola, <?= e($_SESSION['nombre']) ?>. Elige un tema.</p>
  <?php else: ?>
    <p><a class="boton" href="registro.php">Crear cuenta</a> <a href="login.php">Ya tengo cuenta</a></p>
  <?php endif; ?>
</section>
<section class="tarjetas">
  <a class="tarjeta" href="tema.php?t=depresion"><h2>Depresión</h2><p>Tristeza o pérdida de interés que dura semanas.</p></a>
  <a class="tarjeta" href="tema.php?t=ansiedad"><h2>Ansiedad</h2><p>Miedo o preocupación intensos y difíciles de controlar.</p></a>
  <a class="tarjeta" href="tema.php?t=estres"><h2>Estrés</h2><p>Tensión ante situaciones que nos exigen demasiado.</p></a>
</section>
<?php require __DIR__ . '/includes/footer.php';
