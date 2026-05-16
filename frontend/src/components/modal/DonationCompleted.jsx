import React, { useEffect } from 'react';
import { Heart, CheckCircle, X, Sparkles } from 'lucide-react';

/**
 * DonationCompleted
 * Modal pemberitahuan sukses setelah donasi berhasil dikirim.
 *
 * Props:
 *  - isOpen      : boolean — tampilkan/sembunyikan modal
 *  - amount      : number  — nominal donasi (format Rupiah)
 *  - donatorName : string  — nama donatur
 *  - onClose     : fn      — callback saat modal ditutup
 */
const DonationCompleted = ({ isOpen, amount, donatorName, onClose }) => {
  // Tutup modal dengan tombol Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatCurrency = (val) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
    }).format(val);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Card */}
      <div className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl">
        
        {/* Tombol close */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/80 p-1.5 text-gray-400 hover:bg-white hover:text-gray-600 transition shadow"
          aria-label="Tutup"
        >
          <X size={16} />
        </button>

        {/* ── Header gradient ── */}
        <div className="relative bg-gradient-to-br from-[#FFA552] via-[#ff8c2a] to-[#e07020] px-8 pt-10 pb-14 text-center overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute -top-6 -left-6 h-24 w-24 rounded-full bg-white/10" />
          <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/10" />

          {/* Animated check icon */}
          <div className="relative mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg shadow-orange-300">
            <Heart className="h-10 w-10 text-[#FFA552] animate-pulse" fill="currentColor" />
          </div>
          <h2 className="text-2xl font-bold text-white">Donasi Terkirim! 🎉</h2>
          <p className="mt-1 text-sm text-white/80">Terima kasih atas kepedulianmu</p>
        </div>

        {/* ── Body raised card ── */}
        <div className="relative -mt-6 px-6 pb-6">
          <div className="rounded-2xl bg-[#F9F3EA] border border-[#FFA552]/20 p-5 shadow-sm">

            {/* Detail donasi */}
            <div className="flex flex-col items-center text-center gap-2 mb-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400 uppercase tracking-wider">
                <Sparkles size={12} className="text-[#FFA552]" />
                Detail Donasi
                <Sparkles size={12} className="text-[#FFA552]" />
              </div>

              {donatorName && (
                <p className="text-sm text-gray-600">
                  Donasi dari <span className="font-bold text-[#70451b]">{donatorName}</span>
                </p>
              )}

              {amount > 0 && (
                <div className="mt-1 rounded-xl bg-white px-6 py-3 shadow-sm border border-[#FFA552]/20">
                  <p className="text-xs text-gray-400 mb-0.5">Nominal</p>
                  <p className="text-2xl font-bold text-[#FFA552]">{formatCurrency(amount)}</p>
                </div>
              )}
            </div>

            <div className="border-t border-dashed border-[#FFA552]/20 pt-4">
              <div className="flex items-start gap-2 text-xs text-gray-500 text-center justify-center">
                <CheckCircle size={14} className="text-green-500 mt-0.5 shrink-0" />
                <span>
                  Donasimu sedang diproses dan akan diverifikasi oleh admin. 
                  Terima kasih telah membantu hewan-hewan kita! 🐾
                </span>
              </div>
            </div>
          </div>

          {/* CTA button */}
          <button
            onClick={onClose}
            className="mt-4 w-full rounded-2xl bg-[#FFA552] py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 hover:bg-[#e09040] transition active:scale-95"
          >
            Luar Biasa! Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default DonationCompleted;