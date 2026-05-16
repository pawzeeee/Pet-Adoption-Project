import { Heart, X } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * AdoptedModal — Muncul ketika user menekan "Adopt Me!" pada pet yang sudah diadopsi.
 * Menampilkan pesan informatif dan mengajak user melihat pet lain di katalog.
 */
const AdoptedModal = ({ isOpen, onClose, petName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Box */}
      <div className="relative w-full max-w-md overflow-hidden rounded-[28px] bg-[#f9f3ea] shadow-2xl">

        {/* Header bergradien */}
        <div className="relative bg-gradient-to-br from-[#70451b] via-[#8a5a2a] to-[#70451b] px-8 pt-8 pb-12 text-center overflow-hidden">
          {/* Decorative blobs */}
          <div className="absolute -top-6 -left-6 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-white/10 rounded-full blur-xl" />

          {/* Tombol Close */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 p-1.5 text-white/60 hover:text-white transition rounded-full hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon */}
          <div className="mx-auto w-20 h-20 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center shadow-inner border border-white/20">
            <Heart className="w-10 h-10 text-[#ffa552]" fill="#ffa552" />
          </div>

          <h2 className="mt-4 text-2xl font-black text-white">
            Sudah Punya Rumah! 🏠
          </h2>
          <p className="mt-1.5 text-white/70 text-sm">
            {petName
              ? <><span className="font-bold text-[#ffa552]">{petName}</span> sudah berhasil diadopsi</>
              : "Hewan ini sudah berhasil diadopsi"}
          </p>
        </div>

        {/* Body — overlapping header */}
        <div className="-mt-6 mx-4 mb-4 rounded-[20px] bg-white shadow-lg border border-orange-100 px-6 py-6 relative z-10">
          <p className="text-center text-[#70451b] text-sm leading-relaxed">
            Sayangnya hewan ini sudah mendapatkan keluarga baru yang menyayanginya. 😊
            <br /><br />
            Tapi jangan khawatir — masih banyak hewan menggemaskan lain yang sedang
            menunggu untuk diadopsi!
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <Link
              to="/catalog"
              onClick={onClose}
              className="w-full rounded-full bg-gradient-to-r from-[#FFA552] to-[#e07020] py-3.5 text-center font-bold text-white shadow-lg hover:shadow-orange-200 hover:shadow-xl transition-all hover:-translate-y-0.5 text-sm"
            >
              Cari Hewan Lain di Katalog
            </Link>
            <button
              onClick={onClose}
              className="w-full rounded-full border-2 border-[#70451b]/20 bg-transparent py-3 font-semibold text-[#70451b] text-sm transition hover:bg-[#ffa552]/10 hover:border-[#ffa552]"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdoptedModal;
