import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Mail, Send, ArrowLeft, CheckCircle, Loader2 } from "lucide-react";
import { API_URL } from '../../config/config';

const ForgotPassword = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSendResetLink = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Masukkan alamat email terlebih dahulu.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!data.status) {
        setError(data.message || "Terjadi kesalahan. Coba lagi.");
        return;
      }

      // Tampilkan modal sukses setelah backend berhasil
      setShowConfirmModal(true);
    } catch (err) {
      setError("Gagal terhubung ke server. Periksa koneksi kamu.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setShowConfirmModal(false);
    onClose();
  };

  return (
    <>
      {/* ── Modal Utama Forgot Password ── */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          onClick={!showConfirmModal ? onClose : undefined}
        />

        {/* Card Form */}
        <div className="relative bg-[#f9f3ea] rounded-2xl shadow-2xl w-full max-w-md p-8 transform transition-all">
          {/* Close */}
          {!showConfirmModal && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-black/5 transition"
              aria-label="Tutup"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* ── State: Modal Sukses ── */}
          {showConfirmModal ? (
            <div className="flex flex-col items-center text-center py-2 gap-5">
              {/* Icon */}
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFA552]/15">
                <CheckCircle className="h-8 w-8 text-[#FFA552]" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  Link Reset Terkirim!
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">
                  Link reset password telah dikirimkan ke{" "}
                  <span className="font-semibold text-[#FFA552]">{email}</span>.
                  <br />
                  Silakan cek <strong>inbox</strong> atau folder <strong>spam</strong> kamu.
                </p>
              </div>

              {/* Info steps */}
              <div className="w-full bg-[#FFA552]/10 rounded-xl p-4 text-left space-y-2.5">
                <div className="flex items-start gap-2.5 text-sm text-gray-600">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#FFA552] text-white text-xs flex items-center justify-center font-bold mt-0.5">1</span>
                  <span>Buka email kamu, cari email dari <strong>MiuMiu Shop</strong></span>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-gray-600">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#FFA552] text-white text-xs flex items-center justify-center font-bold mt-0.5">2</span>
                  <span>Klik tombol <strong>"Reset Password Sekarang"</strong> di dalam email</span>
                </div>
                <div className="flex items-start gap-2.5 text-sm text-gray-600">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#FFA552] text-white text-xs flex items-center justify-center font-bold mt-0.5">3</span>
                  <span>Masukkan password baru kamu link berlaku <strong>10 menit</strong></span>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="w-full flex items-center justify-center gap-2 bg-[#FFA552] hover:bg-[#e09040] text-white font-bold py-3.5 rounded-xl transition shadow-md shadow-orange-200 text-sm"
              >
                Mengerti, Tutup →
              </button>
            </div>
          ) : (
            /* ── State: Form Input Email ── */
            <>
              <div className="text-center mb-6">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFA552]/15">
                  <Mail className="h-6 w-6 text-[#FFA552]" />
                </div>
                <h2 className="text-2xl font-bold text-[#FFA552]">Lupa Password?</h2>
                <p className="text-[#c8ae90] text-sm mt-2">
                  Masukkan emailmu. Kami akan mengirimkan link reset password ke inbox kamu.
                </p>
              </div>

              {error && (
                <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5 rounded-lg">
                  ⚠ {error}
                </div>
              )}

              <form onSubmit={handleSendResetLink} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                    placeholder="nama@email.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white focus:ring-2 focus:ring-[#FFA552]/50 focus:border-[#FFA552] outline-none transition text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-[#FFA552] hover:bg-[#FFA552]/90 text-white font-semibold py-3 rounded-xl transition disabled:opacity-70 shadow-md shadow-orange-200"
                >
                  {isLoading ? (
                    <><Loader2 size={16} className="animate-spin" /> Mengirim...</>
                  ) : (
                    <><Send size={16} /> Kirim Link Reset</>
                  )}
                </button>
              </form>

              <div className="mt-5 text-center">
                <button
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-sm text-[#c8ae90] hover:text-[#FFA552] transition"
                >
                  <ArrowLeft size={14} /> Kembali ke Login
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default ForgotPassword;