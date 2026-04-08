<?php

use App\Models\Shot;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/save-shot', function (Request $request) {
    return Shot::create([
        'angle'    => $request->input('angle'),
        'velocity' => $request->input('velocity'),
    ]);
});