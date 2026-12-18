<?php
require __DIR__ . '/includes/init.php';
$titulo = 'Inicio';
require __DIR__ . '/includes/header.php';

// Índice del buscador: cada tema y cada una de sus secciones.
if (!function_exists('secciones_tema')) require __DIR__ . '/includes/menu.php';
$temas_b = require __DIR__ . '/includes/temas.php';
$sinonimos = ['signos' => 'sintomas senales', 'tratamiento' => 'medicamentos', 'terapias' => 'psicoterapia', 'causas' => 'factores motivos', 'datos' => 'cifras estadisticas', 'evaluacion' => 'test cuestionario'];
$indice = [];
foreach ($temas_b as $clave => $t) {
    $indice[] = ['t' => $t['titulo'], 'u' => 'tema.php?t=' . $clave, 'k' => ''];
    $secs = secciones_tema($clave);
    $secs['tratamiento'] = ['Tratamiento', ''];
    foreach (['datos', 'causas', 'signos', 'pronostico', 'tratamiento', 'teorias', 'terapias', 'evaluacion'] as $id) {
        $indice[] = ['t' => $t['titulo'] . ' · ' . $secs[$id][0], 'u' => 'tema.php?t=' . $clave . '#' . $id, 'k' => $sinonimos[$id] ?? ''];
    }
}
?>
<section class="portada hero">
  <div>
    <?php if (conectado()): ?><span class="etiqueta">Hola, <?= e($_SESSION['nombre']) ?></span><?php endif; ?>
    <span class="sobretitulo">Aquí encontrarás comprensión y orientación.</span>
    <h1><span class="t1">Lo que sientes <span class="resalta">importa</span>.</span> <span class="t2">Mereces ser escuchado, comprendido y acompañado.</span></h1>
    <p>Un espacio para aprender sobre salud mental y descubrir nuevas formas de cuidar tu bienestar emocional.</p>
    <form class="buscador" role="search" action="#" data-indice="<?= e(json_encode($indice, JSON_UNESCAPED_UNICODE)) ?>">
      <div class="buscador-caja">
        <input type="search" id="buscar" name="q" placeholder="Busca un tema: ansiedad, síntomas, terapia…" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="sugerencias" aria-autocomplete="list" aria-label="Buscar en el sitio">
        <ul id="sugerencias" role="listbox" hidden></ul>
      </div>
      <button class="boton" type="submit">Buscar</button>
    </form>
    <p class="buscador-msg" id="buscar-msg" role="status" hidden>No encontramos resultados. Prueba con «ansiedad», «depresión» o «estrés».</p>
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

<section class="seccion" id="salud-mental">
  <div class="cabecera-seccion" style="justify-content:center">
    <div>
      <h2 style="text-align:center">¿Qué es salud mental?</h2>
    </div>
  </div>
  <div class="def-fila">
    <p class="definicion">La salud mental se define como un <strong>estado de bienestar emocional, psicológico y social</strong> que permite a las personas enfrentar las situaciones cotidianas y el estrés, desarrollar sus capacidades, adquirir nuevos conocimientos, desempeñarse adecuadamente en el trabajo y participar activamente en su comunidad. Según la Organización Mundial de la Salud (OMS), constituye un derecho humano esencial y no se limita únicamente a la ausencia de enfermedades o trastornos mentales, sino que implica alcanzar un bienestar integral.</p>
    <img class="def-img" src="assets/img/cerebro.png" alt="Cerebro sonriente meditando" width="1024" height="1024" loading="lazy">
  </div>
  <h3 class="subtitulo-centro">Componentes principales</h3>
  <div class="planes">
    <div class="plan plan-ico"><h3 class="con-icono"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>Bienestar emocional</h3><p>Capacidad para reconocer, comprender y gestionar las propias emociones ante los altibajos cotidianos.</p>
      <ul class="checks"><li>Reconocer emociones</li><li>Comprenderlas</li><li>Gestionarlas</li></ul></div>
    <div class="plan plan-ico"><h3 class="con-icono"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>Bienestar psicológico</h3><p>Incluye la autoestima, la resiliencia ante la adversidad, la autonomía y la forma en que pensamos y percibimos el mundo.</p>
      <ul class="checks"><li>Autoestima</li><li>Resiliencia</li><li>Autonomía</li><li>Forma de pensar y percibir</li></ul></div>
    <div class="plan plan-ico"><h3 class="con-icono"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>Bienestar social</h3><p>Habilidad para establecer relaciones sanas, empatizar, comunicarse y sentirse parte de una comunidad.</p>
      <ul class="checks"><li>Relaciones sanas</li><li>Empatía y comunicación</li><li>Sentido de comunidad</li></ul></div>
  </div>
  <div class="minis">
    <div class="mini"><div class="mini-cab"><span class="mini-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg></span><h3>¿Cómo cuidar tu salud mental?</h3></div>
      <div class="mini-cuerpo"><p>Hábitos saludables que puedes aplicar a diario:</p>
      <ul><li>Dormir adecuadamente.</li><li>Practicar actividad física.</li><li>Expresar tus emociones.</li><li>Mantener relaciones saludables.</li><li>Dedicar tiempo a ti mismo.</li></ul></div></div>
    <div class="mini"><div class="mini-cab"><span class="mini-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg></span><h3>Señales de alerta</h3></div>
      <div class="mini-cuerpo"><p>Algunas señales que indican que debemos prestar atención a nuestro bienestar:</p>
      <ul><li>Tristeza persistente.</li><li>Cambios en el sueño.</li><li>Aislamiento social.</li><li>Preocupación excesiva.</li><li>Falta de motivación.</li></ul></div></div>
    <div class="mini"><div class="mini-cab"><span class="mini-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/></svg></span><h3>La importancia de pedir ayuda</h3></div>
      <div class="mini-cuerpo"><p>Acudir a un profesional de salud mental es una decisión positiva, y buscar apoyo no es una señal de debilidad.</p></div></div>
    <div class="mini"><div class="mini-cab"><span class="mini-ico"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg></span><h3>Mitos y realidades</h3></div>
      <div class="mini-cuerpo"><p>Una creencia común sobre la salud mental:</p>
      <ul><li><strong>Mito:</strong> solo algunas personas necesitan cuidar su salud mental.</li><li><strong>Realidad:</strong> todas las personas necesitan cuidar su bienestar mental.</li></ul></div></div>
  </div>
  <p class="ver-mas"><a class="boton" href="#">Leer más</a></p>
</section>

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
