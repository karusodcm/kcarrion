<?php
require __DIR__ . '/includes/init.php';
$titulo = 'Inicio';
require __DIR__ . '/includes/header.php';
?>
<section class="portada hero">
  <div>
    <?php if (conectado()): ?><span class="etiqueta">Hola, <?= e($_SESSION['nombre']) ?></span><?php endif; ?>
    <span class="sobretitulo">Aquí encontrarás comprensión y orientación.</span>
    <h1><span class="t1">Lo que sientes <span class="resalta">importa</span>.</span> <span class="t2">Mereces ser escuchado, comprendido y acompañado.</span></h1>
    <p>Un espacio para aprender sobre salud mental y descubrir nuevas formas de cuidar tu bienestar emocional.</p>
    <p class="cierre">Estamos contigo en este camino.</p>
  </div>
  <?php /* Paisaje oculto por ahora: require __DIR__ . '/includes/escena.php'; */ ?>
  <?php /* Silueta que saluda, oculta por ahora:
  <span class="saludo" aria-hidden="true"><span class="cuerpo"></span><span class="mano"></span></span>
  */ ?>
  <!-- Imagen oculta por ahora (assets/img/portada.jpg):
  <img class="portada-img" src="assets/img/portada.jpg" alt="Tres personas sentadas juntas en un sofá" width="1200" height="900">
  -->
</section>

<div class="confianza">
  <span><b>3</b> temas</span>
  <span><b>Fuentes</b> citadas en cada tema</span>
  <span><b>Línea 113</b> opción 5, 24 horas</span>
  <span><b>Contenido</b> educativo</span>
</div>

<section class="seccion">
  <div class="cabecera-seccion">
    <div>
      <h2>Elige un tema</h2>
      <p class="sub">Cada uno sigue la misma estructura, para que encuentres lo que buscas.</p>
    </div>
  </div>
  <div class="planes">
    <div class="plan"><h3>Ansiedad</h3><p>Miedo o preocupación intensos y difíciles de controlar.</p>
      <ul class="checks"><li>Cifras y datos</li><li>Causas y teorías</li><li>Tratamiento y terapias</li></ul>
      <a class="boton borde" href="tema.php?t=ansiedad">Leer sobre ansiedad</a></div>
    <div class="plan top"><span class="insignia">Empieza aquí</span><h3>Depresión</h3><p>Tristeza o pérdida de interés que dura semanas.</p>
      <ul class="checks"><li>Cifras y datos</li><li>Causas y teorías</li><li>Pronóstico</li><li>Tratamiento y terapias</li></ul>
      <a class="boton" href="tema.php?t=depresion">Leer sobre depresión</a></div>
    <div class="plan"><h3>Estrés</h3><p>Tensión ante situaciones que nos exigen demasiado.</p>
      <ul class="checks"><li>Cifras y datos</li><li>Causas y teorías</li><li>Tratamiento y terapias</li></ul>
      <a class="boton borde" href="tema.php?t=estres">Leer sobre estrés</a></div>
  </div>
</section>

<section class="seccion claro">
  <h2>Qué encontrarás en cada tema</h2>
  <p class="sub">Una guía ordenada, de los datos al tratamiento.</p>
  <div class="funciones">
    <div class="funcion"><span class="icono">📊</span><h3>Cifras</h3><p>Datos estadísticos con sus fuentes.</p></div>
    <div class="funcion"><span class="icono">🧩</span><h3>Causas</h3><p>Qué factores influyen en que aparezca.</p></div>
    <div class="funcion"><span class="icono">📚</span><h3>Teorías</h3><p>Cómo se explica desde la psicología.</p></div>
    <div class="funcion"><span class="icono">🔭</span><h3>Pronóstico</h3><p>Qué esperar con el acompañamiento adecuado.</p></div>
    <div class="funcion"><span class="icono">💊</span><h3>Tratamiento</h3><p>Opciones disponibles y cuándo consultarlas.</p></div>
    <div class="funcion"><span class="icono">🗣️</span><h3>Terapias</h3><p>Enfoques terapéuticos más usados.</p></div>
  </div>
</section>

<section class="seccion">
  <h2 style="text-align:center">Preguntas frecuentes</h2>
  <div class="faq">
    <details><summary>¿Esta información reemplaza a un profesional?</summary><p>No. Es educativa y no reemplaza la evaluación de un profesional de salud.</p></details>
    <details><summary>¿Necesito una cuenta para leer los temas?</summary><p>No. Los temas se pueden leer sin cuenta. Si quieres tener una, puedes crearla desde «Crear cuenta».</p></details>
    <details><summary>¿Qué hago si necesito ayuda ahora?</summary><p>En Perú llama gratis al 113, opción 5 (24 horas). En una emergencia, acude al establecimiento de salud más cercano.</p></details>
  </div>
</section>

<section class="seccion llamada">
  <h2>¿Sientes que necesitas apoyo?</h2>
  <p>Hablar con un profesional es una decisión valiente. Te mostramos cómo y dónde hacerlo.</p>
  <a class="boton grande" href="ayuda.php">Pedir ayuda</a>
</section>
<?php require __DIR__ . '/includes/footer.php';
