<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LoginModel;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
            [
                'name' => 'Budi Santoso',
                'email' => 'budi@example.com',
                'password' => Hash::make('password123'),
                'role' => 'user',
                'phone' => '081234567890',
                'address' => 'Jl. Kebon Jeruk No. 12, Jakarta',
            ],
            [
                'name' => 'Siti Aminah',
                'email' => 'siti@example.com',
                'password' => Hash::make('password123'),
                'role' => 'user',
                'phone' => '089876543210',
                'address' => 'Jl. Melati No. 5, Bandung',
            ],
            [
                'name' => 'Andi Wijaya',
                'email' => 'andi@example.com',
                'password' => Hash::make('password123'),
                'role' => 'user',
                'phone' => '08111222333',
                'address' => 'Jl. Mawar No. 8, Surabaya',
            ]
        ];

        foreach ($users as $user) {
            if (!LoginModel::where('email', $user['email'])->exists()) {
                LoginModel::create($user);
            }
        }
    }
}
