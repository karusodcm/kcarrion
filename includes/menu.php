<?php
// Submenú de cada tema: secciones y grupos de edad. Edita aquí los nombres.
const NOMBRES_TEMA = ['depresion' => 'Depresión', 'ansiedad' => 'Ansiedad', 'estres' => 'Estrés'];

const FRASES = [
    'depresion' => 'Cuando la tristeza o la pérdida de interés duran semanas.',
    'ansiedad'  => 'Cuando el miedo o la preocupación se vuelven difíciles de controlar.',
    'estres'    => 'Cuando las exigencias superan los recursos para afrontarlas.',
];
const INSTRUMENTOS = ['depresion' => 'PHQ-9', 'ansiedad' => 'GAD-7', 'estres' => 'PSS-10'];

function secciones_tema(string $clave): array {
    $de = ['depresion' => 'la depresión', 'ansiedad' => 'la ansiedad', 'estres' => 'el estrés'][$clave];
    $causa = $clave === 'estres' ? 'lo' : 'la';
    return [
        'datos'      => ['Datos actuales', 'Cifras en el mundo y en Perú.'],
        'que-es'     => ["¿Qué es $de?", 'Definición y características.'],
        'causas'     => ["¿Qué $causa causa?", 'Factores que influyen.'],
        'signos'     => ['Signos y síntomas', 'Cómo reconocerlo.'],
        'pronostico' => ['Pronóstico', 'Qué esperar con apoyo.'],
        'teorias'    => ['Teorías', 'Cómo se explica.'],
        'terapias'   => ['Tipos de terapia', 'Enfoques más usados.'],
        'materiales' => ['Materiales de apoyo', 'Guías y recursos.'],
        'evaluacion' => ['Evaluación', 'Cuestionario breve de tamizaje.'],
    ];
}

function grupos_tema(string $clave): array {
    return [
        'infantil'     => NOMBRES_TEMA[$clave] . ' infantil',
        'adolescencia' => 'Adolescencia',
        'adulto'       => 'Adulto',
        'adulto-mayor' => 'Adulto mayor',
    ];
}
