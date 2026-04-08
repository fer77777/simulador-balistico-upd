<?php

use Inertia\Inertia;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return Inertia::render('Simulator', [
        'highScores' => [] // Aquí podrías pasar datos del modelo Score
    ]);
});
