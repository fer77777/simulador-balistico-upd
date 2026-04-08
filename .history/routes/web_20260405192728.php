<?php

use App\Http\Controllers\ShotController;
use Illuminate\Support\Facades\Route;

// La ruta principal ahora la gestiona el controlador
// Esto cargará el historial de la base de datos automáticamente
Route::get('/', [ShotController::class, 'index'])->name('simulador.index');

// Esta es la ruta que recibirá los datos cuando presiones "¡FUEGO!"
Route::post('/shots', [ShotController::class, 'store'])->name('shots.store');