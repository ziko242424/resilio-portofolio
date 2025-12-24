<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('pengaduan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('masyarakat_id')->constrained('masyarakat')->onDelete('cascade');
            $table->string('judul');
            $table->text('kronologi');
            $table->date('tanggal_lahir');
            $table->string('nik', 16);
            $table->enum('jenis_kelamin', ['L', 'P']);
            $table->text('alamat');
            $table->string('latitude')->nullable();
            $table->string('longitude')->nullable();
            $table->text('foto_bukti')->nullable();
            $table->enum('status', ['kasus_baru', 'verifikasi', 'sedang_tindak_lanjut', 'selesai'])->default('kasus_baru');
            $table->enum('jenis_penanganan', ['bimbingan_psikolog', 'bimbingan_hukum', 'medis', 'lainnya'])->nullable();
            $table->text('catatan_admin')->nullable();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('pengaduan');
    }
};