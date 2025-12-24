<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Foundation\Auth\User as Authenticatable;

class Masyarakat extends Authenticatable
{
    use HasFactory, HasApiTokens;

    protected $table = 'masyarakat';
    
    protected $fillable = [
        'nama',
        'email', 
        'no_hp',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    public function pengaduan()
    {
        return $this->hasMany(Pengaduan::class, 'masyarakat_id');
    }
}