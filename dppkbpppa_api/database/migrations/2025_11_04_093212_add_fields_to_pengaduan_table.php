<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddFieldsToPengaduanTable extends Migration
{
    public function up()
    {
        Schema::table('pengaduan', function (Blueprint $table) {
            // umum / header
            if (!Schema::hasColumn('pengaduan', 'nomor_form')) $table->string('nomor_form')->nullable();
            if (!Schema::hasColumn('pengaduan', 'hari')) $table->string('hari')->nullable();
            if (!Schema::hasColumn('pengaduan', 'tanggal')) $table->date('tanggal')->nullable();
            if (!Schema::hasColumn('pengaduan', 'relawan_petugas')) $table->string('relawan_petugas')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelapor_via')) $table->string('pelapor_via')->nullable();

            // identitas korban / klien
            if (!Schema::hasColumn('pengaduan', 'tempat_tgl_lahir')) $table->string('tempat_tgl_lahir')->nullable();
            if (!Schema::hasColumn('pengaduan', 'kelurahan')) $table->string('kelurahan')->nullable();
            if (!Schema::hasColumn('pengaduan', 'kecamatan')) $table->string('kecamatan')->nullable();
            if (!Schema::hasColumn('pengaduan', 'kab_kota')) $table->string('kab_kota')->nullable();
            if (!Schema::hasColumn('pengaduan', 'no_tel')) $table->string('no_tel')->nullable();
            if (!Schema::hasColumn('pengaduan', 'hp')) $table->string('hp')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pendidikan')) $table->string('pendidikan')->nullable();

            // array / json (simpan sebagai TEXT bila DB tidak support json)
            if (!Schema::hasColumn('pengaduan', 'agama')) $table->text('agama')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pekerjaan')) $table->text('pekerjaan')->nullable();
            if (!Schema::hasColumn('pengaduan', 'status_perkawinan')) $table->text('status_perkawinan')->nullable();

            if (!Schema::hasColumn('pengaduan', 'jenis_kekerasan_perempuan')) $table->text('jenis_kekerasan_perempuan')->nullable();
            if (!Schema::hasColumn('pengaduan', 'jenis_kekerasan_anak')) $table->text('jenis_kekerasan_anak')->nullable();
            if (!Schema::hasColumn('pengaduan', 'lokasi_kekerasan')) $table->text('lokasi_kekerasan')->nullable();
            if (!Schema::hasColumn('pengaduan', 'lokasi_kekerasan_lainnya')) $table->string('lokasi_kekerasan_lainnya')->nullable();

            if (!Schema::hasColumn('pengaduan', 'dampak')) $table->text('dampak')->nullable();

            // pelaku (opsional)
            if (!Schema::hasColumn('pengaduan', 'pelaku_nama')) $table->string('pelaku_nama')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_jenis_kelamin')) $table->string('pelaku_jenis_kelamin')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_tempat_tgl_lahir')) $table->string('pelaku_tempat_tgl_lahir')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_alamat')) $table->text('pelaku_alamat')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_kel')) $table->string('pelaku_kel')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_kec')) $table->string('pelaku_kec')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_kab_kota')) $table->string('pelaku_kab_kota')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_no_tel')) $table->string('pelaku_no_tel')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_hp')) $table->string('pelaku_hp')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_pendidikan')) $table->string('pelaku_pendidikan')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_agama')) $table->string('pelaku_agama')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_pekerjaan')) $table->string('pelaku_pekerjaan')->nullable();
            if (!Schema::hasColumn('pengaduan', 'pelaku_status_perkawinan')) $table->string('pelaku_status_perkawinan')->nullable();
            if (!Schema::hasColumn('pengaduan', 'hubungan_dengan_korban')) $table->string('hubungan_dengan_korban')->nullable();

            if (!Schema::hasColumn('pengaduan', 'latitude')) $table->string('latitude')->nullable();
            if (!Schema::hasColumn('pengaduan', 'longitude')) $table->string('longitude')->nullable();
        });
    }

    public function down()
    {
        Schema::table('pengaduan', function (Blueprint $table) {
            $cols = [
                'nomor_form','hari','tanggal','relawan_petugas','pelapor_via',
                'tempat_tgl_lahir','kelurahan','kecamatan','kab_kota','no_tel','hp','pendidikan',
                'agama','pekerjaan','status_perkawinan',
                'jenis_kekerasan_perempuan','jenis_kekerasan_anak','lokasi_kekerasan','lokasi_kekerasan_lainnya',
                'dampak',
                'pelaku_nama','pelaku_jenis_kelamin','pelaku_tempat_tgl_lahir','pelaku_alamat','pelaku_kel','pelaku_kec','pelaku_kab_kota',
                'pelaku_no_tel','pelaku_hp','pelaku_pendidikan','pelaku_agama','pelaku_pekerjaan','pelaku_status_perkawinan','hubungan_dengan_korban',
                'latitude','longitude'
            ];
            foreach ($cols as $c) {
                if (Schema::hasColumn('pengaduan', $c)) {
                    $table->dropColumn($c);
                }
            }
        });
    }
}
