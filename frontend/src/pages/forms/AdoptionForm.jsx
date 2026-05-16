import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, Phone, MapPin, Heart, CheckCircle, User, Upload, Info } from 'lucide-react';
import SplashScreen from '../../components/SplashScreen';
import { API_URL } from '../../config/config';

/**
 * Hitung biaya adopsi berdasarkan umur hewan (dalam bulan).
 * Semakin muda → lebih mahal (lebih banyak vaksin & perawatan).
 * Sudah termasuk: vaksin dasar + makanan awal.
 */
const hitungBiayaAdopsi = (ageInMonths) => {
  const age = parseInt(ageInMonths) || 0;
  if (age === 0 || age <= 3) {
    // Bayi (0-3 bulan): butuh vaksin lengkap + perawatan intensif
    return { biaya: 250000, label: "Bayi (≤ 3 bln)", keterangan: "Vaksin lengkap + susu bayi + perawatan intensif" };
  } else if (age <= 12) {
    // Kitten/Puppy (4-12 bulan): vaksin lanjutan + makanan khusus
    return { biaya: 175000, label: "Kitten/Puppy (4-12 bln)", keterangan: "Vaksin lanjutan + makanan khusus" };
  } else if (age <= 36) {
    // Young (1-3 tahun): vaksin booster + makanan standar
    return { biaya: 150000, label: "Dewasa Muda (1-3 thn)", keterangan: "Vaksin booster + makanan standar" };
  } else if (age <= 96) {
    // Adult (3-8 tahun): cek kesehatan + makanan
    return { biaya: 100000, label: "Dewasa (3-8 thn)", keterangan: "Cek kesehatan + makanan" };
  } else {
    // Senior (>8 tahun): lebih terjangkau untuk mendorong adopsi
    return { biaya: 75000, label: "Senior (> 8 thn)", keterangan: "Cek kesehatan ringan + makanan" };
  }
};

const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(angka);

const AdoptionForm = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    reason: '',
    paymentProof: null,
  });
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const pet = location.state?.pet;

  // Redirect jika tidak ada data hewan
  useEffect(() => {
    if (!pet) navigate('/catalog');
  }, [pet, navigate]);

  // Auto-fill dari profil user yang sedang login
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setIsLoadingProfile(false);
      return;
    }

    fetch(`${API_URL}/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    })
      .then((res) => res.ok ? res.json() : null)
      .then((result) => {
        if (result?.data) {
          const user = result.data;
          setFormData((prev) => ({
            ...prev,
            name:    user.name    || prev.name,
            phone:   user.phone   || prev.phone,
            address: user.address || prev.address,
          }));
        }
      })
      .catch(() => {/* silent — user bisa isi manual */})
      .finally(() => setIsLoadingProfile(false));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, paymentProof: e.target.files[0] });
  };

  const handleNext = () => {
    if (!formData.name || !formData.phone || !formData.address) {
      setError('Harap isi Nama, Nomor WhatsApp, dan Alamat Lengkap.');
      return;
    }
    setError('');
    if (step < 3) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }

      const submitData = new FormData();
      submitData.append('pet_id', pet.id);
      submitData.append('adopter_name', formData.name);
      submitData.append('phone_number', formData.phone);
      submitData.append('address', formData.address);
      if (formData.reason)      submitData.append('reason', formData.reason);
      if (formData.paymentProof) submitData.append('payment_proof', formData.paymentProof);

      const response = await fetch(`${API_URL}/adoptions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
        body: submitData,
      });

      const result = await response.json();
      if (response.ok) {
        setStep(3);
      } else {
        setError(result.message || 'Gagal mengirim pengajuan adopsi.');
      }
    } catch {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!pet) return null;
  // Tampilkan SplashScreen saat masih fetch profil
  if (isLoadingProfile) return <SplashScreen />;

  const biayaInfo = hitungBiayaAdopsi(pet.age);

  const renderTopBar = () => {
    const phaseText = step === 1 ? 'Langkah 1' : step === 2 ? 'Langkah 2' : 'Selesai';
    return (
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-[#70451b]/20">
        <h1 className="text-sm font-medium text-[#70451b]">Checkout Adopsi Hewan</h1>
        <div className="flex space-x-12 text-sm text-[#70451b]">
          <div className="text-sm flex flex-col items-center">
            <span className="font-light">HEWAN</span>
            <span className="font-normal">{pet.name}</span>
          </div>
          <div className="text-sm flex flex-col items-center">
            <span className="font-light">BIAYA</span>
            <span className="font-normal">{formatRupiah(biayaInfo.biaya)}</span>
          </div>
          <div className="text-sm flex flex-col items-center">
            <span className="font-light">TAHAP</span>
            <span className="font-normal">{phaseText}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderFormFields = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2 mb-8">
        <p className="text-xs text-[#70451b]">Langkah 1 dari 2</p>
        <div className="flex justify-center items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-[#ffa522]" />
          <div className="w-full h-1 bg-[#eee6cb]" />
          <div className="w-3 h-3 rounded-full bg-[#eee6cb]" />
        </div>
      </div>

      {error && (
        <div className="text-red-500 text-sm text-center bg-red-100 border border-red-200 p-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Nama */}
        <div className="space-y-1.5">
          <label className="text-sm font-light text-[#70451b]">Nama Lengkap</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center">
              <User className="w-5 h-5 text-[#ffa522]" />
            </span>
            <input
              type="text" name="name" value={formData.name} required
              onChange={handleChange}
              className="w-full px-12 py-3 rounded-xl border border-[#70451b] bg-[#F9F3EA] focus:ring-1 focus:ring-[#ffa522] focus:border-[#ffa522] text-sm text-[#70451b] placeholder:text-[#70451b]/80 placeholder:font-light outline-none transition"
              placeholder="Masukkan nama lengkap Anda"
            />
          </div>
        </div>

        {/* No WhatsApp */}
        <div className="space-y-1.5">
          <label className="text-sm font-light text-[#70451b]">Nomor WhatsApp</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center">
              <Phone className="w-5 h-5 text-[#ffa522]" />
            </span>
            <input
              type="tel" name="phone" value={formData.phone} required
              onChange={handleChange}
              className="w-full px-12 py-3 rounded-xl border border-[#70451b] bg-[#F9F3EA] focus:ring-1 focus:ring-[#ffa522] focus:border-[#ffa522] text-sm text-[#70451b] placeholder:text-[#70451b]/80 placeholder:font-light outline-none transition"
              placeholder="0812-XXXX-XXXX"
            />
          </div>
        </div>

        {/* Alamat */}
        <div className="space-y-1.5">
          <label className="text-sm font-light text-[#70451b]">Alamat Lengkap</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center">
              <MapPin className="w-5 h-5 text-[#ffa522]" />
            </span>
            <input
              type="text" name="address" value={formData.address} required
              onChange={handleChange}
              className="w-full px-12 py-3 rounded-xl border border-[#70451b] bg-[#F9F3EA] focus:ring-1 focus:ring-[#ffa522] focus:border-[#ffa522] text-sm text-[#70451b] placeholder:text-[#70451b]/80 placeholder:font-light outline-none transition"
              placeholder="Jl. Melati No. 123..."
            />
          </div>
        </div>

        {/* Alasan */}
        <div className="space-y-1.5">
          <label className="text-sm font-light text-[#70451b]">Alasan Mengadopsi (Opsional)</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center">
              <Heart className="w-5 h-5 text-[#ffa522]" />
            </span>
            <input
              type="text" name="reason" value={formData.reason}
              onChange={handleChange}
              className="w-full px-12 py-3 rounded-xl border border-[#70451b] bg-[#F9F3EA] focus:ring-1 focus:ring-[#ffa522] focus:border-[#ffa522] text-sm text-[#70451b] placeholder:text-[#70451b]/80 placeholder:font-light outline-none transition"
              placeholder="Ingin memberikan rumah..."
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleNext}
        className="w-full mt-10 bg-[#ffa522] hover:bg-[#ff972f] text-white text-sm font-bold tracking-wide py-4 rounded-xl shadow-lg transition-all transform active:scale-[0.98]"
      >
        Selanjutnya ke Pembayaran
      </button>
    </div>
  );

  const renderPaymentFields = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2 mb-8">
        <p className="text-xs text-[#70451b]">Langkah 2 dari 2</p>
        <div className="flex justify-center items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-[#eee6cb]" />
          <div className="w-full h-1 bg-[#ffa522]" />
          <div className="w-3 h-3 rounded-full bg-[#ffa552]" />
        </div>
      </div>

      {error && (
        <div className="text-red-500 text-sm text-center bg-red-100 border border-red-200 p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Ringkasan biaya */}
      <div className="bg-[#F9F3EA] p-5 rounded-xl border border-[#70451b]/30 shadow-sm space-y-2 text-sm text-[#70451b]">
        <div className="flex justify-between items-center">
          <span className="font-light">Adopsi</span>
          <span className="font-bold text-[#ffa552] text-base">{pet.name}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-light">Kategori Umur</span>
          <span className="font-medium">{biayaInfo.label}</span>
        </div>
        <div className="flex justify-between items-center border-t border-[#70451b]/10 pt-2 mt-1">
          <span className="font-semibold">Total Biaya</span>
          <span className="font-black text-lg text-[#ffa552]">{formatRupiah(biayaInfo.biaya)}</span>
        </div>
      </div>

      {/* Info biaya sudah termasuk apa */}
      <div className="flex items-start gap-3 bg-[#ffa552]/10 border border-[#ffa552]/30 rounded-xl p-4">
        <Info className="w-5 h-5 text-[#ffa552] shrink-0 mt-0.5" />
        <div className="text-xs text-[#70451b] space-y-1">
          <p className="font-semibold text-sm">Biaya sudah termasuk:</p>
          <p className="font-light">{biayaInfo.keterangan}</p>
          <p className="font-light">Biaya disesuaikan dengan kategori umur hewan untuk meringankan proses adopsi.</p>
        </div>
      </div>

      {/* Info rekening */}
      <div className="space-y-3 bg-[#ffa552]/10 p-5 rounded-xl border border-[#ffa552]/30">
        <p className="text-sm text-[#70451b] font-light">Transfer ke rekening berikut:</p>
        <p className="text-lg text-[#70451b] font-black tracking-wider">BCA - 1234567890</p>
        <p className="text-lg text-[#70451b] font-black tracking-wider">Mandiri - 0987654321</p>
        <p className="text-xs text-[#70451b] font-medium">a.n MiuMiu Shop</p>
      </div>

      {/* Upload bukti */}
      <label className="relative border-2 border-dashed border-[#ffa552] rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-[#ffa552]/5 transition group bg-white">
        <Upload className="w-10 h-10 text-[#ffa552] mb-3 group-hover:-translate-y-1 transition-transform" />
        <span className="text-sm font-medium text-[#70451b] text-center">
          {formData.paymentProof ? formData.paymentProof.name : 'Klik untuk Upload Bukti Transfer (Opsional)'}
        </span>
        <input type="file" name="paymentProof" accept="image/*" onChange={handleFileChange} className="hidden" />
      </label>

      <div className="flex space-x-4 mt-10">
        <button
          type="button"
          onClick={handlePrev}
          className="w-1/3 bg-[#F9F3EA] hover:bg-[#eee6cb] border border-[#70451b]/20 text-[#70451b] text-sm font-bold py-4 rounded-xl transition shadow-sm"
        >
          Kembali
        </button>
        <button
          type="submit"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-2/3 bg-[#ffa552] hover:bg-[#ff972f] disabled:opacity-70 text-[#f9f3ea] text-sm font-bold tracking-wide py-4 rounded-xl shadow-lg transition transform active:scale-[0.98] flex items-center justify-center"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : 'Kirim Pengajuan'}
        </button>
      </div>
    </div>
  );

  const renderSuccessPage = () => (
    <div className="flex flex-col items-center text-center space-y-6 py-8">
      <div className="w-24 h-24 rounded-full border-4 border-[#ffa552] flex items-center justify-center bg-green-50 shadow-inner">
        <CheckCircle className="w-14 h-14 text-green-500" />
      </div>
      <h2 className="text-2xl font-black text-[#70451b] uppercase tracking-wide">Terima Kasih!</h2>
      <p className="text-base text-[#70451b] font-light max-w-xs">
        Pengajuan adopsi <span className="font-bold text-[#ffa552]">{pet.name}</span> berhasil dikirim dan sedang diproses.
      </p>
      <Link
        to="/unotifications"
        className="w-full mt-10 bg-[#ffa552] hover:bg-[#ff972f] text-[#f9f3ea] text-sm font-bold uppercase tracking-widest py-4 rounded-xl shadow-lg transition-all transform active:scale-[0.98] inline-block"
      >
        Lihat Status Adopsi
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen p-6 sm:p-12 lg:p-24 bg-[#F9F3EA] relative">
      <Link to={`/pets/${pet.id}`} className="absolute top-6 left-6 md:top-10 md:left-10 z-10 flex items-center gap-2 text-[#70451b] hover:text-[#ffa552] font-semibold transition group">
        <div className="bg-white p-2 rounded-full shadow-md group-hover:shadow-lg transition">
          <ChevronLeft className="w-5 h-5" />
        </div>
      </Link>

      <div className="mx-auto bg-white p-8 md:p-12 rounded-[30px] border border-[#70451b]/10 shadow-2xl max-w-2xl relative mt-16 md:mt-0">
        {renderTopBar()}
        <form onSubmit={handleSubmit} className="space-y-6">
          {step === 1 && renderFormFields()}
          {step === 2 && renderPaymentFields()}
          {step === 3 && renderSuccessPage()}
        </form>
      </div>
    </div>
  );
};

export default AdoptionForm;