import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import { Bell, CheckCircle, XCircle, Clock, PawPrint, Eye, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import SplashScreen from '../../components/SplashScreen';
import AppModal from '../../components/modal/AppModal';
import { API_URL, STORAGE_URL } from '../../config/config';

// ─── Custom Confirm Modal ─────────────────────────────────────────────────────
const ConfirmModal = ({ isOpen, petName, action, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  const isApprove = action === 'approved';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onCancel}
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 transform transition-all animate-fade-in">
        {/* Icon */}
        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${isApprove ? 'bg-green-100' : 'bg-red-100'}`}>
          {isApprove
            ? <CheckCircle className="h-7 w-7 text-green-600" />
            : <XCircle className="h-7 w-7 text-red-600" />
          }
        </div>

        {/* Title */}
        <h3 className="text-center text-lg font-bold text-gray-800 mb-2">
          {isApprove ? 'Konfirmasi Persetujuan' : 'Konfirmasi Penolakan'}
        </h3>

        {/* Body */}
        <p className="text-center text-sm text-gray-500 mb-2">
          Apakah Anda yakin ingin{' '}
          <span className={`font-semibold ${isApprove ? 'text-green-600' : 'text-red-600'}`}>
            {isApprove ? 'menyetujui' : 'menolak'}
          </span>{' '}
          pengajuan adopsi untuk{' '}
          <span className="font-bold text-gray-700">{petName || 'hewan ini'}</span>?
        </p>

        {isApprove && (
          <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4 text-xs text-amber-700">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span>Hewan akan otomatis dihapus dari katalog setelah disetujui.</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-4">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition ${
              isApprove
                ? 'bg-green-500 hover:bg-green-600'
                : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            {isApprove ? 'Ya, Setujui' : 'Ya, Tolak'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminNotifications = () => {
  const [adoptions, setAdoptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState(null);
  const [appModal, setAppModal] = useState({ isOpen: false, type: 'info', title: '', message: '' });
  const showAppModal = (type, title, message) => setAppModal({ isOpen: true, type, title, message });
  const closeAppModal = () => setAppModal(prev => ({ ...prev, isOpen: false }));

  // State untuk modal konfirmasi
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    adoptionId: null,
    action: null,
    petName: '',
  });

  useEffect(() => {
    fetchAdoptions();
  }, []);

  const fetchAdoptions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/adoptions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (response.ok) {
        const result = await response.json();
        const sortedAdoptions = result.data.sort((a, b) => {
          if (a.status === 'pending' && b.status !== 'pending') return -1;
          if (a.status !== 'pending' && b.status === 'pending') return 1;
          return 0;
        });
        setAdoptions(sortedAdoptions);
      }
    } catch (error) {
      console.error("Failed to fetch adoptions", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Buka modal konfirmasi (menggantikan window.confirm)
  const openConfirmModal = (id, newStatus, petName) => {
    setConfirmModal({ isOpen: true, adoptionId: id, action: newStatus, petName });
  };

  const closeConfirmModal = () => {
    setConfirmModal({ isOpen: false, adoptionId: null, action: null, petName: '' });
  };

  // Eksekusi update status setelah user klik "Ya" di modal
  const handleConfirm = async () => {
    const { adoptionId, action } = confirmModal;
    closeConfirmModal();

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/adoptions/${adoptionId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: action })
      });

      if (response.ok) {
        // Update local state — jika approved, hewan sudah dihapus dari DB
        setAdoptions(prev =>
          prev.map(ad => ad.id === adoptionId ? { ...ad, status: action } : ad)
        );
      } else {
        const result = await response.json();
        showAppModal('error', 'Gagal', result.message || 'Gagal mengubah status');
      }
    } catch (error) {
      console.error("Terjadi kesalahan jaringan.", error);
      showAppModal('error', 'Kesalahan Jaringan', 'Terjadi kesalahan jaringan.');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', { 
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
  };

  if (isLoading) return <SplashScreen />;

  return (
    <Dashboard>
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-[#FFA552] p-3 rounded-xl text-[#f9f3ea] shadow-md">
          <Bell size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-[#70451B]">Notifikasi Adopsi</h2>
          <p className="text-[#70451B]/70">Kelola pengajuan adopsi dari pengguna</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {adoptions.length === 0 ? (
          <div className="p-10 text-center text-[#70451B]/70">
            <Bell size={48} className="mx-auto mb-4 opacity-50" />
            <p>Belum ada pengajuan adopsi sama sekali.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-orange-50 text-orange-800 text-sm border-b border-orange-100">
                  <th className="py-4 px-6 font-semibold">Pengaju</th>
                  <th className="py-4 px-6 font-semibold">Hewan</th>
                  <th className="py-4 px-6 font-semibold">Info & Alasan</th>
                  <th className="py-4 px-6 font-semibold">Bukti Transfer</th>
                  <th className="py-4 px-6 font-semibold">Status</th>
                  <th className="py-4 px-6 font-semibold text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {adoptions.map((adoption) => (
                  <tr key={adoption.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-bold text-gray-800">{adoption.adopter_name}</div>
                      <div className="text-xs text-gray-500 mt-1">{adoption.phone_number}</div>
                      <div className="text-xs text-gray-500 mt-1">{formatDate(adoption.created_at)}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {adoption.pet?.image ? (
                          <img 
                            src={adoption.pet.image.startsWith('http') ? adoption.pet.image : `${STORAGE_URL}/${adoption.pet.image}`}
                            alt={adoption.pet.name} 
                            className="w-12 h-12 rounded-lg object-cover"
                            onError={(e) => { e.target.onerror = null; e.target.style.display='none'; }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400">
                            <PawPrint size={20} />
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-gray-800">{adoption.pet?.name || 'Hewan DiAdopsi'}</div>
                          <div className="text-xs text-gray-500">{adoption.pet?.species}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm text-gray-600 max-w-xs">
                        <span className="font-semibold block mb-1">Alamat:</span> {adoption.address}
                      </div>
                      {adoption.reason && (
                        <div className="text-sm text-gray-600 max-w-xs mt-2">
                          <span className="font-semibold block mb-1">Alasan:</span> {adoption.reason}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      {adoption.payment_proof ? (
                        <button 
                          onClick={() => setSelectedProof(
                            adoption.payment_proof.startsWith('http')
                              ? adoption.payment_proof
                              : `${STORAGE_URL}/${adoption.payment_proof}`
                          )}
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
                        ${adoption.status === 'pending' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' : ''}
                        ${adoption.status === 'approved' ? 'bg-green-100 text-green-700 border border-green-200' : ''}
                        ${(adoption.status === 'rejected' || adoption.status === 'canceled') ? 'bg-red-100 text-red-700 border border-red-200' : ''}
                      `}>
                        {adoption.status === 'pending' && <Clock size={14} />}
                        {adoption.status === 'approved' && <CheckCircle size={14} />}
                        {(adoption.status === 'rejected' || adoption.status === 'canceled') && <XCircle size={14} />}
                        {adoption.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {adoption.status === 'pending' ? (
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => openConfirmModal(adoption.id, 'approved', adoption.pet?.name)}
                            className="p-2 bg-green-100 text-green-600 hover:bg-green-200 hover:text-green-700 rounded-lg transition"
                            title="Terima (Approve)"
                          >
                            <CheckCircle size={20} />
                          </button>
                          <button 
                            onClick={() => openConfirmModal(adoption.id, 'rejected', adoption.pet?.name)}
                            className="p-2 bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-700 rounded-lg transition"
                            title="Tolak (Reject)"
                          >
                            <XCircle size={20} />
                          </button>
                        </div>
                      ) : (
                        <div className="text-center text-xs text-gray-400 italic">
                          Selesai
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Bukti Pembayaran */}
      {selectedProof && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelectedProof(null)}>
          <div className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-4 bg-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-800">Bukti Transfer</h3>
              <button onClick={() => setSelectedProof(null)} className="text-gray-500 hover:text-red-500">
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-4 bg-gray-50 flex justify-center">
              <img src={selectedProof} alt="Bukti Pembayaran" className="max-h-[70vh] object-contain rounded border border-gray-200" />
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Aksi (Approve / Reject) */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        petName={confirmModal.petName}
        action={confirmModal.action}
        onConfirm={handleConfirm}
        onCancel={closeConfirmModal}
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

export default AdminNotifications;
