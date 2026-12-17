<?php require_once __DIR__ . '/menu.php'; ?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($titulo) ?> | <?= e(SITIO) ?></title>
  <script>(function(){var t=null;try{t=localStorage.getItem("tema")}catch(e){}if(t!=="dark"&&t!=="light"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t})();</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;800&family=DM+Sans:wght@500;700&display=swap">
  <link rel="stylesheet" href="assets/css/estilos.css">
</head>
<body>
<a class="saltar" href="#contenido">Saltar al contenido</a>
<div class="franja">¿Necesitas hablar con alguien ahora? Llama gratis al <a href="tel:113">113</a>, opción 5 (24 horas, Perú). <a href="ayuda.php">Ver opciones de ayuda →</a></div>
<header class="barra">
  <a class="logo" href="index.php" aria-label="<?= e(SITIO) ?> — Ir al inicio"><?= e(SITIO) ?></a>
  <button class="tema-btn" type="button" aria-label="Cambiar a modo noche" title="Modo claro / noche">
    <svg class="luna" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
    <svg class="sol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
  </button>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
  <nav id="menu">
    <a href="index.php">Inicio</a>
    <?php if (puede_ver()): foreach (NOMBRES_TEMA as $clave => $nombre): ?>
      <div class="menu-item" data-tema="<?= e($clave) ?>">
        <a href="tema.php?t=<?= e($clave) ?>"><?= e($nombre) ?> <span class="caret" aria-hidden="true">▾</span></a>
        <button class="sub-btn" type="button" aria-expanded="false" aria-label="Submenú de <?= e($nombre) ?>">▾</button>
        <div class="mega">
          <div class="mega-cab">
            <h3><?= e($nombre) ?></h3>
            <p><?= e(FRASES[$clave]) ?></p>
            <p class="mega-tit">Por etapa de vida</p>
            <div class="chips">
              <?php foreach (grupos_tema($clave) as $g => $et): ?>
                <a class="chip" href="tema.php?t=<?= e($clave) ?>&amp;g=<?= e($g) ?>"><?= e($et) ?></a>
              <?php endforeach; ?>
            </div>
          </div>
          <ol class="mega-indice">
            <?php $n = 0; foreach (secciones_tema($clave) as $id => [$et, $desc]): if ($id === 'evaluacion') continue; $n++; ?>
              <li><a href="tema.php?t=<?= e($clave) ?>#<?= e($id) ?>">
                <span class="n"><?= sprintf('%02d', $n) ?></span>
                <span class="t"><?= e($et) ?><small><?= e($desc) ?></small></span>
                <span class="fl" aria-hidden="true">→</span>
              </a></li>
            <?php endforeach; ?>
          </ol>
          <a class="mega-eval" href="evaluacion.php?t=<?= e($clave) ?>">
            <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <circle cx="32" cy="32" r="26" stroke="currentColor" stroke-opacity=".2" stroke-width="6"/>
              <circle cx="32" cy="32" r="26" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-dasharray="120 164" transform="rotate(-90 32 32)"/>
              <path d="M23 33l7 7 12-14" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="me-et">Autoevaluación · <?= e(INSTRUMENTOS[$clave]) ?></span>
            <strong>¿Cómo te sientes hoy?</strong>
            <span class="me-txt">Responde unas preguntas y obtén una orientación. No diagnostica y no guarda tus respuestas.</span>
            <span class="me-go">Empezar →</span>
          </a>
        </div>
      </div>
    <?php endforeach; endif; ?>
    <a class="destacado" href="ayuda.php">Pedir ayuda</a>
    <?php if (conectado()): ?>
      <div class="auth"><form action="logout.php" method="post">
        <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">
        <button class="enlace" type="submit">Salir</button>
      </form></div>
    <?php else: ?>
      <div class="auth"><a class="entrar" href="login.php">Inicia sesión</a>
      <a class="boton borde" href="registro.php">Crear cuenta</a></div>
    <?php endif; ?>
  </nav>
</header>
<main id="contenido">
