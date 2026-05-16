import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, User, Phone, MapPin, Mail, CheckCircle, AlertCircle, Camera, Save } from "lucide-react";
import SplashScreen from "../../components/SplashScreen";
import { API_URL } from '../../config/config';

/* ─── Avatar Uploader Custom ─── */
function AvatarUploader({ preview, defaultAvatar, onFileChange }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDragOver = useCallback((e) => { e.preventDefault(); setIsDragging(true); }, []);
  const handleDragLeave = useCallback(() => setIsDragging(false), []);
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) onFileChange(file);
  }, [onFileChange]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative w-36 h-36 rounded-full cursor-pointer overflow-hidden
          ring-4 transition-all duration-300
          ${isDragging
            ? "ring-[#FFA552] scale-110 shadow-2xl shadow-orange-300"
            : "ring-white/50 hover:ring-[#FFA552] hover:shadow-2xl hover:shadow-orange-200 hover:scale-105"}
        `}
      >
        <img
          src={preview || defaultAvatar}
          alt="Profile"
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = defaultAvatar; }}
        />
        <div className="absolute inset-0 bg-black/0 hover:bg-black/50 transition-all duration-300 flex flex-col items-center justify-center gap-1 opacity-0 hover:opacity-100">
          <Camera className="w-8 h-8 text-white drop-shadow" />
          <span className="text-white text-[10px] font-bold drop-shadow">Ubah Foto</span>
        </div>
        {isDragging && (
          <div className="absolute inset-0 bg-[#FFA552]/80 flex items-center justify-center">
            <Camera className="w-9 h-9 text-white" />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="text-xs font-bold text-[#F9F3EA] bg-white/20 hover:bg-white/40 backdrop-blur-sm px-4 py-1.5 rounded-full transition-all border border-[#F9F3EA]/30"
      >
        Ubah Foto Profil
      </button>
      <p className="text-[10px] text-[#F9F3EA]/60 text-center">Drag & drop atau klik — PNG, JPG, WEBP (maks. 5MB)</p>

      <input
        ref={inputRef} type="file" accept="image/*"
        onChange={(e) => { const f = e.target.files[0]; if (f) onFileChange(f); }}
        className="hidden"
      />
    </div>
  );
}

/* ─── Input Field Custom ─── */
function FormField({ label, icon: Icon, children }) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-sm font-semibold text-[#70451B]">
        <Icon className="w-4 h-4 text-[#FFA552]" />
        {label}
      </label>
      {children}
    </div>
  );
}

/* ─── Main Component ─── */
const Setting = () => {
  const [profile, setProfile] = useState({ name: "", phone: "", address: "", email: "", profile_picture: null });
  const [previewImage, setPreviewImage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/login"); return; }

      const response = await fetch(`${API_URL}/profile`, {
        headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" }
      });

      if (response.ok) {
        const result = await response.json();
        const data = result.data;
        setProfile({ name: data.name || "", phone: data.phone || "", address: data.address || "", email: data.email || "", profile_picture: null });
        if (data.profile_picture) setPreviewImage(data.profile_picture);
      } else if (response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleImageFile = (file) => {
    setProfile(prev => ({ ...prev, profile_picture: file }));
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ type: "", text: "" });

    const token = localStorage.getItem("token");
    const formData = new FormData();
    if (profile.name)            formData.append("name", profile.name);
    if (profile.phone)           formData.append("phone", profile.phone);
    if (profile.address)         formData.append("address", profile.address);
    if (profile.profile_picture) formData.append("profile_picture", profile.profile_picture);

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}`, "Accept": "application/json" },
        body: formData
      });
      const data = await response.json();

      if (response.ok) {
        setMessage({ type: "success", text: "Profil berhasil diperbarui!" });
        const updatedUser = data.data;
        const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
        localStorage.setItem("user", JSON.stringify({ ...currentUser, ...updatedUser }));
        if (updatedUser.profile_picture) setPreviewImage(updatedUser.profile_picture);
        window.dispatchEvent(new Event("userProfileUpdated"));
      } else {
        let errorMessage = data.message || "Gagal memperbarui profil";
        if (data.errors) errorMessage += ": " + Object.values(data.errors).flat().join(", ");
        setMessage({ type: "error", text: errorMessage });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Terjadi kesalahan jaringan" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <SplashScreen />;

  const displayName = profile.name || (profile.email ? profile.email.split("@")[0] : "User");
  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=FFA552&color=F9F3EA&size=200`;

  return (
    <div className="min-h-screen bg-[#F9F3EA] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">

        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center text-[#70451B] hover:text-[#FFA552] mb-6 transition-colors font-medium group"
        >
          <ChevronLeft className="w-5 h-5 mr-1 group-hover:-translate-x-1 transition-transform" />
          Kembali ke Beranda
        </Link>

        <div className="bg-white rounded-[32px] shadow-xl overflow-hidden border border-orange-100">

          <div className="relative bg-[#FFA552] px-8 pt-10 pb-16 text-center overflow-hidden">
            {/* Decorative blobs */}
            <div className="absolute -top-8 -left-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl" />

            <AvatarUploader
              preview={previewImage}
              defaultAvatar={defaultAvatar}
              onFileChange={handleImageFile}
            />

            <h1 className="text-2xl font-bold text-white mt-4 drop-shadow">{displayName}</h1>
            <p className="text-white/70 text-sm mt-1">{profile.email}</p>
          </div>

          {/* ── Form Content (overlapping header) ── */}
          <div className="-mt-8 mx-4 bg-white rounded-[24px] shadow-lg border border-gray-100 px-6 py-7 relative z-10">

            {/* Alert */}
            {message.text && (
              <div className={`mb-6 flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium
                ${message.type === "success"
                  ? "bg-green-50 border-green-200 text-green-800"
                  : "bg-red-50 border-red-200 text-red-800"}`}
              >
                {message.type === "success"
                  ? <CheckCircle size={18} className="text-green-500 shrink-0" />
                  : <AlertCircle size={18} className="text-red-500 shrink-0" />}
                {message.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField label="Nama Lengkap" icon={User}>
                  <input
                    type="text" name="name" value={profile.name}
                    onChange={handleInputChange} placeholder="Masukkan nama Anda"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FFA552] focus:ring-2 focus:ring-[#FFA552]/20 transition-all outline-none bg-gray-50/50 focus:bg-white"
                  />
                </FormField>
                <FormField label="Nomor Telepon" icon={Phone}>
                  <input
                    type="tel" name="phone" value={profile.phone}
                    onChange={handleInputChange} placeholder="08123456789"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FFA552] focus:ring-2 focus:ring-[#FFA552]/20 transition-all outline-none bg-gray-50/50 focus:bg-white"
                  />
                </FormField>
              </div>

              <FormField label="Alamat" icon={MapPin}>
                <textarea
                  name="address" value={profile.address}
                  onChange={handleInputChange} rows="3"
                  placeholder="Masukkan alamat lengkap Anda"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FFA552] focus:ring-2 focus:ring-[#FFA552]/20 transition-all outline-none bg-gray-50/50 focus:bg-white resize-none"
                />
              </FormField>

              <FormField label="Email (Tidak dapat diubah)" icon={Mail}>
                <input
                  type="email" value={profile.email} disabled
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed outline-none"
                />
              </FormField>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit" disabled={isSaving}
                  className="flex items-center gap-2.5 bg-[#FFA552] hover:bg-[#ff9532] text-white font-bold py-3 px-8 rounded-2xl shadow-lg hover:shadow-xl hover:shadow-orange-200 transition-all disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                >
                  {isSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <><Save size={18} /> Simpan Perubahan</>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Spacer bawah */}
          <div className="h-6" />
        </div>
      </div>
    </div>
  );
};

export default Setting;
