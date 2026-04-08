<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Shot;
use Inertia\Inertia;

class ShotController extends Controller
{
    /**
     * Muestra la vista principal con el historial de tiros.
     */
    public function index()
    {
        // Traemos todos los tiros de la base de datos, del más reciente al más antiguo
        $historial = Shot::latest()->get();

        // Enviamos los datos a la vista de React (Simulator.tsx)
        return Inertia::render('Simulator', [
            'historial' => $historial
        ]);
    }

    /**
     * Guarda un nuevo registro de disparo.
     */
    public function store(Request $request)
    {
        // 1. Validamos los datos para evitar errores en la base de datos
        $data = $request->validate([
            'inclination' => 'required|numeric',
            'velocity'    => 'required|numeric',
            'distance'    => 'required|numeric',
        ]);

        // 2. Creamos el registro en MySQL
        Shot::create($data);

        // 3. Redireccionamos atrás. Inertia detectará esto y refrescará 
        // los datos de la tabla automáticamente sin recargar la página.
        return back();
    }
}