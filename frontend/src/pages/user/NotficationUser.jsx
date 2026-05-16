import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, Bell, Clock, CheckCircle, XCircle, PawPrint, Calendar } from "lucide-react";
import SplashScreen from "../../components/SplashScreen";
import AppModal from "../../components/modal/AppModal";
import { API_URL, STORAGE_URL } from '../../config/config';

const NotficationUser = () => {
  const [adoptions, setAdoptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // State modal universal
  const [modal, setModal] = useState({ isOpen: false, type: 'info', title: '', message: '' });
  const [cancelModal, setCancelModal] = useState({ isOpen: false, id: null });

  const showModal = (type, title, message) => setModal({ isOpen: true, type, title, message });
  const closeModal = () => setModal(prev => ({ ...prev, isOpen: false }));

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/login"); return; }

      const response = await fetch(`${API_URL}/adoptions`, {
        headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" }
      });

      if (response.ok) {
        const result = await response.json();
        setAdoptions(result.data || []);
      } else {
        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          setError("Gagal memuat notifikasi adopsi.");
        }
      }
    } catch (err) {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setIsLoading(false);
    }
  };

  // Buka modal konfirmasi pembatalan
  const openCancelModal = (id) => setCancelModal({ isOpen: true, id });
  const closeCancelModal = () => setCancelModal({ isOpen: false, id: null });

  const handleCancel = async () => {
    const { id } = cancelModal;
    closeCancelModal();

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/adoptions/${id}/cancel`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" }
      });

      if (response.ok) {
        setAdoptions(adoptions.map(adoption =>
          adoption.id === id ? { ...adoption, status: 'canceled' } : adoption
        ));
        showModal('success', 'Berhasil Dibatalkan', 'Pengajuan adopsi telah berhasil dibatalkan.');
      } else {
        const result = await response.json();
        showModal('error', 'Gagal', result.message || "Gagal membatalkan pengajuan.");
      }
    } catch (err) {
      showModal('error', 'Kesalahan Jaringan', 'Terjadi kesalahan jaringan. Coba lagi.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase tracking-wider border border-yellow-200">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
      case 'approved':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-xs font-bold uppercase tracking-wider border border-green-200">
            <CheckCircle className="w-3.5 h-3.5" /> Confirmed
          </span>
        );
      case 'rejected':
      case 'canceled':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-800 rounded-full text-xs font-bold uppercase tracking-wider border border-red-200">
            <XCircle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-800 rounded-full text-xs font-bold uppercase tracking-wider border border-gray-200">
            {status}
          </span>
        );
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
  };

  if (isLoading) return <SplashScreen />;

  return (
    <div className="min-h-screen bg-[#F9F3EA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Navigation */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="inline-flex items-center text-[#70451B] hover:text-[#FFA552] transition-colors font-medium">
            <ChevronLeft className="w-5 h-5 mr-1" />
            Kembali ke Beranda
          </Link>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-[30px] shadow-xl overflow-hidden border border-[#FFA552]/20">
          {/* Header Banner */}
          <div className="bg-[#FFA552] px-8 py-10 flex flex-col items-center text-center">
            <div className="bg-[#F9F3EA] p-3 rounded-full mb-4 shadow-inner">
              <Bell className="w-8 h-8 text-[#FFA552]" />
            </div>
            <h1 className="text-3xl font-bold text-[#F9F3EA] uppercase tracking-wider mb-2">
              Status Pengajuan Adopsi
            </h1>
            <p className="text-[#F9F3EA]/90 max-w-lg">
              Pantau status permohonan adopsi hewan kesayangan Anda di sini. Tim kami akan segera meninjau pengajuan Anda.
            </p>
          </div>

          {/* List Content */}
          <div className="p-8">
            {error && (
              <div className="mb-6 p-4 rounded-xl text-center font-medium bg-red-100 text-red-800 border border-red-200">
                {error}
              </div>
            )}

            {!error && adoptions.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center">
                <PawPrint className="w-16 h-16 text-gray-200 mb-4" />
                <h3 className="text-xl font-bold text-[#70451B] mb-2">Belum Ada Pengajuan</h3>
                <p className="text-gray-500 max-w-md">
                  Anda belum pernah mengajukan adopsi. Jelajahi katalog hewan kami dan temukan sahabat baru Anda!
                </p>
                <Link
                  to="/catalog"
                  className="mt-6 inline-flex items-center bg-[#FFA552] text-[#F9F3EA] font-bold py-3 px-8 rounded-full shadow-lg hover:bg-[#ff9532] hover:shadow-xl transition-all transform hover:-translate-y-0.5"
                >
                  Lihat Katalog Hewan
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {adoptions.map((adoption) => (
                  <div
                    key={adoption.id}
                    className="flex flex-col md:flex-row bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group"
                  >
                    {/* Pet Image Section */}
                    <div className="w-full md:w-48 h-48 md:h-auto relative overflow-hidden bg-gray-200 flex-shrink-0">
                      {adoption.pet?.image ? (
                        <img
                          src={adoption.pet.image.startsWith('http') ? adoption.pet.image : `${STORAGE_URL}/${adoption.pet.image}`}
                          alt={adoption.pet?.name || 'Pet'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
                          <PawPrint className="w-12 h-12 opacity-50" />
                        </div>
                      )}
                    </div>

                    {/* Adoption Details Section */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-4">
                        <div>
                          <h3 className="text-2xl font-bold text-[#70451B] mb-1">
                            {adoption.pet?.name || 'Hewan sudah diadopsi!'}
                          </h3>
                          <p className="text-gray-500 text-sm flex items-center gap-1.5 mb-2">
                            <PawPrint className="w-4 h-4" />
                            {adoption.pet?.species || '-'} • {adoption.pet?.breed || '-'}
                          </p>
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Calendar className="w-4 h-4" />
                            Diajukan pada: <span className="font-medium text-gray-700">{formatDate(adoption.created_at)}</span>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div className="flex-shrink-0">
                          {getStatusBadge(adoption.status)}
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
                        <div>
                          {adoption.status !== 'approved' && (
                            <Link
                              to={`/pets/${adoption.pet?.id}`}
                              className="text-[#FFA552] font-semibold hover:text-[#70451B] transition-colors text-sm"
                            >
                              Lihat Detail Hewan
                            </Link>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {adoption.status === 'approved' && (
                            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                              Silakan untuk datang ke toko pada jam operasional
                            </span>
                          )}
                          {adoption.status === 'rejected' && (
                            <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
                              Maaf, kriteria Anda belum memenuhi syarat
                            </span>
                          )}
                          {adoption.status === 'pending' && (
                            <button
                              onClick={() => openCancelModal(adoption.id)}
                              className="text-xs font-medium text-red-600 hover:text-white border border-red-600 hover:bg-red-600 px-3 py-1.5 rounded-full transition-colors"
                            >
                              Batalkan Pengajuan
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Konfirmasi Batalkan */}
      <AppModal
        isOpen={cancelModal.isOpen}
        type="confirm"
        title="Batalkan Pengajuan?"
        message="Apakah Anda yakin ingin membatalkan pengajuan adopsi ini? Tindakan ini tidak dapat dibatalkan."
        confirmText="Ya, Batalkan"
        cancelText="Tidak"
        onClose={closeCancelModal}
        onConfirm={handleCancel}
      />

      {/* Modal Notifikasi */}
      <AppModal
        isOpen={modal.isOpen}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        onClose={closeModal}
      />
    </div>
  );
};

export default NotficationUser;
