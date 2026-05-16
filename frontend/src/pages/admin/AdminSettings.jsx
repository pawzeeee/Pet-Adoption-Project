import React, { useState, useEffect, useRef, useCallback } from 'react';
import Dashboard from './Dashboard';
import { Settings, User, Phone, MapPin, Mail, Save, CheckCircle, Camera, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SplashScreen from '../../components/SplashScreen';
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
    if (file && file.type.startsWith('image/')) onFileChange(file);
  }, [onFileChange]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative w-32 h-32 rounded-full cursor-pointer overflow-hidden
          ring-4 transition-all duration-300
          ${isDragging
            ? 'ring-[#F8A055] scale-110 shadow-xl shadow-orange-200'
            : 'ring-gray-100 hover:ring-[#F8A055] hover:shadow-xl hover:shadow-orange-100'}
        `}
      >
        <img
          src={preview || defaultAvatar}
          alt="Profile"
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = defaultAvatar; }}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-all duration-300 flex flex-col items-center justify-center gap-1 opacity-0 hover:opacity-100">
          <Camera className="w-7 h-7 text-white" />
          <span className="text-white text-[10px] font-bold">Ubah Foto</span>
        </div>
        {/* Drag indicator */}
        {isDragging && (
          <div className="absolute inset-0 bg-[#F8A055]/80 flex items-center justify-center">
            <Camera className="w-8 h-8 text-white" />
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="text-xs font-bold text-[#F8A055] hover:text-[#e07b30] transition-colors bg-orange-50 hover:bg-orange-100 px-4 py-1.5 rounded-full"
      >
        Ubah Foto Profil
      </button>
      <p className="text-[10px] text-gray-400">Drag & drop atau klik — PNG, JPG, WEBP (maks. 5MB)</p>
      <input
        ref={inputRef} type="file" accept="image/*"
        onChange={(e) => { const f = e.target.files[0]; if (f) onFileChange(f); }}
        className="hidden"
      />
    </div>
  );
}

/* ─── Main Component ─── */
const AdminSettings = () => {
  const [profile, setProfile] = useState({ name: '', phone: '', address: '', email: '', profile_picture: null });
  const [previewImage, setPreviewImage] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }

      const response = await fetch(`${API_URL}/profile`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
      });

      if (response.ok) {
        const result = await response.json();
        const data = result.data;
        setProfile({ name: data.name || '', phone: data.phone || '', address: data.address || '', email: data.email || '', profile_picture: null });
        if (data.profile_picture) setPreviewImage(data.profile_picture);
      } else if (response.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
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
    setMessage({ type: '', text: '' });

    const token = localStorage.getItem('token');
    const formData = new FormData();
    if (profile.name)            formData.append('name', profile.name);
    if (profile.phone)           formData.append('phone', profile.phone);
    if (profile.address)         formData.append('address', profile.address);
    if (profile.profile_picture) formData.append('profile_picture', profile.profile_picture);

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
        body: formData
      });
      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: 'Profil admin berhasil diperbarui!' });
        const updatedUser = data.data;
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        localStorage.setItem('user', JSON.stringify({ ...currentUser, ...updatedUser }));
        if (updatedUser.profile_picture) setPreviewImage(updatedUser.profile_picture);
        window.dispatchEvent(new Event('userProfileUpdated'));
      } else {
        let errorMessage = data.message || 'Gagal memperbarui profil';
        if (data.errors) errorMessage += ': ' + Object.values(data.errors).flat().join(', ');
        setMessage({ type: 'error', text: errorMessage });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Terjadi kesalahan jaringan' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <SplashScreen />;

  const displayName = profile.name || (profile.email ? profile.email.split('@')[0] : 'Admin');
  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=F8A055&color=fff&size=200`;

  return (
    <Dashboard>
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-[#FFA552] p-3 rounded-xl text-[#f9f3ea] shadow-md">
          <Settings size={24} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-[#70451B]">Pengaturan Profil</h2>
          <p className="text-[#70451B]/70">Kelola informasi pribadi akun administrator</p>
        </div>
      </div>

      <div className="max-w-3xl">
        {/* Alert Message */}
        {message.text && (
          <div className={`mb-6 flex items-center gap-3 px-5 py-4 rounded-2xl border font-medium text-sm
            ${message.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'}`}
          >
            {message.type === 'success'
              ? <CheckCircle size={20} className="text-green-500 shrink-0" />
              : <AlertCircle size={20} className="text-red-500 shrink-0" />}
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">

            {/* Foto Profil Section */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 px-8 py-8 border-b border-orange-100 flex flex-col sm:flex-row items-center gap-8">
              <AvatarUploader
                preview={previewImage}
                defaultAvatar={defaultAvatar}
                onFileChange={handleImageFile}
              />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-2xl font-bold text-gray-800">{displayName}</h3>
                <p className="text-gray-500 text-sm mt-1">{profile.email}</p>
                <span className="inline-block mt-3 px-3 py-1 text-xs font-bold bg-red-100 text-red-600 border border-red-200 rounded-full uppercase tracking-wider">
                  Admin
                </span>
              </div>
            </div>

            {/* Form Fields */}
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <User className="w-4 h-4 text-[#F8A055]" /> Nama Lengkap
                  </label>
                  <input
                    type="text" name="name" value={profile.name}
                    onChange={handleInputChange} placeholder="Nama Admin"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition bg-gray-50 focus:bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <Phone className="w-4 h-4 text-[#F8A055]" /> Nomor Telepon
                  </label>
                  <input
                    type="tel" name="phone" value={profile.phone}
                    onChange={handleInputChange} placeholder="08123..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition bg-gray-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Mail className="w-4 h-4 text-gray-400" /> Email
                  <span className="text-xs text-gray-400 font-normal">(Tidak dapat diubah)</span>
                </label>
                <input
                  type="email" value={profile.email} disabled
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <MapPin className="w-4 h-4 text-[#F8A055]" /> Alamat
                </label>
                <textarea
                  name="address" value={profile.address}
                  onChange={handleInputChange} rows="3"
                  placeholder="Alamat lengkap..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition resize-none bg-gray-50 focus:bg-white"
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-5 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                type="submit" disabled={isSaving}
                className="flex items-center gap-2.5 bg-[#FFA552] hover:bg-[#e08b45] text-[#f9f3ea] font-bold py-3 px-8 rounded-xl shadow-md transition-all disabled:opacity-70 transform hover:-translate-y-0.5 hover:shadow-lg"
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
          </div>
        </form>
      </div>
    </Dashboard>
  );
};

export default AdminSettings;
