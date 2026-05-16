<?php

namespace Database\Seeders;

use App\Models\Adoption;
use App\Models\Pet;
use App\Models\LoginModel;
use Illuminate\Database\Seeder;

class AdoptionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user1 = LoginModel::where('email', 'budi@example.com')->first();
        $pet1 = Pet::where('name', 'Mochi')->first();

        if ($user1 && $pet1 && !Adoption::where('user_id', $user1->id)->where('pet_id', $pet1->id)->exists()) {
            Adoption::create([
                'user_id' => $user1->id,
                'pet_id' => $pet1->id,
                'status' => 'pending',
                'adopter_name' => $user1->name,
                'phone_number' => $user1->phone,
                'address' => $user1->address,
                'reason' => 'Saya sangat menyukai kucing persia.',
                'payment_proof' => null,
            ]);
        }

        $user2 = LoginModel::where('email', 'siti@example.com')->first();
        $pet2 = Pet::where('name', 'Bruno')->first();

        if ($user2 && $pet2 && !Adoption::where('user_id', $user2->id)->where('pet_id', $pet2->id)->exists()) {
            Adoption::create([
                'user_id' => $user2->id,
                'pet_id' => $pet2->id,
                'status' => 'approved',
                'adopter_name' => $user2->name,
                'phone_number' => $user2->phone,
                'address' => $user2->address,
                'reason' => 'Saya butuh anjing penjaga rumah.',
                'payment_proof' => null,
            ]);
            
            // Update pet status to adopted
            $pet2->update(['status' => 'adopted']);
        }
    }
}
