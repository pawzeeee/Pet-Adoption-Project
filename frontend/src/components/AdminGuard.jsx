import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import SplashScreen from "../components/SplashScreen";
import { API_URL } from '../config/config';

/**
 * AdminGuard - Proteksi semua route /admin di sisi frontend.
 * - Jika tidak login → redirect ke /login
 * - Jika login tapi bukan admin → tampilkan halaman 403 lalu redirect ke / setelah 3 detik
 * - Jika admin → render children
 */
const AdminGuard = ({ children }) => {
  const [status, setStatus] = useState("checking"); // 'checking' | 'admin' | 'forbidden' | 'unauthenticated'
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setStatus("unauthenticated");
      return;
    }

    // Verifikasi token dan role ke backend
    fetch(`${API_URL}/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) {
          setStatus("unauthenticated");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        if (data.data?.role === "admin") {
          setStatus("admin");
        } else {
          setStatus("forbidden");
        }
      })
      .catch(() => setStatus("unauthenticated"));
  }, []);

  // Redirect otomatis setelah 3 detik jika forbidden
  useEffect(() => {
    if (status === "forbidden") {
      const timer = setTimeout(() => navigate("/", { replace: true }), 3000);
      return () => clearTimeout(timer);
    }
  }, [status, navigate]);

  if (status === "checking") return <SplashScreen />;
  if (status === "unauthenticated") return <Navigate to="/login" replace />;

  if (status === "forbidden") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F9F3EA]">
        <div className="text-center space-y-4">
          {/* Angka 403 */}
          <p className="text-[120px] font-black text-[#ffa552] leading-none select-none">403</p>
          <h1 className="text-2xl font-bold text-[#70451b]">Akses Ditolak</h1>
          <p className="text-[#70451b]/70 text-sm">
            Halaman ini hanya untuk Administrator.
            <br />
            Kamu akan diarahkan kembali ke beranda...
          </p>
          {/* Loading bar */}
          <div className="w-48 mx-auto mt-6 h-1 bg-[#ffa552]/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#ffa552] rounded-full"
              style={{ animation: "grow 3s linear forwards" }}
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
  }

  return children;
};

export default AdminGuard;
