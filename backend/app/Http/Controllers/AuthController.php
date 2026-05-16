<?php

namespace App\Http\Controllers;

use App\Mail\OtpMail;
use App\Mail\ResetLinkMail;
use App\Models\LoginModel;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|unique:login,email',
            'password' => 'required|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 400);
        }

        // 1. Generate OTP
        $otp = rand(100000, 999999);

        // 2. Simpan ke tabel login beserta OTP-nya
        $login = LoginModel::create([
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'user',
            'otp' => $otp,
            'otp_expires_at' => now()->addMinutes(10)
        ]);

        // 3. Kirim email
        try {
            Mail::to($login->email)->send(new OtpMail($otp));
        } catch (\Exception $e) {
            $login->delete(); // Rollback jika email gagal dikirim
            return response()->json([
                'status' => false,
                'message' => 'Email gagal dikirim. Silakan cek konfigurasi SMTP (.env): ' . $e->getMessage()
            ], 500);
        }

        return response()->json([
            'status' => true,
            'message' => 'Register Berhasil! Silakan cek email Anda untuk kode OTP.',
            'data' => $login
        ], 201);
    }
    public function login(Request $request)
    {
        $login = LoginModel::where('email', $request->email)->first();

        if (!$login || !Hash::check($request->password, $login->password)) {
            return response()->json([
                'status' => false,
                'message' => 'Email Atau Password Salah',
            ], 401);
        }

        $token = $login->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => true,
            'message' => 'Login Berhasil',
            'token' => $token,
            'data' => $login
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'status' => true,
            'message' => 'Logout Berhasil',
        ]);
    }


    public function forgotPassword(Request $request)
    {
        // 1. Validasi input email
        $request->validate([
            'email' => 'required|email'
        ]);

        // 2. Cari email di database (tabel login)
        $login = LoginModel::where('email', $request->email)->first();

        // 3. Jika email tidak ada — tetap kembalikan pesan sukses (keamanan: jangan bocorkan apakah email terdaftar)
        if (!$login) {
            return response()->json([
                'status' => true,
                'message' => 'Jika email terdaftar, link reset password akan segera dikirim.'
            ], 200);
        }

        // 4. Generate token acak 64 karakter (sangat aman, tidak bisa ditebak)
        $token = Str::random(64);

        // 5. Simpan token ke database dengan expiry 10 menit
        $login->update([
            'reset_token'            => $token,
            'reset_token_expires_at' => now()->addMinutes(10),
        ]);

        // 6. Buat URL reset yang akan diklik user dari email
        //    Format: http://localhost:5173/reset?token=xxx&email=xxx
        $resetUrl = env('FRONTEND_URL', 'http://localhost:5173')
            . '/reset?token=' . urlencode($token)
            . '&email=' . urlencode($login->email);

        // 7. Kirim email berisi link reset
        Log::info('Reset link generated for: ' . $login->email);
        try {
            Mail::to($login->email)->send(new ResetLinkMail($resetUrl));
            Log::info('Reset link email sent to: ' . $login->email);
        } catch (\Exception $e) {
            // Rollback token jika email gagal dikirim
            $login->update(['reset_token' => null, 'reset_token_expires_at' => null]);
            return response()->json([
                'status'  => false,
                'message' => 'Gagal mengirim email. Cek konfigurasi SMTP: ' . $e->getMessage()
            ], 500);
        }

        return response()->json([
            'status'  => true,
            'message' => 'Link reset password telah dikirim ke email Anda. Berlaku 10 menit.',
        ], 200);
    }

    // Fungsi 2: Reset Password via Token dari Link Email
    public function resetPassword(Request $request)
    {
        // 1. Validasi input — token + email dari query string, new_password dari body
        $request->validate([
            'token'        => 'required|string',
            'email'        => 'required|email',
            'new_password' => 'required|min:6',
        ]);

        // 2. Cari user berdasarkan email DAN token sekaligus
        $login = LoginModel::where('email', $request->email)
                           ->where('reset_token', $request->token)
                           ->first();

        if (!$login) {
            return response()->json([
                'status'  => false,
                'message' => 'Token tidak valid atau email tidak cocok.'
            ], 400);
        }

        // 3. Cek apakah token sudah kadaluarsa
        if (!$login->reset_token_expires_at || now()->isAfter($login->reset_token_expires_at)) {
            // Hapus token yang sudah expired
            $login->update(['reset_token' => null, 'reset_token_expires_at' => null]);
            return response()->json([
                'status'  => false,
                'message' => 'Link reset sudah kadaluarsa. Silakan minta link baru.'
            ], 400);
        }

        // 4. Update password dan hapus token (token hanya bisa dipakai sekali)
        $login->update([
            'password'               => Hash::make($request->new_password),
            'reset_token'            => null,
            'reset_token_expires_at' => null,
        ]);

        return response()->json([
            'status'  => true,
            'message' => 'Password berhasil diubah! Silakan login menggunakan password baru Anda.'
        ], 200);
    }
}
