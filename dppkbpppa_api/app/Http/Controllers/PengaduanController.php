<?php

namespace App\Http\Controllers;

use App\Models\Pengaduan;
use App\Models\PengaduanPhoto;
use App\Models\Tracking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class PengaduanController extends Controller
{
    // BUAT PENGADUAN BARU (MASYARAKAT)
    public function store(Request $request)
    {
        // Validasi dasar. Untuk field-array yang dikirim sebagai JSON string, 
        // kita terima sebagai nullable (akan di-parse nanti).
        $validator = Validator::make($request->all(), [
            'nomor_form' => 'nullable|string|max:100',
            'hari' => 'nullable|string|max:50',
            'tanggal' => 'nullable|date',
            'relawan_petugas' => 'nullable|string|max:255',
            'pelapor_via' => 'nullable|string|in:datang,telepon',
            // 'judul' => 'required|string|max:255',
            'nama' => 'required|string|max:255',
            'nik' => 'required|string|size:16',
            'jenis_kelamin' => 'required|string|in:L,P',
            'tempat_tgl_lahir' => 'nullable|string|max:255',
            'alamat' => 'required|string',
            // 'kelurahan' => 'nullable|string|max:255',
            // 'kecamatan' => 'nullable|string|max:255',
            // 'kab_kota' => 'nullable|string|max:255',
            'no_tel' => 'nullable|string|max:50',
            'hp' => 'nullable|string|max:50',
            'pendidikan' => 'nullable|string|max:100',

            // Kita terima opsi yg dikirim sebagai JSON string atau array
            'agama' => 'nullable',
            'pekerjaan' => 'nullable',
            'status_perkawinan' => 'nullable',

            // Kasus & lokasi
            'jenis_kekerasan_perempuan' => 'nullable',
            'jenis_kekerasan_anak' => 'nullable',
            'lokasi_kekerasan' => 'nullable',
            'lokasi_kekerasan_lainnya' => 'nullable|string|max:255',

            'kronologi' => 'required|string',
            'dampak' => 'nullable',

            // Identitas pelaku (opsional)
            'pelaku_nama' => 'nullable|string|max:255',
            'pelaku_jenis_kelamin' => 'nullable|string|max:5',
            'pelaku_tempat_tgl_lahir' => 'nullable|string|max:255',
            'pelaku_alamat' => 'nullable|string',
            // 'pelaku_kel' => 'nullable|string|max:255',
            // 'pelaku_kec' => 'nullable|string|max:255',
            // 'pelaku_kab_kota' => 'nullable|string|max:255',
            'pelaku_no_tel' => 'nullable|string|max:50',
            'pelaku_hp' => 'nullable|string|max:50',
            'pelaku_pendidikan' => 'nullable|string|max:100',
            'pelaku_agama' => 'nullable|string|max:100',
            'pelaku_pekerjaan' => 'nullable|string|max:100',
            'pelaku_status_perkawinan' => 'nullable|string|max:100',
            'hubungan_dengan_korban' => 'nullable|string|max:255',

            'latitude' => 'nullable|string',
            'longitude' => 'nullable|string',

            'foto_bukti' => 'nullable|array',
            'foto_bukti.*' => 'image|mimes:jpeg,png,jpg,gif|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // Helper: jika field bisa berupa JSON-string atau array, konversi ke array.
        $parseArrayField = function ($input) {
            if ($input === null) return null;
            if (is_array($input)) return $input;
            // coba decode JSON
            if (is_string($input)) {
                $decoded = json_decode($input, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    return $decoded;
                }
                // jika bukan JSON, kembalikan array split oleh koma (jika ada)
                $trimmed = trim($input);
                if ($trimmed === '') return null;
                return array_map('trim', explode(',', $trimmed));
            }
            return null;
        };

        // Parsing beberapa fields
        $agama = $parseArrayField($request->input('agama'));
        $pekerjaan = $parseArrayField($request->input('pekerjaan'));
        $status_perkawinan = $parseArrayField($request->input('status_perkawinan'));
        $jenis_kekerasan_perempuan = $parseArrayField($request->input('jenis_kekerasan_perempuan'));
        $jenis_kekerasan_anak = $parseArrayField($request->input('jenis_kekerasan_anak'));
        $lokasi_kekerasan = $parseArrayField($request->input('lokasi_kekerasan'));
        $dampak = $parseArrayField($request->input('dampak')); // bisa jadi object/json

        // Buat pengaduan - pastikan kolom di DB sesuai dengan nama-nama ini
        $pengaduan = Pengaduan::create([
            'masyarakat_id' => $request->user()->id,
            // 'nomor_form' => $request->input('nomor_form'),
            // 'hari' => $request->input('hari'),
            // 'tanggal' => $request->input('tanggal'),
            // 'relawan_petugas' => $request->input('relawan_petugas'),
            // 'pelapor_via' => $request->input('pelapor_via'),
            // 'judul' => $request->input('judul'),
            'nama' => $request->input('nama'),
            'nik' => $request->input('nik'),
            'jenis_kelamin' => $request->input('jenis_kelamin'),
            'tempat_tgl_lahir' => $request->input('tempat_tgl_lahir'),
            'alamat' => $request->input('alamat'),
            // 'kelurahan' => $request->input('kelurahan'),
            // 'kecamatan' => $request->input('kecamatan'),
            // 'kab_kota' => $request->input('kab_kota'),
            'no_tel' => $request->input('no_tel'),
            // 'hp' => $request->input('hp'),
            'pendidikan' => $request->input('pendidikan'),

            // simpan array sebagai JSON (pastikan kolom tipe text/json)
            'agama' => $agama ? json_encode($agama) : null,
            'pekerjaan' => $pekerjaan ? json_encode($pekerjaan) : null,
            'status_perkawinan' => $status_perkawinan ? json_encode($status_perkawinan) : null,

            'jenis_kekerasan_perempuan' => $jenis_kekerasan_perempuan ? json_encode($jenis_kekerasan_perempuan) : null,
            'jenis_kekerasan_anak' => $jenis_kekerasan_anak ? json_encode($jenis_kekerasan_anak) : null,
            'lokasi_kekerasan' => $lokasi_kekerasan ? json_encode($lokasi_kekerasan) : null,
            'lokasi_kekerasan_lainnya' => $request->input('lokasi_kekerasan_lainnya'),

            'kronologi' => $request->input('kronologi'),
            'dampak' => $dampak ? json_encode($dampak) : null,

            // pelaku (opsional) — jika kamu ingin memisah di tabel lain, ganti sesuai relasi
            'pelaku_nama' => $request->input('pelaku_nama'),
            'pelaku_jenis_kelamin' => $request->input('pelaku_jenis_kelamin'),
            'pelaku_tempat_tgl_lahir' => $request->input('pelaku_tempat_tgl_lahir'),
            'pelaku_alamat' => $request->input('pelaku_alamat'),
            // 'pelaku_kel' => $request->input('pelaku_kel'),
            // 'pelaku_kec' => $request->input('pelaku_kec'),
            // 'pelaku_kab_kota' => $request->input('pelaku_kab_kota'),
            'pelaku_no_tel' => $request->input('pelaku_no_tel'),
            'pelaku_hp' => $request->input('pelaku_hp'),
            'pelaku_pendidikan' => $request->input('pelaku_pendidikan'),
            'pelaku_agama' => $request->input('pelaku_agama'),
            'pelaku_pekerjaan' => $request->input('pelaku_pekerjaan'),
            'pelaku_status_perkawinan' => $request->input('pelaku_status_perkawinan'),
            'hubungan_dengan_korban' => $request->input('hubungan_dengan_korban'),

            // 'latitude' => $request->input('latitude'),
            // 'longitude' => $request->input('longitude'),

            'status' => 'kasus_baru',
            'jenis_penanganan' => $request->input('jenis_penanganan')
        ]);

        // Handle multiple file uploads
        $uploadedPhotos = [];
        if ($request->hasFile('foto_bukti')) {
            foreach ($request->file('foto_bukti') as $photo) {
                if ($photo->isValid()) {
                    // Simpan di storage/public/pengaduan_photos
                    $photoPath = $photo->store('pengaduan_photos', 'public');
                    $photoName = $photo->getClientOriginalName();

                    $pengaduanPhoto = PengaduanPhoto::create([
                        'pengaduan_id' => $pengaduan->id,
                        'photo_path' => $photoPath,
                        'photo_name' => $photoName
                    ]);

                    $uploadedPhotos[] = [
                        'id' => $pengaduanPhoto->id,
                        'path' => $photoPath,
                        'name' => $photoName,
                        'url' => Storage::url($photoPath)
                    ];
                }
            }
        }

        // Create initial tracking
        Tracking::create([
            'pengaduan_id' => $pengaduan->id,
            'status' => 'kasus_baru',
            'deskripsi' => 'Laporan pengaduan telah diterima dan sedang menunggu verifikasi',
            'tanggal' => now(),
        ]);

        // Kembalikan data lengkap termasuk photos dan trackings
        $pengaduan->load(['photos', 'trackings']);

        return response()->json([
            'success' => true,
            'message' => 'Pengaduan berhasil dikirim',
            'data' => $pengaduan,
            'uploaded_photos' => $uploadedPhotos
        ], 201);
    }

    // ... tetapkan method myPengaduan() dan show() seperti sebelumnya ...
     // GET PENGADUAN BY MASYARAKAT (HISTORY) - UPDATE UNTUK LOAD PHOTOS
     public function myPengaduan(Request $request)
     {
         $pengaduan = Pengaduan::with(['masyarakat', 'photos'])
                     ->where('masyarakat_id', $request->user()->id)
                     ->orderBy('created_at', 'desc')
                     ->get();
 
         return response()->json([
             'success' => true,
             'data' => $pengaduan
         ]);
     }
 
     // GET DETAIL PENGADUAN - UPDATE UNTUK LOAD PHOTOS
     public function show($id)
     {
         $pengaduan = Pengaduan::with(['masyarakat', 'trackings', 'photos'])
                     ->find($id);
 
         if (!$pengaduan) {
             return response()->json([
                 'success' => false,
                 'message' => 'Pengaduan tidak ditemukan'
             ], 404);
         }
 
         return response()->json([
             'success' => true,
             'data' => $pengaduan
         ]);
     }
}
