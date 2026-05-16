import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import {
  CreditCard, CheckCircle, Clock, Image as ImageIcon,
  XCircle, DollarSign, ShieldCheck, User
} from 'lucide-react';
import SplashScreen from '../../components/SplashScreen';
import AppModal from '../../components/modal/AppModal';
import { API_URL } from '../../config/config';

// ─── Confirm Verify Modal ─────────────────────────────────────────────────────
const ConfirmVerifyModal = ({ isOpen, donation, onConfirm, onCancel }) => {
  if (!isOpen || !donation) return null;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Card */}
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header strip */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-400 px-6 pt-6 pb-8 text-white text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <h3 className="text-lg font-bold">Verifikasi Donasi</h3>
          <p className="text-sm text-green-100 mt-1">Konfirmasi pembayaran diterima</p>
        </div>

        {/* Body — raised card over header */}
        <div className="px-6 pb-6 -mt-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-5 space-y-3">
            {/* Donatur */}
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100">
                <User size={16} className="text-gray-500" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Donatur</p>
                <p className="font-semibold text-gray-800 text-sm">{donation.donator_name}</p>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-100" />

            {/* Nominal */}
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50">
                <DollarSign size={16} className="text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Nominal Donasi</p>
                <p className="font-bold text-green-600 text-base">{formatCurrency(donation.amount)}</p>
              </div>
            </div>

            {/* Pesan jika ada */}
            {donation.message && (
              <>
                <div className="border-t border-dashed border-gray-100" />
                <div className="text-xs text-gray-500 italic">
                  "{donation.message}"
                </div>
              </>
            )}
          </div>

          <p className="text-center text-sm text-gray-500 mb-5">
            Apakah Anda yakin ingin{' '}
            <span className="font-semibold text-green-600">memverifikasi</span>{' '}
            donasi ini? Status akan berubah menjadi <span className="font-semibold">VERIFIED</span>.
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
            >
              Batal
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 rounded-xl bg-green-500 hover:bg-green-600 py-2.5 text-sm font-bold text-white transition shadow-md shadow-green-200"
            >
              ✓ Ya, Verifikasi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminDonations = () => {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState(null);
  const [appModal, setAppModal] = useState({ isOpen: false, type: 'info', title: '', message: '' });
  const showAppModal = (type, title, message) => setAppModal({ isOpen: true, type, title, message });
  const closeAppModal = () => setAppModal(prev => ({ ...prev, isOpen: false }));

  // State untuk modal verifikasi
  const [verifyModal, setVerifyModal] = useState({
    isOpen: false,
    donation: null,
  });

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/donations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const result = await response.json();
        const sortedDonations = result.data.sort((a, b) => {
          if (a.status === 'pending' && b.status !== 'pending') return -1;
          if (a.status !== 'pending' && b.status === 'pending') return 1;
          return 0;
        });
        setDonations(sortedDonations);
      }
    } catch (error) {
      console.error("Failed to fetch donations", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Buka modal konfirmasi verifikasi
  const openVerifyModal = (donation) => {
    setVerifyModal({ isOpen: true, donation });
  };

  const closeVerifyModal = () => {
    setVerifyModal({ isOpen: false, donation: null });
  };

  // Eksekusi verifikasi setelah konfirmasi
  const handleConfirmVerify = async () => {
    const { donation } = verifyModal;
    closeVerifyModal();

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/donations/${donation.id}/verify`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        setDonations(prev =>
          prev.map(don => don.id === donation.id ? { ...don, status: 'verified' } : don)
        );
        showAppModal('success', 'Donasi Terverifikasi', 'Donasi berhasil diverifikasi dan status telah diperbarui.');
      } else {
        const result = await response.json();
        showAppModal('error', 'Gagal', result.message || 'Gagal memverifikasi donasi');
      }
    } catch (error) {
      console.error("Terjadi kesalahan jaringan.", error);
      showAppModal('error', 'Kesalahan Jaringan', 'Terjadi kesalahan jaringan.');
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

  if (isLoading) return <SplashScreen />;

  return (
    <Dashboard>
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-green-500 p-3 rounded-xl text-white shadow-md">
          <CreditCard size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Manajemen Donasi</h2>
          <p className="text-gray-500">Verifikasi dan pantau donasi yang masuk</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {donations.length === 0 ? (
          <div className="p-10 text-center text-gray-400">
            <DollarSign size={48} className="mx-auto mb-4 opacity-50" />
            <p>Belum ada donasi yang masuk.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-green-50 text-green-800 text-sm border-b border-green-100">
                  <th className="py-4 px-6 font-semibold">Donatur</th>
                  <th className="py-4 px-6 font-semibold">Nominal</th>
                  <th className="py-4 px-6 font-semibold">Pesan</th>
                  <th className="py-4 px-6 font-semibold">Bukti Transfer</th>
                  <th className="py-4 px-6 font-semibold">Status</th>
                  <th className="py-4 px-6 font-semibold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {donations.map((donation) => (
                  <tr key={donation.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-gray-800">{donation.donator_name}</div>
                      <div className="text-xs text-gray-500 mt-1">{formatDate(donation.created_at)}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-green-600 text-lg">{formatCurrency(donation.amount)}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm text-gray-600 max-w-xs italic">
                        "{donation.message || 'Tanpa pesan'}"
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {donation.payment_proof ? (
                        <button
                          onClick={() => setSelectedProof(donation.payment_proof)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white rounded-lg text-sm font-semibold transition-all shadow-sm"
                        >
                          <ImageIcon size={15} /> Lihat Bukti
                        </button>
                      ) : (
                        <span className="text-xs text-gray-300 italic">Tidak ada</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit
                        ${donation.status === 'pending' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' : ''}
                        ${donation.status === 'verified' ? 'bg-green-100 text-green-700 border border-green-200' : ''}
                      `}>
                        {donation.status === 'pending' && <Clock size={14} />}
                        {donation.status === 'verified' && <CheckCircle size={14} />}
                        {donation.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                      {donation.status === 'pending' ? (
                        <button
                          onClick={() => openVerifyModal(donation)}
                          className="px-4 py-2 bg-green-500 text-white hover:bg-green-600 rounded-lg text-sm font-bold shadow-md transition transform hover:-translate-y-0.5"
                        >
                          VERIFIKASI
                        </button>
                      ) : (
                        <span className="text-xs font-semibold text-green-600">SELESAI</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Modal Bukti Pembayaran ── */}
      {selectedProof && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setSelectedProof(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-6 py-4 flex justify-between items-center border-b border-gray-100">
              <div className="flex items-center gap-2">
                <ImageIcon size={18} className="text-[#F8A055]" />
                <h3 className="font-bold text-gray-800">Bukti Transfer Donasi</h3>
              </div>
              <button
                onClick={() => setSelectedProof(null)}
                className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-xl transition"
              >
                <XCircle size={22} />
              </button>
            </div>
            <div className="p-6 bg-gray-50 flex justify-center items-center min-h-[200px]">
              <img
                src={selectedProof}
                alt="Bukti Transfer"
                className="max-h-[65vh] max-w-full object-contain rounded-2xl border border-gray-200 shadow-md"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              <div className="hidden flex-col items-center gap-3 py-10 text-gray-400">
                <ImageIcon size={48} className="opacity-30" />
                <p className="text-sm">Gambar tidak dapat dimuat</p>
                <a href={selectedProof} target="_blank" rel="noreferrer" className="text-blue-500 text-xs hover:underline">
                  Buka langsung di tab baru →
                </a>
              </div>
            </div>
            <div className="px-6 py-3 border-t border-gray-100 flex justify-end">
              <a
                href={selectedProof}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 font-medium hover:underline"
              >
                Buka di tab baru ↗
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Konfirmasi Verifikasi Donasi ── */}
      <ConfirmVerifyModal
        isOpen={verifyModal.isOpen}
        donation={verifyModal.donation}
        onConfirm={handleConfirmVerify}
        onCancel={closeVerifyModal}
      />
      {/* Modal Notifikasi */}
      <AppModal
        isOpen={appModal.isOpen}
        type={appModal.type}
        title={appModal.title}
        message={appModal.message}
        onClose={closeAppModal}
      />
    </Dashboard>
  );
};

export default AdminDonations;
