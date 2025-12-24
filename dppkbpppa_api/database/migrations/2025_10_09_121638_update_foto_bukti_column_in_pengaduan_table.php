<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('pengaduan', function (Blueprint $table) {
            // Ubah dari string ke text untuk menyimpan JSON yang lebih panjang
            $table->text('foto_bukti')->nullable()->change();
        });
    }

    public function down()
    {
        Schema::table('pengaduan', function (Blueprint $table) {
            $table->string('foto_bukti')->nullable()->change();
        });
    }
};