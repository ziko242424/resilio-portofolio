<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        // Check if user is authenticated and is from users table (admin/staff)
        if (!$request->user() || $request->user()->getTable() !== 'users') {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak. Hanya untuk admin/staff.'
            ], 403);
        }

        return $next($request);
    }
}