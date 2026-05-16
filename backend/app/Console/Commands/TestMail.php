<?php

namespace App\Console\Commands;

use App\Mail\ResetLinkMail;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;

class TestMail extends Command
{
    protected $signature = 'mail:test {email}';
    protected $description = 'Test kirim reset link email';

    public function handle()
    {
        $email = $this->argument('email');
        $resetUrl = 'http://localhost:5173/reset?token=TEST_TOKEN_123&email=' . urlencode($email);

        $this->info("Mencoba kirim email ke: $email");
        $this->info("MAIL_MAILER: " . config('mail.default'));
        $this->info("MAIL_HOST: " . config('mail.mailers.smtp.host'));
        $this->info("MAIL_PORT: " . config('mail.mailers.smtp.port'));
        $this->info("MAIL_USERNAME: " . config('mail.mailers.smtp.username'));
        $this->info("MAIL_ENCRYPTION: " . config('mail.mailers.smtp.encryption'));

        try {
            Mail::to($email)->send(new ResetLinkMail($resetUrl));
            $this->info("✅ EMAIL BERHASIL DIKIRIM!");
        } catch (\Exception $e) {
            $this->error("❌ GAGAL: " . $e->getMessage());
        }
    }
}
