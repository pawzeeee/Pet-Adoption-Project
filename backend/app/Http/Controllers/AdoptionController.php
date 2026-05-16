<?php

namespace App\Http\Controllers;

use App\Models\Adoption;
use App\Models\Pet;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class AdoptionController extends Controller
{
    /**
     * Helper: ubah path relatif storage menjadi URL penuh.
     */
    private function resolveFileUrl(?string $path): ?string
    {
        if (!$path) return null;
        if (str_starts_with($path, 'http')) return $path;
        return url('storage/' . ltrim($path, '/'));
    }

    // GET /api/adoptions (Melihat semua riwayat adopsi)
    public function index(Request $request)
    {
        $user = $request->user();
        
        if ($user->role === 'admin') {
            // Admin melihat semua adopsi
            $adoptions = Adoption::with(['user', 'pet'])->orderBy('created_at', 'desc')->get();
        } else {
            // User biasa hanya melihat adopsi miliknya
            $adoptions = Adoption::with(['user', 'pet'])->where('user_id', $user->id)->orderBy('created_at', 'desc')->get();
        }

        // Resolve URL payment_proof agar frontend dapat URL penuh
        $adoptions = $adoptions->map(function ($adoption) {
            if ($adoption->payment_proof) {
                $adoption->payment_proof = $this->resolveFileUrl($adoption->payment_proof);
            }
            // Resolve pet image juga
            if ($adoption->pet && $adoption->pet->image) {
                $adoption->pet->image = $this->resolveFileUrl($adoption->pet->image);
            }
            return $adoption;
        });

        return response()->json([
            'status' => true,
            'data'   => $adoptions
        ]);
    }

    // GET /api/adoptions/completed (Khusus yang sudah sukses diadopsi)
    public function getAdoptedList()
    {
        $completedAdoptions = Adoption::with(['user', 'pet'])
            ->whereHas('pet', function($query) {
                $query->where('status', 'adopted');
            })
            ->get();

        return response()->json([
            'status' => true,
            'message' => 'Daftar hewan yang berhasil mendapatkan rumah baru',
            'data' => $completedAdoptions
        ]);
    }

    // POST /api/adoptions (User mengajukan adopsi)
    public function store(Request $request)
    {
        // 1. VALIDASI: Pastikan semua data diri wajib diisi
        $request->validate([
            'pet_id'        => 'required|exists:pets,id',
            'adopter_name'  => 'required|string|max:255',
            'phone_number'  => 'required|string|max:20',
            'address'       => 'required|string',
            'reason'        => 'nullable|string',
            'payment_proof' => 'nullable|image|mimes:jpeg,png,jpg|max:2048' // Upload gambar max 2MB
        ]);

        // 2. AMBIL USER YANG LOGIN
        $user = Auth::id();

        // 3. CEK PET
        $pet = Pet::find($request->pet_id);

        if (!$pet) {
            return response()->json([
                'status' => false,
                'message' => 'Hewan tidak ditemukan'
            ], 404);
        }

        // CEK SUDAH DIADOPSI BELUM
        if ($pet->status === 'adopted') {
            return response()->json([
                'status' => false,
                'message' => 'Maaf, hewan ini sudah diadopsi oleh orang lain.'
            ], 400);
        }

        // 4. URUS UPLOAD BUKTI TRANSFER (Jika Ada)
        $paymentPath = null;
        if ($request->hasFile('payment_proof')) {
            // Simpan gambar ke folder 'storage/app/public/payments'
            $paymentPath = $request->file('payment_proof')->store('payments', 'public');
        }

        // 5. SIMPAN DATA ADOPSI (Status 'pending' menunggu Admin)
        $adoption = Adoption::create([
            'user_id'       => $user,
            'pet_id'        => $pet->id,
            'status'        => 'pending', 
            'adopter_name'  => $request->adopter_name,
            'phone_number'  => $request->phone_number,
            'address'       => $request->address,
            'reason'        => $request->reason,
            'payment_proof' => $paymentPath,
        ]);

        // 6. AUTO-SYNC: Perbarui profil user dengan nomor telepon & alamat
        //    Hanya diisi jika field profil masih kosong (tidak menimpa data yang sudah ada)
        $userModel = User::find($user);
        if ($userModel) {
            $updated = false;
            if (empty($userModel->phone) && $request->phone_number) {
                $userModel->phone = $request->phone_number;
                $updated = true;
            }
            if (empty($userModel->address) && $request->address) {
                $userModel->address = $request->address;
                $updated = true;
            }
            if ($updated) {
                $userModel->save();
            }
        }

        return response()->json([
            'status' => true,
            'message' => 'Berhasil mengajukan adopsi! Menunggu persetujuan Admin.',
            'data' => $adoption
        ], 201);
    }

    // =================================================================
    // Fungsi untuk Admin - Menerima atau Menolak Adopsi
    // =================================================================
    public function updateStatus(Request $request, $id)
    {
        // 1. Validasi input: cuma boleh diisi 'approved' atau 'rejected'
        $request->validate([
            'status' => 'required|in:approved,rejected'
        ]);

        // 2. Cari data adopsi berdasarkan ID
        $adoption = Adoption::find($id);
        
        if (!$adoption) {
            return response()->json([
                'status' => false,
                'message' => 'Data pengajuan adopsi tidak ditemukan.'
            ], 404);
        }

        // 3. Update status adopsinya ('approved' / 'rejected')
        $adoption->status = $request->status;
        $adoption->save();

        // 4. LOGIKA PENTING: Kalau di-approve, ubah status & hapus (soft delete) hewannya
        if ($request->status === 'approved') {
            $pet = Pet::find($adoption->pet_id);
            if ($pet) {
                $pet->status = 'adopted'; // Tandai sebagai adopted dulu
                $pet->save();

                // Batalkan semua pengajuan adopsi PENDING lainnya untuk hewan yang sama
                Adoption::where('pet_id', $pet->id)
                    ->where('id', '!=', $adoption->id)
                    ->where('status', 'pending')
                    ->update(['status' => 'rejected']);

                // Soft-delete hewan dari catalog (tetap tersimpan di DB untuk history)
                // $pet->delete(); // DIHAPUS agar history user tetap memiliki gambar, difilter di PetController
            }
        }

        return response()->json([
            'status' => true,
            'message' => 'Status pengajuan adopsi berhasil diperbarui!',
            'data' => $adoption
        ], 200);
    }

    // =================================================================
    // Fungsi untuk User - Membatalkan Pengajuan Adopsi
    // =================================================================
    public function cancel(Request $request, $id)
    {
        $user = $request->user();
        
        // Cari data adopsi milik user yang login
        $adoption = Adoption::where('id', $id)->where('user_id', $user->id)->first();
        
        if (!$adoption) {
            return response()->json([
                'status' => false,
                'message' => 'Data pengajuan adopsi tidak ditemukan.'
            ], 404);
        }

        if ($adoption->status !== 'pending') {
            return response()->json([
                'status' => false,
                'message' => 'Hanya pengajuan dengan status pending yang dapat dibatalkan.'
            ], 400);
        }

        $adoption->status = 'canceled';
        $adoption->save();

        return response()->json([
            'status' => true,
            'message' => 'Pengajuan adopsi berhasil dibatalkan.'
        ], 200);
    }
}