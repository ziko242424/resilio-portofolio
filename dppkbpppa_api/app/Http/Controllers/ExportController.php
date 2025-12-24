<?php

namespace App\Http\Controllers;

use App\Models\Pengaduan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\DB;
use Exception;

class ExportController extends Controller
{
    public function exportPengaduan($id)
    {
        $pengaduan = Pengaduan::with(['masyarakat', 'trackings'])
                    ->find($id);

        if (!$pengaduan) {
            return response()->json([
                'success' => false,
                'message' => 'Pengaduan tidak ditemukan'
            ], 404);
        }

        if ($pengaduan->status !== 'selesai') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya pengaduan dengan status selesai yang dapat diexport'
            ], 400);
        }

        // Generate CSV content
        $csvContent = $this->generateCsvContent($pengaduan);
        
        // Buat nama file
        $fileName = "Laporan_Pengaduan_" . $pengaduan->id . "_" . date('Ymd_His') . ".csv";
        
        // Return CSV file
        return Response::make($csvContent, 200, [
            'Content-Type' => 'text/csv; charset=utf-8',
            'Content-Disposition' => 'attachment; filename="' . $fileName . '"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0'
        ]);
    }

    private function generateCsvContent($pengaduan)
{
    $output = fopen('php://output', 'w');
    ob_start();

    // 1. TAMBAHKAN BOM UTF-8 untuk Excel (PENTING!)
    fwrite($output, "\xEF\xBB\xBF");
    
    // Set delimiter untuk Excel Indonesia (gunakan ;)
    fputcsv($output, ['sep=;']);
    
    // 1. HEADER UTAMA
    fputcsv($output, ['DPPKBPPPA KOTA PRABUMULIH']);
    fputcsv($output, ['LAPORAN DETAIL PENGADUAN KASUS']);
    fputcsv($output, ['']);
    
    // 2. INFORMASI PENGADUAN
    fputcsv($output, ['INFORMASI PENGADUAN'], ';');
    fputcsv($output, ['No. Laporan', $pengaduan->id]);
    
    // FIX: Format tanggal pengaduan dari created_at
    $tanggalPengaduanExcel = $this->formatDateTimeForExcel($pengaduan->created_at);
    fputcsv($output, ['Tanggal Pengaduan', $tanggalPengaduanExcel]);
    
    // fputcsv($output, ['Judul Pengaduan', $pengaduan->judul]);
    fputcsv($output, ['Status', $this->getStatusText($pengaduan->status)]);
    fputcsv($output, ['Jenis Penanganan', $this->getPenangananText($pengaduan->jenis_penanganan)]);
    // fputcsv($output, ['Nomor Form', $pengaduan->nomor_form ?: '-']);
    fputcsv($output, ['']);
    
    // 3. INFORMASI PELAPOR
    fputcsv($output, ['INFORMASI PELAPOR']);
    
    // FIX: Ambil nama dari field yang benar
    $namaPelapor = $this->getNamaPelapor($pengaduan);
    fputcsv($output, ['Nama Pelapor', $namaPelapor]);
    
    // FIX: Ambil email dan no_hp dari field yang benar
    // $email = $pengaduan->email_pelapor ?? $pengaduan->email ?? ($pengaduan->masyarakat->email ?? '-');
    $noTel = $pengaduan->no_hp_pelapor ?? $pengaduan->no_tel ?? ($pengaduan->masyarakat->no_tel ?? '-');
    
    // fputcsv($output, ['Email', $email]);
    fputcsv($output, ['No. HP', $noTel]);
    fputcsv($output, ['NIK', $pengaduan->nik ?: '-']);
    
    // FIX: Format tanggal lahir dengan benar
    $tempatTglLahir = $this->formatTanggalLahir($pengaduan->tempat_tgl_lahir);
    fputcsv($output, ['Tempat/Tanggal Lahir', $tempatTglLahir]);
    
    // FIX: Jenis kelamin dengan pengecekan null
    $jenisKelamin = $this->getJenisKelaminText($pengaduan->jenis_kelamin);
    fputcsv($output, ['Jenis Kelamin', $jenisKelamin]);
    
    fputcsv($output, ['Alamat', $pengaduan->alamat ?: '-']);
    
    // Format array data
    fputcsv($output, ['Pendidikan', $this->formatArrayData($pengaduan->pendidikan)]);
    fputcsv($output, ['Agama', $this->formatArrayData($pengaduan->agama)]);
    fputcsv($output, ['Pekerjaan', $this->formatArrayData($pengaduan->pekerjaan)]);
    fputcsv($output, ['Status Perkawinan', $this->formatArrayData($pengaduan->status_perkawinan)]);
    fputcsv($output, ['']);
    
    // 4. INFORMASI PELAKU - PERBAIKAN: Gunakan field yang benar
    fputcsv($output, ['INFORMASI PELAKU']);
    
    // DEBUG: Log data pelaku untuk debugging
    // error_log("DEBUG - Data Pelaku untuk ID {$pengaduan->id}:");
    // error_log("nama_pelaku: " . ($pengaduan->nama_pelaku ?? 'NULL'));
    // error_log("umur_pelaku: " . ($pengaduan->umur_pelaku ?? 'NULL'));
    // error_log("jenis_kelamin_pelaku: " . ($pengaduan->jenis_kelamin_pelaku ?? 'NULL'));
    
    // FIX: Gunakan nama_pelaku atau nama_pelaku_pengaduan atau field lainnya
    $namaPelaku = $pengaduan->nama_pelaku ?? 
                  $pengaduan->nama_pelaku_pengaduan ?? 
                  $pengaduan->pelaku_nama ??
                  '-';
    fputcsv($output, ['Nama Pelaku', $namaPelaku]);
    
    // FIX: Format jenis kelamin pelaku
    $jkPelaku = $this->getJenisKelaminPelakuText(
        $pengaduan->jenis_kelamin_pelaku ?? 
        $pengaduan->pelaku_jenis_kelamin ??
        null
    );
    fputcsv($output, ['Jenis Kelamin Pelaku', $jkPelaku]);

    $pelakuNoTel = $pengaduan->no_hp_pelapor ?? $pengaduan->pelaku_no_tel ?? ($pengaduan->masyarakat->pelaku_no_tel ?? '-');
    fputcsv($output, ['No. HP', $pelakuNoTel]);

    $pelakuTempatTglLahir = $this->formatTanggalLahir($pengaduan->pelaku_tempat_tgl_lahir);
    fputcsv($output, ['Tempat/Tanggal Lahir', $pelakuTempatTglLahir]);

    fputcsv($output, ['Alamat', $pengaduan->pelaku_alamat ?: '-']);
    
    // FIX: Cari field hubungan pelaku yang benar
    $hubunganPelaku = $pengaduan->hubungan_pelaku ?? 
                      $pengaduan->pelaku_hubungan ??
                      $pengaduan->hubungan_dengan_korban ??
                      '-';
    fputcsv($output, ['Hubungan dengan Korban', $hubunganPelaku]);

    fputcsv($output, ['Pendidikan', $this->formatArrayData($pengaduan->pelaku_pendidikan)]);
    fputcsv($output, ['Agama', $this->formatArrayData($pengaduan->pelaku_agama)]);
    fputcsv($output, ['Pekerjaan', $this->formatArrayData($pengaduan->pelaku_pekerjaan)]);
    fputcsv($output, ['Status Perkawinan', $this->formatArrayData($pengaduan->pelaku_status_perkawinan)]);
    fputcsv($output, ['']);

    fputcsv($output, ['']);
    fputcsv($output, ['DAMPAK YANG DIALAMI']);
    
    // Parse data dampak
    $dampakData = $this->parseDampakData($pengaduan->dampak);
    
    // Daftar semua kemungkinan jenis dampak
    $jenisDampak = [
        'kekerasan_fisik' => 'Kekerasan Fisik',
        'kekerasan_psikis' => 'Kekerasan Psikis',
        'perilaku_tidak_sehat' => 'Perilaku Tidak Sehat',
        'kesehatan_reproduksi' => 'Kesehatan Reproduksi',
        'kondisi_kronis' => 'Kondisi Kronis',
        'ekonomi' => 'Ekonomi',
        'anak_keluarga' => 'Anak & Keluarga',
        'lain_lain' => 'Lain-lain'
    ];
    
    // Tampilkan setiap jenis dampak jika ada nilainya
    foreach ($jenisDampak as $key => $label) {
        $value = $dampakData[$key] ?? null;
        
        if ($value && trim($value) !== '') {
            // Format value untuk tampilan yang lebih baik
            $formattedValue = $this->formatDampakValue($value);
            fputcsv($output, [$label, $formattedValue]);
        }
    }
    
    // Jika tidak ada dampak yang diisi
    if (empty(array_filter($dampakData))) {
        fputcsv($output, ['Tidak ada data dampak', '-']);
    }

    
    // 5. DETAIL KEJADIAN
    fputcsv($output, ['DETAIL KEJADIAN']);
    fputcsv($output, ['Kronologi', $pengaduan->kronologi ?: '-']);
    fputcsv($output, ['Jenis Kekerasan (Perempuan)', $this->formatArrayData($pengaduan->jenis_kekerasan_perempuan)]);
    fputcsv($output, ['Jenis Kekerasan (Anak)', $this->formatArrayData($pengaduan->jenis_kekerasan_anak)]);
    fputcsv($output, ['Lokasi Kekerasan', $this->formatArrayData($pengaduan->lokasi_kekerasan)]);

    
    // FIX: Format tanggal kejadian
    $tglKejadian = $this->formatDate($pengaduan->tgl_kejadian);
    fputcsv($output, ['Tanggal Kejadian', $tglKejadian]);
    
    fputcsv($output, ['Waktu Kejadian', $pengaduan->waktu_kejadian ?: '-']);
    
    
    // 6. INFORMASI TAMBAHAN
    fputcsv($output, ['INFORMASI TAMBAHAN']);
    // fputcsv($output, ['Relawan/Petugas', $pengaduan->relawan_petugas ?: '-']);
    fputcsv($output, ['']);
    
    // 7. RIWAYAT PENANGANAN
    fputcsv($output, ['RIWAYAT PENANGANAN']);
    fputcsv($output, ['No.', 'Tanggal', 'Status', 'Deskripsi']);
    
    $counter = 1;
    foreach ($pengaduan->trackings as $tracking) {
    
    // SIMPLE RULE: 
    // - Tracking pertama (kasus_baru): pakai waktu pengaduan
    // - Tracking lain: pakai waktu tracking
    
    $tanggalTracking = '-';
    
    if ($counter === 1 && $tracking->status === 'kasus_baru') {
        // PAKAI WAKTU PENGADUAN untuk tracking pertama
        if ($pengaduan->created_at) {
            $tanggalTracking = $pengaduan->created_at->format('d/m/Y H:i');
        }
    } else {
        // PAKAI WAKTU TRACKING untuk yang lain
        if ($tracking->created_at) {
            $tanggalTracking = $tracking->created_at->format('d/m/Y H:i');
        } elseif ($tracking->tanggal) {
            $tanggalTracking = $tracking->tanggal->format('d/m/Y H:i');
        }
    }
    
    // Fallback jika masih kosong
    if ($tanggalTracking === '-' && $tracking->created_at) {
        $tanggalTracking = $tracking->created_at->format('d/m/Y H:i');
    }
    
    fputcsv($output, [
        $counter,
        $tanggalTracking,
        $this->getStatusText($tracking->status),
        $tracking->deskripsi ?: '-'
    ]);
    $counter++;
}
    fputcsv($output, ['']);
    
    // 8. INFORMASI ADMIN
    fputcsv($output, ['INFORMASI ADMIN']);
    fputcsv($output, ['Catatan Admin', $pengaduan->catatan_admin ?: '-']);
    
    // FIX: Tanggal selesai - cari dari tracking status selesai
    $selesaiTracking = $pengaduan->trackings->where('status', 'selesai')->last();
    $tanggalSelesaiExcel = '-';
    
    if ($selesaiTracking) {
        $tanggalSelesai = $selesaiTracking->tanggal ?? $selesaiTracking->updated_at;
        $tanggalSelesaiExcel = $this->formatDateTimeForExcel($tanggalSelesai);
    }
    
    fputcsv($output, ['Tanggal Selesai', $tanggalSelesaiExcel]);
    
    fclose($output);
    return ob_get_clean();
}

// Tambahkan method helper baru untuk format array
private function formatArrayData($data)
{
    if (!$data) return '-';
    
    try {
        // Jika data adalah string JSON, decode dulu
        if (is_string($data)) {
            $decoded = json_decode($data, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $data = $decoded;
            }
        }
        
        // Jika data adalah array, gabungkan dengan koma
        if (is_array($data)) {
            // Filter null/empty values
            $filteredData = array_filter($data, function($item) {
                return !empty($item) && trim($item) !== '';
            });
            
            if (empty($filteredData)) {
                return '-';
            }
            
            return implode(', ', $filteredData);
        }
        
        return $data ?: '-';
    } catch (Exception $e) {
        return '-';
    }
}

private function formatTanggalLahir($tanggalLahir)
{
    if (!$tanggalLahir) return '-';
    
    try {
        // Coba parse sebagai Carbon/DateTime
        if ($tanggalLahir instanceof \Carbon\Carbon || $tanggalLahir instanceof \DateTime) {
            return $tanggalLahir->format('d/m/Y');
        }
        
        // Coba parse string
        $parsedDate = \Carbon\Carbon::parse($tanggalLahir);
        return $parsedDate->format('d/m/Y');
    } catch (\Exception $e) {
        // Jika gagal parse, return as-is
        return $tanggalLahir;
    }
}

private function formatDateTime($dateTime)
{
    if (!$dateTime) return '-';
    
    try {
        // JANGAN set timezone di sini, karena bisa mengubah semua tanggal
        // Biarkan tanggal tetap seperti di database, hanya format saja
        
        if ($dateTime instanceof \Carbon\Carbon) {
            // Return dengan format tanpa mengubah timezone
            return $dateTime->format('d/m/Y H:i');
        }
        
        if ($dateTime instanceof \DateTime) {
            return $dateTime->format('d/m/Y H:i');
        }
        
        // Parse string
        $parsedDate = \Carbon\Carbon::parse($dateTime);
        return $parsedDate->format('d/m/Y H:i');
        
    } catch (\Exception $e) {
        // Jika gagal, return as-is
        return $dateTime;
    }
}

private function formatDate($date)
{
    if (!$date) return '-';
    
    try {
        if ($date instanceof \Carbon\Carbon || $date instanceof \DateTime) {
            return $date->format('d/m/Y');
        }
        
        $parsedDate = \Carbon\Carbon::parse($date);
        return $parsedDate->format('d/m/Y');
    } catch (\Exception $e) {
        return $date;
    }
}

private function formatDateTimeForExcel($dateTime, $includeTime = true)
{
    if (!$dateTime) return '-';
    
    try {
        // 1. Parse ke Carbon dengan timezone UTC (dari database)
        $carbon = \Carbon\Carbon::parse($dateTime, 'UTC');
        
        // 2. Convert ke timezone Asia/Jakarta (+7)
        $carbon->setTimezone('Asia/Jakarta');
        
        // 3. Format sebagai STRING untuk Excel
        if ($includeTime) {
            // Format: "15/01/2024 14:30" (Excel akan baca sebagai text, bukan date)
            return $carbon->format('d/m/Y H:i');
        } else {
            // Format: "15/01/2024"
            return $carbon->format('d/m/Y');
        }
        
    } catch (\Exception $e) {
        // Fallback: format manual
        try {
            if (is_string($dateTime)) {
                $timestamp = strtotime($dateTime);
                if ($includeTime) {
                    return date('d/m/Y H:i', $timestamp);
                } else {
                    return date('d/m/Y', $timestamp);
                }
            }
        } catch (\Exception $e2) {
            return $dateTime;
        }
        
        return $dateTime;
    }
}

private function parseDampakData($dampak)
{
    if (!$dampak) {
        return [];
    }
    
    try {
        // Jika data adalah JSON string
        if (is_string($dampak)) {
            $decoded = json_decode($dampak, true);
            
            // Jika berhasil decode JSON
            if (json_last_error() === JSON_ERROR_NONE) {
                return $this->normalizeDampakData($decoded);
            }
            
            // Jika bukan JSON, coba sebagai serialized PHP
            if (strpos($dampak, 'a:') === 0) {
                $unserialized = @unserialize($dampak);
                if ($unserialized !== false) {
                    return $this->normalizeDampakData($unserialized);
                }
            }
            
            // Jika hanya string biasa
            return ['lain_lain' => $dampak];
        }
        
        // Jika sudah array
        if (is_array($dampak)) {
            return $this->normalizeDampakData($dampak);
        }
        
        return [];
    } catch (\Exception $e) {
        return [];
    }
}

private function normalizeDampakData($data)
{
    if (!is_array($data)) {
        return [];
    }
    
    $normalized = [];
    
    // Mapping key yang mungkin digunakan
    $keyMapping = [
        'kekerasan_fisik' => ['kekerasan_fisik', 'fisik', 'physical'],
        'kekerasan_psikis' => ['kekerasan_psikis', 'psikis', 'psikologis', 'psychological'],
        'perilaku_tidak_sehat' => ['perilaku_tidak_sehat', 'perilaku', 'behavior'],
        'kesehatan_reproduksi' => ['kesehatan_reproduksi', 'reproduksi', 'reproductive'],
        'kondisi_kronis' => ['kondisi_kronis', 'kronis', 'chronic'],
        'ekonomi' => ['ekonomi', 'economic'],
        'anak_keluarga' => ['anak_keluarga', 'anak', 'keluarga', 'child_family'],
        'lain_lain' => ['lain_lain', 'lainnya', 'other']
    ];
    
    foreach ($keyMapping as $standardKey => $possibleKeys) {
        foreach ($possibleKeys as $possibleKey) {
            if (isset($data[$possibleKey]) && !empty($data[$possibleKey])) {
                $normalized[$standardKey] = $data[$possibleKey];
                break;
            }
        }
    }
    
    return $normalized;
}

private function formatDampakValue($value)
{
    if (is_array($value)) {
        // Jika value adalah array, gabungkan dengan koma
        return implode(', ', array_filter($value));
    }
    
    if (is_bool($value)) {
        // Jika boolean, konversi ke ya/tidak
        return $value ? 'Ya' : 'Tidak';
    }
    
    if (in_array(strtolower($value), ['ya', 'tidak', 'true', 'false', '1', '0'])) {
        // Normalize boolean-like values
        $lowerValue = strtolower($value);
        if (in_array($lowerValue, ['ya', 'true', '1'])) {
            return 'Ya';
        } elseif (in_array($lowerValue, ['tidak', 'false', '0'])) {
            return 'Tidak';
        }
    }
    
    // Return as-is untuk string
    return (string) $value;
}


private function getDampakFormatted($dampak)
{
    $dampakData = $this->parseDampakData($dampak);
    
    if (empty($dampakData)) {
        return '-';
    }
    
    $formattedItems = [];
    $labels = [
        'kekerasan_fisik' => 'Kekerasan Fisik',
        'kekerasan_psikis' => 'Kekerasan Psikis',
        'perilaku_tidak_sehat' => 'Perilaku Tidak Sehat',
        'kesehatan_reproduksi' => 'Kesehatan Reproduksi',
        'kondisi_kronis' => 'Kondisi Kronis',
        'ekonomi' => 'Ekonomi',
        'anak_keluarga' => 'Anak & Keluarga',
        'lain_lain' => 'Lain-lain'
    ];
    
    foreach ($labels as $key => $label) {
        if (isset($dampakData[$key]) && !empty(trim($dampakData[$key]))) {
            $value = $this->formatDampakValue($dampakData[$key]);
            $formattedItems[] = "{$label}: {$value}";
        }
    }
    
    if (empty($formattedItems)) {
        return '-';
    }
    
    return implode('; ', $formattedItems);
}

/**
 * Format date untuk Excel (tanpa waktu)
 */
private function formatDateForExcel($date)
{
    return $this->formatDateTimeForExcel($date, false);
}

/**
 * Format waktu saja (HH:MM) untuk Excel
 */
private function formatTimeForExcel($timeString)
{
    if (!$timeString) return '-';
    
    try {
        // Jika format "14:30" atau "2:30 PM"
        if (preg_match('/(\d{1,2}):(\d{2})/', $timeString, $matches)) {
            $jam = str_pad($matches[1], 2, '0', STR_PAD_LEFT);
            $menit = $matches[2];
            return "{$jam}:{$menit}";
        }
        
        // Coba parse dengan Carbon
        $carbon = \Carbon\Carbon::parse($timeString);
        return $carbon->format('H:i');
        
    } catch (\Exception $e) {
        return $timeString;
    }
}

private function getNamaPelapor($pengaduan)
{
    // Prioritas 1: Field nama_pelapor di tabel pengaduan
    if (!empty($pengaduan->nama_pelapor)) {
        return $pengaduan->nama_pelapor;
    }
    
    // Prioritas 2: Field nama di tabel pengaduan
    if (!empty($pengaduan->nama)) {
        return $pengaduan->nama;
    }
    
    // Prioritas 3: Nama dari akun masyarakat
    if ($pengaduan->masyarakat && !empty($pengaduan->masyarakat->nama)) {
        return $pengaduan->masyarakat->nama;
    }
    
    return '-';
}

private function getJenisKelaminText($jenisKelamin)
{
    if (!$jenisKelamin) return '-';
    
    return $jenisKelamin == 'L' ? 'Laki-laki' : 
           ($jenisKelamin == 'P' ? 'Perempuan' : $jenisKelamin);
}

/**
 * Format text untuk jenis kelamin pelaku
 */
private function getJenisKelaminPelakuText($jenisKelamin)
{
    if (!$jenisKelamin) return '-';
    
    return $jenisKelamin == 'L' ? 'Laki-laki' : 
           ($jenisKelamin == 'P' ? 'Perempuan' : $jenisKelamin);
}

/**
 * Dapatkan tanggal selesai dari tracking
 */
private function getTanggalSelesai($pengaduan)
{
    if (!$pengaduan->trackings || $pengaduan->trackings->isEmpty()) {
        return '-';
    }
    
    // Cari tracking dengan status selesai
    $selesaiTracking = $pengaduan->trackings
        ->where('status', 'selesai')
        ->sortByDesc('created_at')
        ->first();
    
    if ($selesaiTracking) {
        return $this->formatDateTime($selesaiTracking->tanggal ?? $selesaiTracking->created_at);
    }
    
    // Jika tidak ada status selesai, gunakan updated_at pengaduan
    if ($pengaduan->status === 'selesai' && $pengaduan->updated_at) {
        return $this->formatDateTime($pengaduan->updated_at);
    }
    
    return '-';
}

    private function getStatusText($status)
    {
        $statuses = [
            'kasus_baru' => 'Kasus Baru',
            'verifikasi' => 'Verifikasi',
            'sedang_tindak_lanjut' => 'Sedang Tindak Lanjut',
            'selesai' => 'Selesai'
        ];
        
        return $statuses[$status] ?? $status;
    }

    private function getPenangananText($penanganan)
    {
        $penanganans = [
            'bimbingan_psikolog' => 'Bimbingan Psikolog',
            'bimbingan_hukum' => 'Bimbingan Hukum',
            'medis' => 'Medis',
            'lainnya' => 'Lainnya'
        ];
        
        return $penanganan ? ($penanganans[$penanganan] ?? $penanganan) : '-';
    }
    
    // Tambahan: Export untuk semua pengaduan selesai (opsional)
    public function exportAllSelesai()
    {
        $pengaduan = Pengaduan::with(['masyarakat', 'trackings'])
                    ->where('status', 'selesai')
                    ->orderBy('created_at', 'desc')
                    ->get();
        
        if ($pengaduan->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak ada pengaduan dengan status selesai'
            ], 404);
        }
        
        $csvContent = $this->generateAllCsvContent($pengaduan);
        $fileName = "Semua_Pengaduan_Selesai_" . date('Ymd_His') . ".csv";
        
        return Response::make($csvContent, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="' . $fileName . '"',
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0'
        ]);
    }

    /**
 * Debug endpoint untuk melihat struktur data pengaduan
 */
public function debugPengaduan($id)
{
    $pengaduan = Pengaduan::with(['masyarakat', 'trackings'])
                ->find($id);

    if (!$pengaduan) {
        return response()->json([
            'success' => false,
            'message' => 'Pengaduan tidak ditemukan'
        ], 404);
    }

    // Ambil semua kolom yang ada di pengaduan
    $columns = DB::getSchemaBuilder()->getColumnListing('pengaduan');
    
    // Ambil nilai untuk setiap kolom
    $data = [];
    foreach ($columns as $column) {
        $data[$column] = $pengaduan->$column;
    }
    
    return response()->json([
        'success' => true,
        'data' => [
            'columns' => $columns,
            'pengaduan' => $data,
            'masyarakat' => $pengaduan->masyarakat,
            'trackings' => $pengaduan->trackings
        ]
    ]);
}
    
    private function generateAllCsvContent($pengaduanList)
{
    $output = fopen('php://output', 'w');
    ob_start();
    
    // Set delimiter
    fputcsv($output, ['sep=;']);
    
    // Header
    fputcsv($output, ['DPPKBPPPA KOTA PRABUMULIH - LAPORAN SEMUA PENGADUAN SELESAI']);
    fputcsv($output, ['Tanggal Export: ' . date('d/m/Y H:i')]);
    fputcsv($output, ['']);
    
    // Column headers - TAMBAHKAN FIELD PELAKU
    fputcsv($output, [
        'No. Laporan',
        'Tanggal Pengaduan',
        'Judul',
        'Nama Pelapor',
        'Email',
        'No. HP',
        'NIK',
        'Alamat',
        // PELAKU
        'Nama Pelaku',
        'Umur Pelaku',
        'Jenis Kelamin Pelaku',
        'Hubungan dengan Korban',
        // DETAIL KEJADIAN
        'Jenis Kekerasan',
        'Lokasi Kejadian',
        'Kabupaten/Kota',
        'Tanggal Kejadian',
        // STATUS
        'Status',
        'Jenis Penanganan',
        'Tanggal Selesai',
        'Catatan Admin'
    ]);
    
    // Data rows
    foreach ($pengaduanList as $pengaduan) {
        $selesaiTracking = $pengaduan->trackings->where('status', 'selesai')->last();
        $tanggalSelesai = $selesaiTracking ? $selesaiTracking->tanggal->format('d/m/Y H:i') : '-';
        
        // Gabungkan jenis kekerasan perempuan dan anak
        $jenisKekerasan = '';
        if ($pengaduan->jenis_kekerasan_perempuan) {
            $jenisKekerasan .= $this->formatArrayData($pengaduan->jenis_kekerasan_perempuan);
        }
        if ($pengaduan->jenis_kekerasan_anak) {
            if ($jenisKekerasan) $jenisKekerasan .= '; ';
            $jenisKekerasan .= $this->formatArrayData($pengaduan->jenis_kekerasan_anak);
        }
        if (!$jenisKekerasan) $jenisKekerasan = '-';
        
        // Format jenis kelamin pelaku
        $jkPelaku = '-';
        if ($pengaduan->jenis_kelamin_pelaku) {
            $jkPelaku = $pengaduan->jenis_kelamin_pelaku == 'L' ? 'Laki-laki' : 'Perempuan';
        }
        
        // Format tanggal kejadian
        $tglKejadian = '-';
        if ($pengaduan->tgl_kejadian) {
            $tglKejadian = date('d/m/Y', strtotime($pengaduan->tgl_kejadian));
        }
        
        fputcsv($output, [
            $pengaduan->id,
            $pengaduan->created_at->format('d/m/Y H:i'),
            $pengaduan->judul,
            $pengaduan->nama ?: $pengaduan->masyarakat->nama,
            $pengaduan->email ?: $pengaduan->masyarakat->email,
            $pengaduan->no_hp ?: $pengaduan->masyarakat->no_hp,
            $pengaduan->nik,
            $pengaduan->alamat,
            // DATA PELAKU
            $pengaduan->nama_pelaku ?: '-',
            $pengaduan->umur_pelaku ?: '-',
            $jkPelaku,
            $pengaduan->hubungan_pelaku ?: '-',
            // DETAIL KEJADIAN
            $jenisKekerasan,
            $this->formatArrayData($pengaduan->lokasi_kekerasan),
            $pengaduan->kab_kota ?: '-',
            $tglKejadian,
            // STATUS
            $this->getStatusText($pengaduan->status),
            $this->getPenangananText($pengaduan->jenis_penanganan),
            $tanggalSelesai,
            $pengaduan->catatan_admin ?: '-'
        ]);
    }
    
    // Summary
    fputcsv($output, ['']);
    fputcsv($output, ['SUMMARY']);
    fputcsv($output, ['Total Pengaduan Selesai', $pengaduanList->count()]);
    
    fclose($output);
    return ob_get_clean();
}   
}