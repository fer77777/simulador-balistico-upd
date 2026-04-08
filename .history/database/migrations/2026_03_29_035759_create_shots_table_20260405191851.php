<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void 
    {
        Schema::create('shots', function (Blueprint $table) {
            $table->id();
            $table->float('inclination'); // Cambiamos 'angle' por 'inclination' para que coincida con tu diseño
            $table->float('velocity');    // La velocidad inicial (m/s)
            $table->float('distance');    // El alcance o distancia total calculada (m)
            $table->timestamps();         // Esto generará created_at para la columna Fecha/Hora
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