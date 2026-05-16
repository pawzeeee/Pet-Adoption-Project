<?php

namespace App\Http\Controllers;

use App\Models\LoginModel;
use App\Models\Pet;
use App\Models\Adoption;
use App\Models\Donation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    // Mengambil statistik untuk Dashboard Home
    public function getStats()
    {
        $totalPets = Pet::count();
        
        // Total Adopter (User unik yang pengajuan adopsinya 'approved')
        $totalAdopters = Adoption::where('status', 'approved')->distinct('user_id')->count('user_id');
        
        // Total Donasi (hanya yang sudah 'verified')
        $totalDonations = Donation::where('status', 'verified')->sum('amount');

        return response()->json([
            'status' => true,
            'data' => [
                'total_pets' => $totalPets,
                'total_adopters' => $totalAdopters,
                'total_donations' => $totalDonations
            ]
        ]);
    }

    // Mengambil daftar semua user beserta jumlah adopsinya
    public function getUsers()
    {
        $users = LoginModel::where('role', 'user')->get()->map(function ($user) {
            $user->adoption_count = Adoption::where('user_id', $user->id)
                                            ->where('status', 'approved')
                                            ->count();
            // Sembunyikan password dan otp
            unset($user->password);
            unset($user->otp);
            return $user;
        });

        return response()->json([
            'status' => true,
            'data' => $users
        ]);
    }
}
