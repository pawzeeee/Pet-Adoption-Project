<?php

namespace Database\Seeders;

use App\Models\Pet;
use Illuminate\Database\Seeder;

class PetSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $pets = [
            [
                'name' => 'Mochi',
                'species' => 'Kucing',
                'breed' => 'Persia',
                'age' => 12,
                'gender' => 'male',
                'food' => 'Whiskas Salmon',
                'allergies' => 'Alergi Susu Sapi',
                'description' => 'Mochi sangat manja dan suka tidur di sofa.',
                'status' => 'available'
            ],
            [
                'name' => 'Bruno',
                'species' => 'Anjing',
                'breed' => 'Golden Retriever',
                'age' => 24,
                'gender' => 'male',
                'food' => 'Royal Canin Dog',
                'allergies' => 'Tidak ada',
                'description' => 'Bruno anjing yang aktif dan pintar menjaga rumah.',
                'status' => 'available'
            ],
            [
                'name' => 'Luna',
                'species' => 'Kucing',
                'breed' => 'Anggora',
                'age' => 8,
                'gender' => 'female',
                'food' => 'Me-O Kitten',
                'allergies' => 'Tidak ada',
                'description' => 'Luna sangat lincah dan suka bermain dengan bola.',
                'status' => 'available'
            ],
            [
                'name' => 'Max',
                'species' => 'Anjing',
                'breed' => 'Bulldog',
                'age' => 36,
                'gender' => 'male',
                'food' => 'Pedigree Meat',
                'allergies' => 'Ayam',
                'description' => 'Max sedikit malas tapi sangat protektif.',
                'status' => 'available'
            ],
            [
                'name' => 'Bella',
                'species' => 'Kelinci',
                'breed' => 'Rex',
                'age' => 6,
                'gender' => 'female',
                'food' => 'Wortel & Pelet Kelinci',
                'allergies' => 'Tidak ada',
                'description' => 'Bella kelinci yang tenang dan lucu.',
                'status' => 'available'
            ],
        ];

        foreach ($pets as $pet) {
            if (!Pet::where('name', $pet['name'])->exists()) {
                Pet::create($pet);
            }
        }
    }
}