<?php
// Cuestionarios de tamizaje. Son orientativos y NO dan un diagnóstico.
// Las respuestas no se guardan: se calculan y se muestran en el momento.
// Revisa el texto con la versión oficial en español que vayas a usar.
return [
'depresion' => [
  'instrumento' => 'PHQ-9',
  'nombre'      => 'Cuestionario sobre la salud del paciente (PHQ-9)',
  'periodo'     => 'Durante las últimas 2 semanas, ¿con qué frecuencia le han molestado los siguientes problemas?',
  'opciones'    => ['Nunca', 'Varios días', 'Más de la mitad de los días', 'Casi todos los días'],
  'items' => [
    'Poco interés o placer en hacer las cosas.',
    'Se ha sentido decaído(a), deprimido(a) o sin esperanzas.',
    'Dificultad para dormir o permanecer dormido(a), o dormir demasiado.',
    'Se ha sentido cansado(a) o con poca energía.',
    'Sin apetito o ha comido en exceso.',
    'Se ha sentido mal consigo mismo(a), o que es un fracaso, o que ha quedado mal con usted mismo(a) o con su familia.',
    'Dificultad para concentrarse en ciertas actividades, como leer el periódico o ver televisión.',
    '¿Se ha movido o hablado tan lento que otras personas podrían notarlo? O lo contrario: ha estado tan inquieto(a) o agitado(a) que se ha estado moviendo mucho más de lo normal.',
    'Pensamientos de que estaría mejor muerto(a) o de lastimarse de alguna manera.',
  ],
  'inversos' => [],
  'alerta_item' => 8,
  'rangos' => [
    [4,  'Síntomas mínimos',            'Tu puntaje sugiere pocos o ningún síntoma de depresión.'],
    [9,  'Síntomas leves',              'Conviene observar cómo evolucionas. Si persisten, habla con alguien de confianza o con un profesional.'],
    [14, 'Síntomas moderados',          'Se recomienda consultar con un profesional de salud para una evaluación.'],
    [19, 'Síntomas moderadamente graves','Se recomienda consultar pronto con un profesional de salud.'],
    [27, 'Síntomas graves',             'Se recomienda consultar pronto con un profesional de salud.'],
  ],
  'fuente' => 'Spitzer, Kroenke y Williams (1999). El PHQ-9 puede usarse libremente.',
],
'ansiedad' => [
  'instrumento' => 'GAD-7',
  'nombre'      => 'Escala de ansiedad generalizada (GAD-7)',
  'periodo'     => 'Durante las últimas 2 semanas, ¿con qué frecuencia le han molestado los siguientes problemas?',
  'opciones'    => ['Nunca', 'Varios días', 'Más de la mitad de los días', 'Casi todos los días'],
  'items' => [
    'Sentirse nervioso(a), ansioso(a) o muy alterado(a).',
    'No poder dejar de preocuparse o no poder controlar la preocupación.',
    'Preocuparse demasiado por diferentes cosas.',
    'Dificultad para relajarse.',
    'Estar tan inquieto(a) que es difícil permanecer sentado(a) tranquilamente.',
    'Molestarse o ponerse irritable fácilmente.',
    'Sentir miedo como si algo terrible pudiera pasar.',
  ],
  'inversos' => [],
  'alerta_item' => null,
  'rangos' => [
    [4,  'Ansiedad mínima',  'Tu puntaje sugiere pocos o ningún síntoma de ansiedad.'],
    [9,  'Ansiedad leve',    'Conviene observar cómo evolucionas. Si persiste, habla con un profesional.'],
    [14, 'Ansiedad moderada','Se recomienda consultar con un profesional de salud para una evaluación.'],
    [21, 'Ansiedad grave',   'Se recomienda consultar pronto con un profesional de salud.'],
  ],
  'fuente' => 'Spitzer, Kroenke, Williams y Löwe (2006). El GAD-7 puede usarse libremente.',
],
'estres' => [
  'instrumento' => 'PSS-10',
  'nombre'      => 'Escala de estrés percibido (PSS-10)',
  'periodo'     => 'Durante el último mes, ¿con qué frecuencia...',
  'opciones'    => ['Nunca', 'Casi nunca', 'De vez en cuando', 'A menudo', 'Muy a menudo'],
  'items' => [
    '...ha estado afectado(a) por algo que ha ocurrido inesperadamente?',
    '...se ha sentido incapaz de controlar las cosas importantes en su vida?',
    '...se ha sentido nervioso(a) o estresado(a)?',
    '...ha estado seguro(a) sobre su capacidad para manejar sus problemas personales?',
    '...ha sentido que las cosas le van bien?',
    '...ha sentido que no podía afrontar todas las cosas que tenía que hacer?',
    '...ha podido controlar las dificultades de su vida?',
    '...se ha sentido que tenía todo bajo control?',
    '...ha estado enfadado(a) porque las cosas que le han ocurrido estaban fuera de su control?',
    '...ha sentido que las dificultades se acumulan tanto que no puede superarlas?',
  ],
  'inversos' => [3, 4, 6, 7], // posiciones (desde 0) que se puntúan al revés
  'alerta_item' => null,
  'rangos' => [
    [13, 'Estrés percibido bajo',     'Tu puntaje sugiere un nivel bajo de estrés percibido.'],
    [26, 'Estrés percibido moderado', 'Conviene revisar qué te está exigiendo tanto y buscar apoyo o pausas.'],
    [40, 'Estrés percibido alto',     'Se recomienda hablar con un profesional de salud sobre cómo manejarlo.'],
  ],
  'fuente' => 'Cohen, Kamarck y Mermelstein (1983). Uso orientativo: los rangos no son puntos de corte oficiales.',
],
];
