<?php
require __DIR__ . '/includes/init.php';
require __DIR__ . '/includes/menu.php';
exigir_login();

$temas = require __DIR__ . '/includes/temas.php';
$clave = $_GET['t'] ?? '';
if (!is_string($clave) || !isset($temas[$clave])) { header('Location: index.php'); exit; }
$tema = $temas[$clave];

$grupos = grupos_tema($clave);
$g = $_GET['g'] ?? '';
$g = (is_string($g) && isset($grupos[$g])) ? $g : '';

$titulo = $tema['titulo'] . ($g ? ' · ' . $grupos[$g] : '');
require __DIR__ . '/includes/header.php';

$sec = secciones_tema($clave);
$pendiente = '<p class="nota">Contenido en preparación.</p>';
// Contenido por sección. Lo que no existe en temas.php se muestra como pendiente.
$s = $tema['secciones'];
$contenido = [
  'causas'     => $s['Causas'] ?? $pendiente,
  'signos'     => $s['Signos y síntomas'] ?? $pendiente,
  'pronostico' => $s['Pronóstico'] ?? $pendiente,
  'tratamiento'=> $s['Tratamiento'] ?? null,
  'teorias'    => $s['Teoría'] ?? $pendiente,
  'terapias'   => $s['Terapia'] ?? $pendiente,
  'materiales' => $s['Materiales de apoyo'] ?? $pendiente,
  'evaluacion' => '<p>Un cuestionario breve para orientarte. No es un diagnóstico y tus respuestas no se guardan.</p><p><a class="boton" href="evaluacion.php?t=' . e($clave) . '">Hacer la evaluación</a></p>',
];
$orden = ['causas', 'signos', 'pronostico', 'tratamiento', 'teorias', 'terapias', 'materiales', 'evaluacion'];
?>
<article>
  <h1><?= e($tema['titulo']) ?><?= $g ? ' <small>· ' . e($grupos[$g]) . '</small>' : '' ?></h1>

  <nav class="etapas" aria-label="Etapa de vida">
    <a href="tema.php?t=<?= e($clave) ?>"<?= $g === '' ? ' class="activa"' : '' ?>>General</a>
    <?php foreach ($grupos as $k => $et): ?>
      <a href="tema.php?t=<?= e($clave) ?>&amp;g=<?= e($k) ?>"<?= $g === $k ? ' class="activa"' : '' ?>><?= e($et) ?></a>
    <?php endforeach; ?>
  </nav>
  <?php if ($g): ?>
    <p class="aviso-etapa">El contenido específico para «<?= e($grupos[$g]) ?>» está en preparación. Mientras tanto, esta es la información general.</p>
  <?php endif; ?>

  <?php if ($tema['cifras']): ?>
  <h2 id="datos"><?= e($sec['datos'][0]) ?></h2>
  <div class="cifras">
    <?php foreach ($tema['cifras'] as [$num, $texto]): ?>
      <div class="cifra"><strong><?= e($num) ?></strong><span><?= e($texto) ?></span></div>
    <?php endforeach; ?>
  </div>
  <?php if ($clave !== 'estres'): ?><p class="nota">Las cifras de Perú cuentan casos atendidos, no el total de personas afectadas.</p><?php endif; ?>
  <?php endif; ?>

  <h2 id="que-es"><?= e($sec['que-es'][0]) ?></h2>
  <p class="intro"><?= e($tema['intro']) ?></p>

  <?php foreach ($orden as $id):
    if ($contenido[$id] === null) continue;
    $nombre = $sec[$id][0] ?? 'Tratamiento'; ?>
    <details open id="<?= e($id) ?>">
      <summary><?= e($nombre) ?></summary>
      <?= $contenido[$id] /* HTML fijo escrito en temas.php, no viene del usuario */ ?>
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
