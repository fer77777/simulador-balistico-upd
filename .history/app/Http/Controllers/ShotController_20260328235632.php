<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Shot;

class ShotController extends Controller
{
    public function store(Request $request) {
    return Shot::create($request->all());
}
}
