<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PetController;
use App\Http\Controllers\AdoptionController;
use App\Http\Controllers\DonationController;
use App\Http\Middleware\CekRoleAdmin;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\OtpController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// --- AUTH (Public) ---
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// -- OTP --
Route::post('/verify-otp', [OtpController::class, 'verifyOtp']);
Route::post('/resend-otp', [OtpController::class, 'resendOtp']);

// Rute Lupa Password
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password',  [AuthController::class, 'resetPassword']);

// --- PETS (Public) ---
Route::get('/pets',      [PetController::class, 'index']);
Route::get('/pets/{id}', [PetController::class, 'show']);

// --- ADOPTION SUCCESS LIST (Public) ---
Route::get('/adoptions/completed', [AdoptionController::class, 'getAdoptedList']);


// --- PROTECTED ROUTES (Harus Login / Pakai Token) ---
Route::middleware('auth:sanctum')->group(function () {

    // Auth Management
    Route::post('/logout', [AuthController::class, 'logout']);

    // ==========================================
    // 🛡️ ZONA KHUSUS ADMIN
    // ==========================================
    Route::middleware([CekRoleAdmin::class])->group(function () {
        // Admin Stats & Users
        Route::get('/admin/stats', [\App\Http\Controllers\AdminController::class, 'getStats']);
        Route::get('/admin/users', [\App\Http\Controllers\AdminController::class, 'getUsers']);

        // Pet Management: Hanya Admin yang bisa nambah/edit/hapus hewan
        Route::get('/admin/pets',    [PetController::class, 'adminIndex']);
        Route::post('/pets',         [PetController::class, 'store']);
        // Dukung PUT langsung DAN POST dengan _method=PUT (untuk FormData/multipart upload)
        Route::put('/pets/{id}',     [PetController::class, 'update']);
        Route::post('/pets/{id}',    [PetController::class, 'update']); // Method spoofing fallback
        Route::delete('/pets/{id}',  [PetController::class, 'destroy']);

        // Adoption Management: Admin menerima atau menolak pengajuan adopsi
        Route::put('/adoptions/{id}/status', [AdoptionController::class, 'updateStatus']);
    });

    // ==========================================
    // 👤 ZONA USER BIASA & ADMIN (Semua yang login)
    // ==========================================

    // User Profile
    Route::get('/profile',  [\App\Http\Controllers\ProfileController::class, 'getProfile']);
    Route::post('/profile', [\App\Http\Controllers\ProfileController::class, 'updateProfile']);

    // Adoption Process
    Route::post('/adoptions',            [AdoptionController::class, 'store']);   // Mengajukan adopsi
    Route::get('/adoptions',             [AdoptionController::class, 'index']);   // Melihat riwayat adopsi
    Route::put('/adoptions/{id}/cancel', [AdoptionController::class, 'cancel']); // Membatalkan adopsi

    // Route untuk Donasi
    Route::post('/donations',             [DonationController::class, 'store']);  // User kirim donasi
    Route::get('/donations',              [DonationController::class, 'index']);  // Admin lihat donasi
    Route::put('/donations/{id}/verify',  [DonationController::class, 'verify']); // Admin verifikasi

});
