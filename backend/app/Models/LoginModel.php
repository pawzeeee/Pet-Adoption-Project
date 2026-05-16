<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class LoginModel extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    // Nama tabel di pgAdmin kamu
   protected $table = 'login'; // Pastikan mengarah ke tabel login

    protected $fillable = [
        'email',
        'password',
        'role',
        'otp',                       // Untuk OTP register
        'otp_expires_at',            // Untuk OTP register
        'otp_resend_count',          // Menghitung jumlah kirim ulang OTP
        'email_verified_at',
        'reset_token',               // Untuk reset password via link
        'reset_token_expires_at',    // Expiry reset token (10 menit)
        'name',
        'phone',
        'address',
        'profile_picture'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];
}
