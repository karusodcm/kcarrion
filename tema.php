<?php
require __DIR__ . '/includes/init.php';
exigir_login();

$temas = require __DIR__ . '/includes/temas.php';
$clave = $_GET['t'] ?? '';
if (!is_string($clave) || !isset($temas[$clave])) { header('Location: index.php'); exit; }
$tema = $temas[$clave];

$titulo = $tema['titulo'];
require __DIR__ . '/includes/header.php';
?>
<article>
  <h1><?= e($tema['titulo']) ?></h1>
  <p class="intro"><?= e($tema['intro']) ?></p>

  <?php if ($tema['cifras']): ?>
  <h2>Datos estadísticos</h2>
  <div class="cifras">
    <?php foreach ($tema['cifras'] as [$num, $texto]): ?>
      <div class="cifra"><strong><?= e($num) ?></strong><span><?= e($texto) ?></span></div>
    <?php endforeach; ?>
  </div>
  <?php if ($clave !== 'estres'): ?><p class="nota">Las cifras de Perú cuentan casos atendidos, no el total de personas afectadas.</p><?php endif; ?>
  <?php endif; ?>

  <?php foreach ($tema['secciones'] as $nombre => $html): ?>
    <details open>
      <summary><?= e($nombre) ?></summary>
      <?= $html /* HTML fijo escrito en temas.php, no viene del usuario */ ?>
    </details>
  <?php endforeach; ?>

  <h2>Fuentes</h2>
  <ul>
    <?php foreach ($tema['fuentes'] as $n => $url): ?>
      <li><a href="<?= e($url) ?>" target="_blank" rel="noopener"><?= e($n) ?></a></li>
    <?php endforeach; ?>
  </ul>
</article>
<?php require __DIR__ . '/includes/footer.php';
