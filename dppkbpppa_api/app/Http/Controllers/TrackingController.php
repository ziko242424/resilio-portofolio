<?php

namespace App\Http\Controllers;

use App\Models\Tracking;
use Illuminate\Http\Request;

class TrackingController extends Controller
{
    // GET TRACKING BY PENGADUAN ID
    public function index($pengaduanId)
    {
        $trackings = Tracking::where('pengaduan_id', $pengaduanId)
                    ->orderBy('created_at', 'asc')
                    ->get();

        return response()->json([
            'success' => true,
            'data' => $trackings
        ]);
    }
}