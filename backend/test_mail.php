<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);

$app->boot();

try {
    Illuminate\Support\Facades\Mail::to('fauzisetiawan124@gmail.com')
        ->send(new App\Mail\ResetLinkMail('http://localhost:5173/reset?token=test123&email=test@test.com'));
    echo "EMAIL BERHASIL DIKIRIM\n";
} catch (Exception $e) {
    echo "ERROR: " . $e->getMessage() . "\n";
}
