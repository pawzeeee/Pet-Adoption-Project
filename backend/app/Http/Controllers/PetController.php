<?php

namespace App\Http\Controllers;

use App\Models\Pet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class PetController extends Controller
{
    /**
     * Helper: Normalisasi URL gambar menjadi URL penuh.
     * Input: path relatif dari storage (misal: "pets/xxx.jpg")
     * Output: URL penuh (misal: "http://localhost:8000/storage/pets/xxx.jpg")
     */
    private function resolveImageUrl(?string $image): ?string
    {
        if (!$image) return null;
        // Sudah berupa URL penuh (http/https), kembalikan apa adanya
        if (str_starts_with($image, 'http')) return $image;
        // Path statis frontend (/assets/...) — frontend yang handle
        if (str_starts_with($image, '/assets')) return $image;
        // Path storage Laravel relatif (pets/xxx.jpg) — buat URL penuh
        return url('storage/' . ltrim($image, '/'));
    }

    /**
     * Helper: Ekstrak path relatif dari URL penuh storage.
     * Digunakan untuk keperluan Storage::disk('public')->exists() atau delete().
     * Input: bisa URL penuh atau path relatif
     * Output: path relatif (misal: "pets/xxx.jpg")
     */
    private function extractStoragePath(?string $image): ?string
    {
        if (!$image) return null;
        // Jika sudah path relatif (tidak ada http), langsung kembalikan
        if (!str_starts_with($image, 'http')) return $image;
        // Jika URL penuh, ekstrak path setelah /storage/
        $pattern = '/\/storage\/(.+)$/';
        if (preg_match($pattern, $image, $matches)) {
            return $matches[1];
        }
        return null;
    }

    // GET /api/pets
    public function index()
    {
        // Public API: Hanya tampilkan hewan yang belum diadopsi
        $pets = Pet::where('status', '!=', 'adopted')->orderBy('created_at', 'desc')->get()->map(function ($pet) {
            $pet->image = $this->resolveImageUrl($pet->image);
            return $pet;
        });

        return response()->json($pets);
    }

    // GET /api/admin/pets
    public function adminIndex()
    {
        // Admin API: Tampilkan semua hewan, termasuk yang sudah diadopsi
        $pets = Pet::orderBy('created_at', 'desc')->get()->map(function ($pet) {
            $pet->image = $this->resolveImageUrl($pet->image);
            return $pet;
        });

        return response()->json($pets);
    }

    // POST /api/pets
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name'        => 'required|string|max:255',
            'species'     => 'required|string|max:100',
            'breed'       => 'nullable|string|max:100',
            'gender'      => 'required|in:male,female',
            'age'         => 'nullable|integer|min:0',
            'food'        => 'nullable|string|max:255',
            'allergies'   => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'image'       => 'nullable|file|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('pets', 'public');
        }

        $pet = Pet::create([
            'name'        => $request->name,
            'species'     => $request->species,
            'breed'       => $request->breed,
            'gender'      => $request->gender,
            'age'         => $request->age,
            'food'        => $request->food,
            'allergies'   => $request->allergies,
            'description' => $request->description,
            'image'       => $imagePath, // simpan path relatif
            'status'      => 'available',
        ]);

        // Resolve URL sebelum dikembalikan ke frontend
        $pet->image = $this->resolveImageUrl($pet->image);

        return response()->json([
            'status'  => true,
            'message' => 'Hewan berhasil ditambahkan!',
            'data'    => $pet
        ], 201);
    }

    // GET /api/pets/{id}
    public function show($id)
    {
        $pet = Pet::find($id);

        if (!$pet) {
            return response()->json(['message' => 'Hewan tidak ditemukan'], 404);
        }

        $pet->image = $this->resolveImageUrl($pet->image);

        return response()->json($pet);
    }

    // PUT /api/pets/{id}  (atau POST dengan _method=PUT)
    public function update(Request $request, $id)
    {
        $pet = Pet::find($id);

        if (!$pet) {
            return response()->json([
                'status'  => false,
                'message' => 'Hewan tidak ditemukan'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'name'        => 'sometimes|required|string|max:255',
            'species'     => 'sometimes|required|string|max:100',
            'breed'       => 'nullable|string|max:100',
            'gender'      => 'sometimes|required|in:male,female',
            'age'         => 'nullable|integer|min:0',
            'food'        => 'nullable|string|max:255',
            'allergies'   => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'image'       => 'nullable|file|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        // Update field teks (kecuali image dan _method)
        $pet->fill($request->except(['image', '_method']));

        if ($request->hasFile('image')) {
            // Hapus gambar lama dari storage (gunakan path relatif, bukan URL)
            $oldPath = $this->extractStoragePath($pet->image);
            if ($oldPath && Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }

            // Simpan gambar baru
            $pet->image = $request->file('image')->store('pets', 'public');
        }

        $pet->save();

        // Resolve URL sebelum dikembalikan ke frontend
        $pet->image = $this->resolveImageUrl($pet->image);

        return response()->json([
            'status'  => true,
            'message' => 'Data hewan berhasil diupdate',
            'data'    => $pet
        ]);
    }

    // DELETE /api/pets/{id}
    public function destroy($id)
    {
        $pet = Pet::find($id);

        if (!$pet) {
            return response()->json([
                'status'  => false,
                'message' => 'Hewan tidak ditemukan'
            ], 404);
        }

        // Hapus gambar dari storage (gunakan path relatif)
        $oldPath = $this->extractStoragePath($pet->image);
        if ($oldPath && Storage::disk('public')->exists($oldPath)) {
            Storage::disk('public')->delete($oldPath);
        }

        $pet->delete();

        return response()->json([
            'status'  => true,
            'message' => 'Hewan berhasil dihapus'
        ]);
    }
}
