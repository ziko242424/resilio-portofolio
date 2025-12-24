<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pengaduan extends Model
{
    use HasFactory;

    protected $table = 'pengaduan';

    public function photos()
{
    return $this->hasMany(PengaduanPhoto::class, 'pengaduan_id');
}

    protected $fillable = [
    'masyarakat_id', 'nomor_form', 'hari', 'tanggal', 'relawan_petugas', 'pelapor_via',
    'nama','nik','jenis_kelamin','tempat_tgl_lahir','alamat','kelurahan','kecamatan','kab_kota','no_tel','hp','pendidikan',
    'agama','pekerjaan','status_perkawinan',
    'jenis_kekerasan_perempuan','jenis_kekerasan_anak','lokasi_kekerasan','lokasi_kekerasan_lainnya',
    'kronologi','dampak',
    'pelaku_nama','pelaku_jenis_kelamin','pelaku_tempat_tgl_lahir','pelaku_alamat','pelaku_kel','pelaku_kec','pelaku_kab_kota',
    'pelaku_no_tel','pelaku_hp','pelaku_pendidikan','pelaku_agama','pelaku_pekerjaan','pelaku_status_perkawinan','hubungan_dengan_korban',
    'latitude','longitude','status','jenis_penanganan','catatan_admin'
];

protected $casts = [
    'agama' => 'array',
    'pekerjaan' => 'array',
    'status_perkawinan' => 'array',
    'jenis_kekerasan_perempuan' => 'array',
    'jenis_kekerasan_anak' => 'array',
    'lokasi_kekerasan' => 'array',
    'dampak' => 'array',
    'tanggal' => 'date',
];

    public function masyarakat()
    {
        return $this->belongsTo(Masyarakat::class, 'masyarakat_id');
    }

    public function trackings()
    {
        return $this->hasMany(Tracking::class, 'pengaduan_id');
    }
}