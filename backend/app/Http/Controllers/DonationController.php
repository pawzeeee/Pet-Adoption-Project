<?php

namespace App\Http\Controllers;

use App\Models\Donation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class DonationController extends Controller
{
    /**
     * Helper: ubah path relatif storage menjadi URL penuh.
     * Contoh: "donations/xxx.jpg" → "http://localhost:8000/storage/donations/xxx.jpg"
     */
    private function resolveFileUrl(?string $path): ?string
    {
        if (!$path) return null;
        if (str_starts_with($path, 'http')) return $path;
        return url('storage/' . ltrim($path, '/'));
    }

    // 1. Fungsi untuk User mengirim Donasi (Store)
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'donator_name' => 'required|string|max:255',
            'amount'       => 'required|numeric|min:1000',
            'payment_proof'=> 'required|image|mimes:jpeg,png,jpg,webp|max:5120',
            'message'      => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => false,
                'message' => 'Validasi gagal',
                'errors'  => $validator->errors()
            ], 422);
        }

        // Upload bukti transfer ke storage/app/public/donations/
        $imagePath = $request->file('payment_proof')->store('donations', 'public');

        $donation = Donation::create([
            'user_id'       => $request->user()->id,
            'donator_name'  => $request->donator_name,
            'amount'        => $request->amount,
            'message'       => $request->message,
            'payment_proof' => $imagePath, // simpan path relatif
            'status'        => 'pending',
        ]);

        // Kembalikan dengan URL penuh
        $donationData = $donation->toArray();
        $donationData['payment_proof'] = $this->resolveFileUrl($donationData['payment_proof']);

        return response()->json([
            'status'  => true,
            'message' => 'Donasi berhasil dikirim, tunggu verifikasi admin ya!',
            'data'    => $donationData
        ], 201);
    }

    // 2. Fungsi untuk Admin melihat semua daftar donasi (Index)
    public function index()
    {
        $donations = Donation::orderBy('created_at', 'desc')->get()->map(function ($donation) {
            $data = $donation->toArray();
            // Resolve URL payment_proof agar frontend langsung mendapat URL penuh
            $data['payment_proof'] = $this->resolveFileUrl($data['payment_proof']);
            return $data;
        });

        return response()->json([
            'status'  => true,
            'message' => 'Daftar semua donasi',
            'data'    => $donations
        ]);
    }

    // 3. Fungsi untuk Admin memverifikasi donasi (Update Status)
    public function verify($id)
    {
        $donation = Donation::find($id);

        if (!$donation) {
            return response()->json([
                'status'  => false,
                'message' => 'Data donasi tidak ditemukan'
            ], 404);
        }

        $donation->update(['status' => 'verified']);

        $donationData = $donation->toArray();
        $donationData['payment_proof'] = $this->resolveFileUrl($donationData['payment_proof']);

        return response()->json([
            'status'  => true,
            'message' => 'Donasi berhasil diverifikasi!',
            'data'    => $donationData
        ]);
    }
}