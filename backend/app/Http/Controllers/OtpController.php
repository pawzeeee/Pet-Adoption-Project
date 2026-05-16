<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\LoginModel;
use App\Mail\OtpMail;
use Illuminate\Support\Facades\Mail;

class OtpController extends Controller
{
    public function verifyOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'otp' => 'required|numeric'
        ]);

        $login = LoginModel::where('email', $request->email)->first();

        if (!$login) {
            return response()->json(['message' => 'Email tidak terdaftar.'], 404);
        }

        if ($login->otp != $request->otp) {
            return response()->json(['message' => 'Kode OTP salah.'], 400);
        }

        if (now()->isAfter($login->otp_expires_at)) {
            return response()->json(['message' => 'Kode OTP sudah kedaluwarsa.'], 400);
        }

        // Jika sukses, hapus OTP dan tandai verified
        $login->update([
            'email_verified_at' => now(),
            'otp' => null,
            'otp_expires_at' => null
        ]);

        $token = $login->createToken('auth_token')->plainTextToken;

        return response()->json([
            'status' => true,
            'message' => 'Verifikasi OTP berhasil! Akun Anda sudah aktif.',
            'token' => $token,
            'data' => $login
        ], 200);
    }

    public function resendOtp(Request $request)
    {
        $request->validate([
            'email' => 'required|email'
        ]);

        $login = LoginModel::where('email', $request->email)->first();

        if (!$login) {
            return response()->json(['message' => 'Email tidak terdaftar.'], 404);
        }

        if ($login->email_verified_at) {
            return response()->json(['message' => 'Email sudah diverifikasi.'], 400);
        }

        if ($login->otp_resend_count >= 3) {
            return response()->json([
                'status' => false,
                'message' => 'Anda telah mencapai batas maksimal kirim ulang OTP (3 kali). Silakan coba mendaftar dengan email lain atau hubungi admin.'
            ], 429);
        }

        // Generate new OTP
        $otp = rand(100000, 999999);

        // Update DB
        $login->update([
            'otp' => $otp,
            'otp_expires_at' => now()->addMinutes(10),
            'otp_resend_count' => $login->otp_resend_count + 1
        ]);

        // Send email
        try {
            Mail::to($login->email)->send(new OtpMail($otp));
            return response()->json([
                'status' => true,
                'message' => 'Kode OTP baru telah dikirim ke email Anda.'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'status' => false,
                'message' => 'Email gagal dikirim. Silakan cek konfigurasi SMTP (.env): ' . $e->getMessage()
            ], 500);
        }
    }
}
