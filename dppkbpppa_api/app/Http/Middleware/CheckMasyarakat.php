<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckMasyarakat
{
    public function handle(Request $request, Closure $next): Response
    {
        // Check if user is authenticated and is from masyarakat table
        if (!$request->user() || !$request->user()->getTable() === 'masyarakat') {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak. Hanya untuk masyarakat.'
            ], 403);
        }

        return $next($request);
    }
}