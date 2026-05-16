<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tambahkan kolom deleted_at untuk soft delete ke tabel pets.
     */
    public function up(): void
    {
        Schema::table('pets', function (Blueprint $table) {
            $table->softDeletes(); // Menambah kolom deleted_at nullable
        });
    }

    public function down(): void
    {
        Schema::table('pets', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });
    }
};
