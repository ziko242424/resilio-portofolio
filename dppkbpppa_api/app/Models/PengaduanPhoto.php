<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PengaduanPhoto extends Model
{
    use HasFactory;

    protected $fillable = [
        'pengaduan_id',
        'photo_path',
        'photo_name'
    ];

    public function pengaduan()
    {
        return $this->belongsTo(Pengaduan::class, 'pengaduan_id');
    }
}