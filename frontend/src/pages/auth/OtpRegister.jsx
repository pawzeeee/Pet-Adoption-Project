import { Link, useNavigate, useLocation } from "react-router-dom";
import { UserCheck, ChevronLeft, Hash } from "lucide-react";
import { useState, useEffect } from "react";
import { API_URL } from '../../config/config';
import auth1Img from '../../assets/auth1.jpg';

const OtpRegister = () => {
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [isResending, setIsResending] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || ""; // Mengambil email yang dikirim dari halaman Register

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    setIsLoading(true);

    try {
      // Sesuaikan URL endpoint ini dengan route API Laravel kamu untuk verifikasi OTP
      const response = await fetch(`${API_URL}/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({ 
          email, 
          otp
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal melakukan verifikasi OTP.");
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      
      const userPayload = data.data || data.user || { email, role: "user" };
      localStorage.setItem("user", JSON.stringify(userPayload));

      // Menandai user baru untuk memunculkan modal selamat datang di Home
      sessionStorage.setItem("isNewUser", "true");

      setMessage("OTP berhasil diverifikasi! Mengalihkan ke halaman utama...");
      setTimeout(() => {
        navigate("/");
        window.location.reload();
      }, 2000);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!email) return;

    if (timeLeft <= 0) {
      handleResendOtp(true);
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, email]);

  const handleResendOtp = async (isAuto = false) => {
    if (isResending || !email) return;

    setIsResending(true);
    setError("");
    setMessage(isAuto ? "Waktu habis. Mengirim ulang OTP otomatis..." : "Sedang mengirim ulang OTP...");

    try {
      const response = await fetch(`${API_URL}/resend-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengirim ulang OTP.");
      }

      setMessage(data.message || "OTP berhasil dikirim ulang.");
      setTimeLeft(600); // Reset timer to 10 minutes
    } catch (err) {
      setError(err.message);
      // Stop timer if limit reached
      if (err.message.toLowerCase().includes("batas maksimal")) {
        setTimeLeft(0);
      }
    } finally {
      setIsResending(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl overflow-hidden rounded-[30px] bg-[#FFA552] shadow-2xl">
        <div className="grid min-h-[500px] md:grid-cols-2">
          
          {/* Form Section */}
          <div className="flex flex-col justify-center px-8 py-10 sm:px-12 md:px-16">
            <div className="mb-10 flex flex-col items-center text-center">
              <UserCheck className="mb-3 h-10 w-10 text-[#F9F3EA]" strokeWidth={1.8} />
              <h1 className="text-3xl font-bold uppercase tracking-wide text-[#F9F3EA]">
                Verifikasi OTP
              </h1>
              <p className="mt-2 text-sm text-[#F9F3EA]/90">
                Silakan masukkan 6 digit kode OTP yang telah kami kirimkan ke email {email && <span className="font-bold">{email}</span>}.
              </p>
            </div>

            {error && <p className="mb-4 text-sm text-red-500 text-center bg-white/20 p-2 rounded">{error}</p>}
            {message && <p className="mb-4 text-sm text-green-500 text-center bg-white/20 p-2 rounded">{message}</p>}

            <form onSubmit={handleVerifyOtp} className="space-y-6">
              
              <div className="border-b border-white pb-3">
                <div className="flex justify-between items-center mb-2">
                  <label className="flex items-center gap-3 text-[#F9F3EA]">
                    <Hash size={18} />
                    <span>Kode OTP</span>
                  </label>
                  <span className={`text-sm font-semibold ${timeLeft <= 60 ? 'text-red-300' : 'text-[#F9F3EA]'}`}>
                    {formatTime(timeLeft)}
                  </span>
                </div>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  placeholder="Masukkan 6 digit OTP"
                  className="w-full bg-transparent text-[#F9F3EA] outline-none placeholder:text-gray-300 tracking-widest"
                  maxLength={6}
                />
              </div>

              <div className="flex justify-end pt-6">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-full bg-[#F9F3EA] px-8 py-3 font-semibold text-[#FFA552] transition hover:opacity-90 w-full sm:w-auto disabled:opacity-70"
                >
                  {isLoading ? "MEMVERIFIKASI..." : "VERIFIKASI OTP"}
                </button>
              </div>
            </form>

            <p className="mt-8 text-center text-sm text-[#F9F3EA]">
              Belum menerima kode OTP?{" "}
              <button 
                type="button" 
                className="font-semibold text-[#F9F3EA] hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
                onClick={() => handleResendOtp(false)}
                disabled={isResending || (timeLeft === 0 && error.toLowerCase().includes("batas maksimal"))}
              >
                {isResending ? "Mengirim..." : "Kirim ulang"}
              </button>
            </p>
          </div>
        
          {/* Image Section */}
          <div className="hidden md:block relative">
            <Link to="/register" className="absolute top-4 left-4 z-10 rounded-full bg-[#FFA552]/40 p-2 shadow hover:bg-black/20 transition">
                <ChevronLeft className="text-[#F9f3EA]" />
            </Link>

            <img
              src={auth1Img}
              alt="Verifikasi"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default OtpRegister;