import React, { useState, useEffect, useRef, useCallback } from 'react';
import Dashboard from './Dashboard';
import { Book, Plus, Edit2, Trash2, XCircle, PawPrint, ImagePlus, CheckCircle } from 'lucide-react';
import SplashScreen from '../../components/SplashScreen';
import AppModal from '../../components/modal/AppModal';
import { API_URL } from '../../config/config';

/* ─── Komponen Upload Gambar Custom ─── */
function ImageUploader({ preview, onFileChange, label }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragging(false), []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      onFileChange(file);
    }
  }, [onFileChange]);

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) onFileChange(file);
  };

  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
        <ImagePlus size={15} className="text-[#F8A055]" />
        {label}
      </label>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative w-full h-48 rounded-2xl border-2 border-dashed cursor-pointer overflow-hidden
          transition-all duration-300 group
          ${isDragging
            ? 'border-[#F8A055] bg-orange-50 scale-[1.01]'
            : preview
              ? 'border-[#F8A055]/40 hover:border-[#F8A055]'
              : 'border-gray-200 hover:border-[#F8A055] hover:bg-orange-50/50'
          }
        `}
      >
        {preview ? (
          <>
            {/* Preview gambar yang sudah ada */}
            <img
              src={preview}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
            />
            {/* Overlay saat hover */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-100 scale-95">
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-5 py-3 flex items-center gap-2 shadow-lg">
                  <ImagePlus size={18} className="text-[#F8A055]" />
                  <span className="text-sm font-bold text-gray-800">Ganti Foto</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* State kosong / drag area */
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
            <div className={`
              w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300
              ${isDragging ? 'bg-[#F8A055] scale-110' : 'bg-orange-100 group-hover:bg-[#F8A055] group-hover:scale-110'}
            `}>
              <ImagePlus
                size={28}
                className={`transition-colors duration-300 ${isDragging ? 'text-white' : 'text-[#F8A055] group-hover:text-white'}`}
              />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-600 group-hover:text-[#F8A055] transition-colors">
                {isDragging ? 'Lepas untuk upload!' : 'Drag & drop foto atau klik di sini'}
              </p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP — Maks. 5MB</p>
            </div>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
const AdminPets = () => {
  const [pets, setPets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPet, setCurrentPet] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // State untuk AppModal universal
  const [appModal, setAppModal] = useState({ isOpen: false, type: 'info', title: '', message: '' });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });

  const showAppModal = (type, title, message) => setAppModal({ isOpen: true, type, title, message });
  const closeAppModal = () => setAppModal(prev => ({ ...prev, isOpen: false }));
  const openDeleteModal = (id) => setDeleteModal({ isOpen: true, id });
  const closeDeleteModal = () => setDeleteModal({ isOpen: false, id: null });

  const [formData, setFormData] = useState({
    name: '', species: '', breed: '', gender: '', age: '',
    food: '', allergies: '', description: '', image: null
  });
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => { fetchPets(); }, []);

  const fetchPets = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/admin/pets`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setPets(data);
      } else if (response.status === 401) {
        showAppModal('error', 'Sesi Habis', 'Sesi login habis. Silakan login kembali.');
      }
    } catch (error) {
      console.error('Failed to fetch pets', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = (pet = null) => {
    if (pet) {
      setCurrentPet(pet);
      setFormData({
        name: pet.name || '', species: pet.species || '',
        breed: pet.breed || '', gender: pet.gender || '',
        age: pet.age || '',
        food: pet.food || '', allergies: pet.allergies || '',
        description: pet.description || '', image: null
      });
      setImagePreview(pet.image || null);
    } else {
      setCurrentPet(null);
      setFormData({ name: '', species: '', breed: '', gender: '', age: '', food: '', allergies: '', description: '', image: null });
      setImagePreview(null);
    }
    setIsModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  /* Dipanggil oleh ImageUploader */
  const handleImageFile = (file) => {
    setFormData(prev => ({ ...prev, image: file }));
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        showAppModal('error', 'Sesi Habis', 'Sesi login habis. Silakan login kembali.');
        setIsSubmitting(false);
        return;
      }

      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('species', formData.species);
      if (formData.breed)       submitData.append('breed', formData.breed);
      if (formData.gender)      submitData.append('gender', formData.gender);
      if (formData.age)         submitData.append('age', formData.age);
      if (formData.food)        submitData.append('food', formData.food);
      if (formData.allergies)   submitData.append('allergies', formData.allergies);
      if (formData.description) submitData.append('description', formData.description);
      if (formData.image)       submitData.append('image', formData.image);

      let url = `${API_URL}/pets`;
      if (currentPet) {
        url = `${API_URL}/pets/${currentPet.id}`;
        submitData.append('_method', 'PUT');
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
        body: submitData
      });

      if (response.ok) {
        const result = await response.json();
        const savedPet = result.data;
        if (currentPet) {
          setPets(prev => prev.map(p => p.id === savedPet.id ? savedPet : p));
        } else {
          setPets(prev => [savedPet, ...prev]);
        }
        setIsModalOpen(false);
        setImagePreview(null);
        // Tampilkan notif sukses sebentar
        setSuccessMsg(currentPet ? 'Data hewan berhasil diupdate!' : 'Hewan baru berhasil ditambahkan!');
        setTimeout(() => setSuccessMsg(''), 3000);
      } else if (response.status === 401) {
        showAppModal('error', 'Sesi Habis', 'Sesi login habis. Silakan logout dan login kembali.');
      } else {
        const result = await response.json();
        let errorMsg = result.message || 'Gagal menyimpan data hewan';
        if (result.errors) errorMsg += ': ' + Object.values(result.errors).flat().join(', ');
        showAppModal('error', 'Gagal Menyimpan', errorMsg);
      }
    } catch (error) {
      showAppModal('error', 'Kesalahan Jaringan', 'Terjadi kesalahan jaringan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    openDeleteModal(id);
  };

  const confirmDelete = async () => {
    const { id } = deleteModal;
    closeDeleteModal();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/pets/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
      });
      if (response.ok) {
        setPets(pets.filter(pet => pet.id !== id));
        showAppModal('success', 'Berhasil Dihapus', 'Data hewan berhasil dihapus dari sistem.');
      } else if (response.status === 401) {
        showAppModal('error', 'Sesi Habis', 'Sesi login habis. Silakan logout dan login kembali.');
      } else {
        showAppModal('error', 'Gagal Menghapus', 'Gagal menghapus data hewan.');
      }
    } catch (error) {
      showAppModal('error', 'Kesalahan Jaringan', 'Terjadi kesalahan jaringan.');
    }
  };

  if (isLoading) return <SplashScreen />;

  return (
    <Dashboard>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-[#ffa552] p-3 rounded-xl text-white shadow-md">
            <Book size={24} />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-[#70451B]">Katalog Hewan</h2>
            <p className="text-[#70451B]/70">Kelola data hewan yang tersedia untuk diadopsi</p>
          </div>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-[#ffa552] hover:bg-[#e08b45] text-[#f9f3ea] px-5 py-2.5 rounded-xl font-bold shadow-md transition-all transform hover:-translate-y-0.5 hover:shadow-lg"
        >
          <Plus size={20} /> Tambah Hewan
        </button>
      </div>

      {/* Toast sukses */}
      {successMsg && (
        <div className="mb-4 flex items-center gap-3 bg-green-50 border border-green-200 text-green-800 px-5 py-3 rounded-2xl animate-fade-in">
          <CheckCircle size={20} className="text-green-500 shrink-0" />
          <span className="font-medium text-sm">{successMsg}</span>
        </div>
      )}

      {/* Grid Kartu Hewan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {pets.length === 0 ? (
          <div className="col-span-full py-20 text-center text-[#70451B]/70 bg-white rounded-3xl border-2 border-dashed border-gray-200">
            <PawPrint size={52} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium">Belum ada hewan dalam database.</p>
            <button onClick={() => handleOpenModal()} className="mt-4 text-sm text-[#F8A055] font-bold hover:underline">
              + Tambah sekarang
            </button>
          </div>
        ) : (
          pets.map(pet => (
            <div key={pet.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 group flex flex-col">
              {/* Gambar */}
              <div className="relative h-48 bg-gradient-to-br from-orange-50 to-orange-100 overflow-hidden shrink-0">
                {pet.image ? (
                  <img
                    src={pet.image}
                    alt={pet.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => { e.target.onerror = null; e.target.parentElement.innerHTML = `<div class="w-full h-full flex items-center justify-center"><svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='#fdba74' stroke-width='1.5'><circle cx='11' cy='11' r='8'/><path d='m21 21-4.3-4.3'/></svg></div>`; }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PawPrint size={44} className="text-orange-200" />
                  </div>
                )}
                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide backdrop-blur-sm shadow-sm
                  ${pet.status === 'available' ? 'bg-emerald-500/90 text-white' : 'bg-gray-800/80 text-white'}`}>
                  {pet.status}
                </div>
              </div>

              {/* Info */}
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-gray-800 mb-0.5 truncate">{pet.name}</h3>
                <p className="text-sm text-[#F8A055] font-semibold mb-1">
                  {pet.species}{pet.breed ? ` · ${pet.breed}` : ''}
                </p>
                {pet.gender && (
                  <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-2 ${
                    pet.gender === 'male' ? 'bg-blue-100 text-blue-600' : 'bg-pink-100 text-pink-600'
                  }`}>
                    {pet.gender === 'male' ? '♂ Jantan' : '♀ Betina'}
                  </span>
                )}
                <p className="text-sm text-gray-400 line-clamp-2 flex-1">
                  {pet.description || 'Tidak ada deskripsi.'}
                </p>
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => handleOpenModal(pet)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white font-semibold text-sm transition-all"
                  >
                    <Edit2 size={15} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(pet.id)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white font-semibold text-sm transition-all"
                  >
                    <Trash2 size={15} /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ─── Modal Tambah / Edit ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">

            {/* Modal Header */}
            <div className="px-7 py-5 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-orange-50 to-amber-50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-[#F8A055] p-2 rounded-xl text-white">
                  {currentPet ? <Edit2 size={18} /> : <Plus size={18} />}
                </div>
                <h3 className="text-lg font-bold text-gray-800">
                  {currentPet ? 'Edit Data Hewan' : 'Tambah Hewan Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-xl transition"
              >
                <XCircle size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-7 overflow-y-auto flex-1 space-y-6">
              <form id="petForm" onSubmit={handleSubmit}>

                {/* Row 1: Nama + Spesies */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">
                      Nama Hewan <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text" name="name" value={formData.name}
                      onChange={handleChange} required
                      placeholder="Misal: Snowy"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">
                      Spesies <span className="text-red-400">*</span>
                    </label>
                    <select
                      name="species" value={formData.species}
                      onChange={handleChange} required
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition bg-white"
                    >
                      <option value="">Pilih Spesies</option>
                      <option value="Kucing">Kucing</option>
                      <option value="Anjing">Anjing</option>
                    </select>
                  </div>
                </div>

                {/* Row 2: Ras + Gender + Umur */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Ras (Breed)</label>
                    <input
                      type="text" name="breed" value={formData.breed}
                      onChange={handleChange} placeholder="Misal: Persia"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Gender</label>
                    <select
                      name="gender" value={formData.gender}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition bg-white"
                    >
                      <option value="">Pilih Gender</option>
                      <option value="male">♂ Jantan</option>
                      <option value="female">♀ Betina</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Umur (Bulan)</label>
                    <input
                      type="number" name="age" value={formData.age}
                      onChange={handleChange} placeholder="Misal: 12" min="0"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition"
                    />
                  </div>
                </div>

                {/* Deskripsi */}
                <div className="space-y-1.5 mb-5">
                  <label className="text-sm font-semibold text-gray-700">Deskripsi Singkat</label>
                  <textarea
                    name="description" value={formData.description}
                    onChange={handleChange} rows="3"
                    placeholder="Ceritakan kepribadian hewan ini..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition resize-none"
                  />
                </div>

                {/* Row 3: Makanan + Alergi */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Makanan Favorit</label>
                    <input
                      type="text" name="food" value={formData.food}
                      onChange={handleChange} placeholder="Misal: Dry food salmon"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-gray-700">Alergi (jika ada)</label>
                    <input
                      type="text" name="allergies" value={formData.allergies}
                      onChange={handleChange} placeholder="Misal: Ayam"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#F8A055] focus:ring-2 focus:ring-[#F8A055]/20 outline-none transition"
                    />
                  </div>
                </div>

                {/* Upload Gambar Custom */}
                <ImageUploader
                  preview={imagePreview}
                  onFileChange={handleImageFile}
                  label={`Foto Peliharaan${currentPet ? ' (kosongkan jika tidak diganti)' : ''}`}
                />

              </form>
            </div>

            {/* Modal Footer */}
            <div className="px-7 py-5 border-t border-gray-100 flex justify-end gap-3 shrink-0 bg-gray-50/50">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2.5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition"
              >
                Batal
              </button>
              <button
                type="submit"
                form="petForm"
                disabled={isSubmitting}
                className="px-8 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#F8A055] to-[#e07b30] hover:from-[#e08b45] hover:to-[#c96a20] disabled:opacity-70 shadow-md transition-all transform hover:-translate-y-0.5 hover:shadow-lg flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <><CheckCircle size={18} /> Simpan Data</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Konfirmasi Hapus Hewan */}
      <AppModal
        isOpen={deleteModal.isOpen}
        type="confirm"
        title="Hapus Hewan?"
        message="Apakah Anda yakin ingin menghapus data hewan ini secara permanen? Tindakan ini tidak dapat dibatalkan."
        confirmText="Ya, Hapus"
        cancelText="Batal"
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
      />

      {/* Modal Notifikasi */}
      <AppModal
        isOpen={appModal.isOpen}
        type={appModal.type}
        title={appModal.title}
        message={appModal.message}
        onClose={closeAppModal}
      />
    </Dashboard>
  );
};

export default AdminPets;
