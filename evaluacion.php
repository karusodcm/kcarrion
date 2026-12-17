<?php
require __DIR__ . '/includes/init.php';
require __DIR__ . '/includes/menu.php';
exigir_login();

$temas = require __DIR__ . '/includes/temas.php';
$evals = require __DIR__ . '/includes/evaluaciones.php';
$clave = $_GET['t'] ?? '';
if (!is_string($clave) || !isset($temas[$clave], $evals[$clave])) { header('Location: index.php'); exit; }
$ev = $evals[$clave];
$n  = count($ev['items']);
$max = count($ev['opciones']) - 1;

// Resultado: solo si llega un POST con todas las respuestas válidas.
$res = null;
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $resp = $_POST['r'] ?? [];
    $ok = is_array($resp) && count($resp) === $n;
    $suma = 0;
    $valores = [];
    for ($i = 0; $ok && $i < $n; $i++) {
        $v = $resp[$i] ?? null;
        if (!is_string($v) || !ctype_digit($v) || (int)$v > $max) { $ok = false; break; }
        $valores[$i] = (int)$v;
        $suma += in_array($i, $ev['inversos'], true) ? $max - (int)$v : (int)$v;
    }
    if (!$ok) {
        $error = 'Responde todas las preguntas para ver tu resultado.';
    } else {
        foreach ($ev['rangos'] as [$tope, $nivel, $texto]) {
            if ($suma <= $tope) { $res = [$suma, $nivel, $texto]; break; }
        }
        $alerta = $ev['alerta_item'] !== null && ($valores[$ev['alerta_item']] ?? 0) > 0;
    }
}

$titulo = 'Evaluación · ' . $temas[$clave]['titulo'];
require __DIR__ . '/includes/header.php';
?>
<article>
  <h1>Evaluación de <?= e(strtolower($temas[$clave]['titulo'])) ?></h1>
  <p class="intro"><?= e($ev['nombre']) ?>. Es un cuestionario de tamizaje: orienta, <strong>no diagnostica</strong>. Tus respuestas no se guardan.</p>

  <?php if ($res): ?>
    <div class="resultado">
      <p class="nota">Puntaje (<?= e($ev['instrumento']) ?>)</p>
      <p class="puntaje"><?= (int)$res[0] ?> <small>de <?= $n * $max ?></small></p>
      <h2><?= e($res[1]) ?></h2>
      <p><?= e($res[2]) ?></p>
      <?php if (!empty($alerta)): ?>
        <p class="error"><strong>Marcaste pensamientos de lastimarte o de que estarías mejor muerto(a).</strong> No tienes que pasar por esto solo(a). Llama gratis al <a href="tel:113">113</a>, opción 5 (24 horas, Perú). En una emergencia, acude al establecimiento de salud más cercano.</p>
      <?php endif; ?>
      <p class="nota">Este resultado no es un diagnóstico. Solo un profesional de salud puede evaluarte.</p>
      <p>
        <a class="boton" href="ayuda.php">Pedir ayuda</a>
        <a class="boton borde" href="evaluacion.php?t=<?= e($clave) ?>">Repetir</a>
        <a class="boton borde" href="tema.php?t=<?= e($clave) ?>">Volver al tema</a>
      </p>
    </div>
  <?php else: ?>
    <?php if ($error): ?><p class="error"><?= e($error) ?></p><?php endif; ?>
    <form method="post" class="evaluacion">
      <p><strong><?= e($ev['periodo']) ?></strong></p>
      <?php foreach ($ev['items'] as $i => $texto): ?>
        <fieldset>
          <legend><span class="num"><?= $i + 1 ?></span> <?= e($texto) ?></legend>
          <div class="opciones">
            <?php foreach ($ev['opciones'] as $v => $op): ?>
              <label><input type="radio" name="r[<?= $i ?>]" value="<?= $v ?>" required<?= (isset($_POST['r'][$i]) && $_POST['r'][$i] === (string)$v) ? ' checked' : '' ?>> <?= e($op) ?></label>
            <?php endforeach; ?>
          </div>
        </fieldset>
      <?php endforeach; ?>
      <button class="boton grande" type="submit">Ver resultado</button>
    </form>
  <?php endif; ?>
  <p class="nota">Fuente del instrumento: <?= e($ev['fuente']) ?></p>
</article>
<?php require __DIR__ . '/includes/footer.php';
