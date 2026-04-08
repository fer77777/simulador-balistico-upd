<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void {
    Schema::create('shots', function (Blueprint $table) {
        $table->id();
        $table->float('angle');    // El ángulo que eliges con el slider
        $table->float('velocity'); // La potencia/velocidad
        $table->timestamps();      // Fecha y hora del disparo
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('shots');
    }
};
