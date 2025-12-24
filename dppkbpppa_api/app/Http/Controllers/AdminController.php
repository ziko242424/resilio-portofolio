<?php

namespace App\Http\Controllers;

use App\Models\Pengaduan;
use App\Models\Tracking;
use App\Models\Masyarakat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AdminController extends Controller
{
    // GET ALL PENGADUAN (ADMIN)
    public function getPengaduan(Request $request)
    {
        $status = $request->query('status');
        
        $query = Pengaduan::with(['masyarakat', 'trackings', 'photos'])
                 ->orderBy('created_at', 'desc');

        if ($status) {
            $query->where('status', $status);
        }

        $pengaduan = $query->get();

        return response()->json([
            'success' => true,
            'data' => $pengaduan
        ]);
    }

    // UPDATE STATUS PENGADUAN
    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:kasus_baru,verifikasi,sedang_tindak_lanjut,selesai',
            'catatan_admin' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $pengaduan = Pengaduan::find($id);
        
        if (!$pengaduan) {
            return response()->json([
                'success' => false,
                'message' => 'Pengaduan tidak ditemukan'
            ], 404);
        }

        $pengaduan->update([
            'status' => $request->status,
            'catatan_admin' => $request->catatan_admin
        ]);

        // Buat tracking
        $deskripsi = $this->getStatusDescription($request->status);
        Tracking::create([
            'pengaduan_id' => $pengaduan->id,
            'status' => $request->status,
            'deskripsi' => $deskripsi,
            'tanggal' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status pengaduan berhasil diupdate',
            'data' => $pengaduan
        ]);
    }

    // UPDATE JENIS PENANGANAN
    public function updatePenanganan(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'jenis_penanganan' => 'required|in:bimbingan_psikolog,bimbingan_hukum,medis,lainnya'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        $pengaduan = Pengaduan::find($id);
        
        if (!$pengaduan) {
            return response()->json([
                'success' => false,
                'message' => 'Pengaduan tidak ditemukan'
            ], 404);
        }

        $pengaduan->update([
            'jenis_penanganan' => $request->jenis_penanganan
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Jenis penanganan berhasil diupdate',
            'data' => $pengaduan
        ]);
    }

    // GET DASHBOARD STATS
    public function getStats()
    {
        $totalPengaduan = Pengaduan::count();
        $kasusBaru = Pengaduan::where('status', 'kasus_baru')->count();
        $diverifikasi = Pengaduan::where('status', 'verifikasi')->count();
        $diproses = Pengaduan::where('status', 'sedang_tindak_lanjut')->count();
        $selesai = Pengaduan::where('status', 'selesai')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total_pengaduan' => $totalPengaduan,
                'kasus_baru' => $kasusBaru,
                'diverifikasi' => $diverifikasi,
                'diproses' => $diproses,
                'selesai' => $selesai
            ]
        ]);
    }

    // Helper function untuk deskripsi status
    private function getStatusDescription($status)
    {
        $descriptions = [
            'kasus_baru' => 'Laporan pengaduan telah diterima dan sedang menunggu verifikasi',
            'verifikasi' => 'Pengaduan sedang diverifikasi oleh admin',
            'sedang_tindak_lanjut' => 'Pengaduan sedang dalam proses penanganan',
            'selesai' => 'Pengaduan telah selesai ditangani'
        ];

        return $descriptions[$status] ?? 'Status updated';
    }
}