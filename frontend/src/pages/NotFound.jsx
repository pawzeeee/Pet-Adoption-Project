import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect otomatis ke halaman awal setelah 5 detik
  useEffect(() => {
    const timer = setTimeout(() => navigate("/", { replace: true }), 5000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F9F3EA]">
      <div className="text-center space-y-4">
        {/* Angka 404 */}
        <p className="text-[120px] font-black text-[#ffa552] leading-none select-none">404</p>
        <h1 className="text-2xl font-bold text-[#70451b]">Halaman Tidak Ditemukan</h1>
        <p className="text-[#70451b]/70 text-sm">
          Oops! Sepertinya halaman <span className="font-mono bg-[#ffa552]/20 text-[#e07020] px-1.5 py-0.5 rounded">{location.pathname}</span> tidak ada.
          <br />
          Kamu akan diarahkan kembali ke beranda...
        </p>
        {/* Loading bar */}
        <div className="w-48 mx-auto mt-6 h-1 bg-[#ffa552]/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#ffa552] rounded-full"
            style={{ animation: "grow 5s linear forwards" }}
          />
        </div>
      </div>
      <style>{`
        @keyframes grow {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default NotFound;