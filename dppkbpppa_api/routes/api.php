<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PengaduanController;
use App\Http\Controllers\TrackingController;
use App\Http\Controllers\ExportController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public Routes
Route::post('/masyarakat/register', [AuthController::class, 'registerMasyarakat']);
Route::post('/masyarakat/login', [AuthController::class, 'loginMasyarakat']);
Route::post('/admin/login', [AuthController::class, 'loginAdmin']);

// Protected Routes - Masyarakat
Route::middleware('auth:sanctum')->group(function () {
    // Pengaduan Routes
    Route::post('/pengaduan', [PengaduanController::class, 'store']);
    Route::get('/pengaduan/my', [PengaduanController::class, 'myPengaduan']);
    Route::get('/pengaduan/{id}', [PengaduanController::class, 'show']);
    
    // Tracking Routes
    Route::get('/tracking/{pengaduan_id}', [TrackingController::class, 'index']);
    
    // Logout
    Route::post('/logout', [AuthController::class, 'logout']);
});

// Protected Routes - Admin
Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::get('/pengaduan', [AdminController::class, 'getPengaduan']);
    Route::put('/pengaduan/{id}/status', [AdminController::class, 'updateStatus']);
    Route::put('/pengaduan/{id}/penanganan', [AdminController::class, 'updatePenanganan']);
    Route::get('/dashboard/stats', [AdminController::class, 'getStats']);
    Route::put('/admin/pengaduan/{id}/update-status-penanganan', [AdminController::class, 'updateStatusDanPenanganan']);
}); 

// Tambahkan routes export
Route::get('/export/pengaduan/{id}', [ExportController::class, 'exportPengaduan']);
Route::get('/export/all-selesai', [ExportController::class, 'exportAllSelesai']);
Route::get('/debug/pengaduan/{id}', [ExportController::class, 'debugPengaduan']);