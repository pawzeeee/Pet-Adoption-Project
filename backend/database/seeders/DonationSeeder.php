<?php

namespace Database\Seeders;

use App\Models\Donation;
use App\Models\LoginModel;
use Illuminate\Database\Seeder;

class DonationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user1 = LoginModel::where('email', 'budi@example.com')->first();
        $user2 = LoginModel::where('email', 'andi@example.com')->first();

        if ($user1 && !Donation::where('user_id', $user1->id)->exists()) {
            Donation::create([
                'user_id' => $user1->id,
                'donator_name' => $user1->name,
                'amount' => 500000,
                'message' => 'Semoga berkah untuk hewan-hewan di shelter.',
                'payment_proof' => 'dummy_proof.jpg',
                'status' => 'verified',
            ]);
        }

        if ($user2 && !Donation::where('user_id', $user2->id)->exists()) {
            Donation::create([
                'user_id' => $user2->id,
                'donator_name' => $user2->name,
                'amount' => 150000,
                'message' => 'Sedikit bantuan untuk makan kucing.',
                'payment_proof' => 'dummy_proof.jpg',
                'status' => 'pending',
            ]);
        }
        
    }
}
