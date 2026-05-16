<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class ProfileController extends Controller
{
    /**
     * Helper: Ekstrak path relatif dari URL penuh storage.
     */
    private function extractStoragePath(?string $picture): ?string
    {
        if (!$picture) return null;
        if (!str_starts_with($picture, 'http')) return $picture;
        $pattern = '/\/storage\/(.+)$/';
        if (preg_match($pattern, $picture, $matches)) {
            return $matches[1];
        }
        return null;
    }

    // GET /api/profile
    public function getProfile(Request $request)
    {
        $user = $request->user();

        // Format profile picture URL menjadi URL penuh
        $userData = $user->toArray();
        if ($userData['profile_picture']) {
            // Jika sudah URL penuh, biarkan. Jika path relatif, buat URL penuh.
            if (!str_starts_with($userData['profile_picture'], 'http')) {
                $userData['profile_picture'] = url('storage/' . ltrim($userData['profile_picture'], '/'));
            }
        }

        return response()->json([
            'status' => true,
            'data'   => $userData
        ]);
    }

    // POST /api/profile
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'name'            => 'nullable|string|max:255',
            'phone'           => 'nullable|string|max:20',
            'address'         => 'nullable|string',
            'profile_picture' => 'nullable|file|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        // Update field teks
        if ($request->has('name'))    $user->name    = $request->name;
        if ($request->has('phone'))   $user->phone   = $request->phone;
        if ($request->has('address')) $user->address = $request->address;

        // Handle profile picture upload
        if ($request->hasFile('profile_picture')) {
            // Hapus foto lama dari storage (ekstrak path relatif dulu)
            $oldPath = $this->extractStoragePath($user->profile_picture);
            if ($oldPath && Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }

            // Simpan foto baru (path relatif disimpan ke DB)
            $user->profile_picture = $request->file('profile_picture')->store('profiles', 'public');
        }

        $user->save();

        // Format picture URL untuk response (selalu kembalikan URL penuh)
        $userData = $user->toArray();
        if ($userData['profile_picture']) {
            if (!str_starts_with($userData['profile_picture'], 'http')) {
                $userData['profile_picture'] = url('storage/' . ltrim($userData['profile_picture'], '/'));
            }
        }

        return response()->json([
            'status'  => true,
            'message' => 'Profil berhasil diperbarui',
            'data'    => $userData
        ]);
    }
}
