import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, KeyRound, ChevronLeft, MailCheck, Loader2, AlertTriangle, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { API_URL } from '../../config/config';
import auth1Img from '../../assets/auth1.jpg';

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Ambil token dan email dari query string URL
  // Contoh URL: /reset?token=abc123...&email=user@example.com
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  // Jika tidak ada token di URL, tampilkan pesan invalid
  const isInvalidLink = !token || !email;

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== passwordConfirmation) {
      setError("Password dan Konfirmasi Password tidak cocok.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          token,
          email,
          new_password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.status) {
        throw new Error(data.message || "Gagal reset password.");
      }

      setSuccess(true);
      setTimeout(() => navigate("/login"), 2500);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl overflow-hidden rounded-[30px] bg-[#FFA552] shadow-2xl">
        <div className="grid min-h-[500px] md:grid-cols-2">

          {/* ── Form Section ── */}
          <div className="flex flex-col justify-center px-8 py-10 sm:px-12 md:px-16">
            <div className="mb-8 flex flex-col items-center text-center">
              <KeyRound className="mb-3 h-10 w-10 text-[#F9F3EA]" strokeWidth={1.8} />
              <h1 className="text-3xl font-bold uppercase tracking-wide text-[#F9F3EA]">
                Reset Password
              </h1>
              {email && (
                <p className="mt-2 text-sm text-[#F9F3EA]/90">
                  Buat password baru untuk <span className="font-bold">{email}</span>
                </p>
              )}
            </div>

            {/* State: Link tidak valid / tidak ada token */}
            {isInvalidLink ? (
              <div className="flex flex-col items-center gap-4 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
                  <AlertTriangle className="h-8 w-8 text-[#F9F3EA]" />
                </div>
                <p className="text-[#F9F3EA] font-semibold text-lg">Link Tidak Valid</p>
                <p className="text-[#F9F3EA]/80 text-sm">
                  Link reset password ini tidak valid atau sudah kadaluarsa.
                  Silakan minta link baru dari halaman login.
                </p>
                <Link
                  to="/login"
                  className="mt-2 rounded-full bg-[#F9F3EA] px-8 py-3 font-semibold text-[#FFA552] transition hover:opacity-90"
                >
                  Kembali ke Login
                </Link>
              </div>
            ) : (
              <>
                {/* Banner info expiry */}
                <div className="mb-4 flex items-center gap-2.5 bg-white/20 border border-white/30 rounded-xl px-4 py-3 text-sm text-[#F9F3EA]">
                  <Clock size={16} className="shrink-0" />
                  <span>Link ini berlaku <strong>10 menit</strong> sejak permintaan dikirim.</span>
                </div>

                {/* State: Sukses */}
                {success && (
                  <div className="mb-4 flex items-center gap-2 bg-green-500/30 border border-green-300 rounded-xl px-4 py-3 text-sm text-white font-medium">
                    <MailCheck size={18} />
                    Password berhasil direset! Mengalihkan ke login…
                  </div>
                )}

                {/* Error */}
                {error && (
                  <p className="mb-4 text-sm text-red-200 text-center bg-red-500/20 border border-red-300/30 p-2.5 rounded-xl">
                    {error}
                  </p>
                )}

                <form onSubmit={handleResetPassword} className="space-y-6">

                  {/* Password Baru */}
                  <div className="border-b border-white pb-3">
                    <label className="mb-2 flex items-center gap-3 text-[#F9F3EA]">
                      <Lock size={18} />
                      <span>Password Baru</span>
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoFocus
                      placeholder="Masukkan password baru (min. 6 karakter)"
                      className="w-full bg-transparent text-[#F9F3EA] outline-none placeholder:text-white/40"
                    />
                  </div>

                  {/* Konfirmasi Password */}
                  <div className="border-b border-white pb-3">
                    <label className="mb-2 flex items-center gap-3 text-[#F9F3EA]">
                      <Lock size={18} />
                      <span>Konfirmasi Password</span>
                    </label>
                    <input
                      type="password"
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                      required
                      placeholder="Ulangi password baru"
                      className="w-full bg-transparent text-[#F9F3EA] outline-none placeholder:text-white/40"
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      disabled={isLoading || success}
                      className="rounded-full bg-[#F9F3EA] px-8 py-3 font-semibold text-[#FFA552] transition hover:opacity-90 w-full sm:w-auto disabled:opacity-70 flex items-center justify-center gap-2"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          MENYIMPAN...
                        </>
                      ) : "SIMPAN PASSWORD"}
                    </button>
                  </div>
                </form>

                <p className="mt-8 text-center text-sm text-[#F9F3EA]">
                  Sudah ingat passwordmu?{" "}
                  <Link to="/login" className="font-semibold text-[#F9F3EA] hover:underline">
                    Login di sini
                  </Link>
                </p>
              </>
            )}
          </div>

          {/* ── Image Section ── */}
          <div className="hidden md:block relative">
            <Link to="/login" className="absolute top-4 left-4 z-10 rounded-full bg-[#FFA552]/40 p-2 shadow hover:bg-black/20 transition">
              <ChevronLeft className="text-[#F9f3EA]" />
            </Link>
            <img
              src={auth1Img}
              alt="Cats"
              className="h-full w-full object-cover"
            />
          </div>

        </div>
      </div>
    </div>
  );
};

export default ResetPassword;