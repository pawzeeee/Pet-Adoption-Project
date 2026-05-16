<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\LoginModel;

$admin = LoginModel::where('email', 'admin@admin.com')->first();
if (!$admin) {
    LoginModel::create([
        'email' => 'admin@admin.com',
        'password' => bcrypt('password'),
        'role' => 'admin',
        'name' => 'Administrator'
    ]);
    echo "Admin created successfully.\n";
} else {
    $admin->password = bcrypt('password');
    $admin->role = 'admin';
    $admin->save();
    echo "Admin already exists. Password reset to 'password'.\n";
}
