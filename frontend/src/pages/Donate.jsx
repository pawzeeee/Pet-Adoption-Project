import Navbar from "../components/layout/Navbar";
import { useState } from "react";
import { Heart, WalletCards, Info, Loader2, UploadCloud } from "lucide-react";
import DonationCompleted from "../components/modal/DonationCompleted";
import AppModal from "../components/modal/AppModal";
import { API_URL } from '../config/config';

const Donate = () => {
  const [amount, setAmount] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bca");

  const [donatorName, setDonatorName] = useState("");
  const [message, setMessage] = useState("");
  const [paymentProof, setPaymentProof] = useState(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successData, setSuccessData] = useState({ amount: 0, donatorName: '' });
  const [appModal, setAppModal] = useState({ isOpen: false, type: 'error', title: '', message: '' });
  const showAppModal = (type, title, message) => setAppModal({ isOpen: true, type, title, message });
  const closeAppModal = () => setAppModal(prev => ({ ...prev, isOpen: false }));

  const presetAmounts = [
    { value: 50000, label: "Rp 50.000", },
    { value: 100000, label: "Rp 100.000", },
    { value: 250000, label: "Rp 250.000", },
  ];

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setPaymentProof(e.target.files[0]);
    }
  };

  const handleDonate = async () => {
    const finalAmount = customAmount ? parseInt(customAmount) : amount;

    // Validasi Front-end
    if (!finalAmount || finalAmount <= 0) {
      showAppModal('warning', 'Nominal Belum Dipilih', 'Pilih atau masukkan nominal donasi terlebih dahulu!');
      return;
    }
    if (!donatorName.trim()) {
      showAppModal('warning', 'Nama Kosong', 'Masukkan nama donatur sebelum melanjutkan.');
      return;
    }
    if (!paymentProof) {
      showAppModal('warning', 'Bukti Transfer Dibutuhkan', 'Mohon unggah bukti transfer sebelum mengirim donasi.');
      return;
    }

    setIsLoading(true);

    try {
      // Karena ada file, kita WAJIB pakai FormData
      const formData = new FormData();
      formData.append("amount", finalAmount);
      formData.append("donator_name", donatorName);
      formData.append("message", message);
      formData.append("payment_proof", paymentProof);
      
      // Jika backend Laravel-mu butuh payment_method disave juga nanti:
      // formData.append("payment_method", paymentMethod);

      // Ambil token dari localStorage/cookies (sesuaikan dengan caramu simpan token login)
      const token = localStorage.getItem("token"); 

      const response = await fetch(`${API_URL}/donations`, {
        method: "POST",
        headers: {
          // Jangan set "Content-Type" secara manual kalau pakai FormData.
          // Browser akan otomatis men-set boundary-nya.
          "Accept": "application/json",
          "Authorization": `Bearer ${token}` // Wajib karena backend butuh $request->user()->id
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        // Simpan data sukses dan tampilkan modal
        setSuccessData({ amount: finalAmount, donatorName });
        setShowSuccessModal(true);
        // Reset form
        setAmount("");
        setCustomAmount("");
        setDonatorName("");
        setMessage("");
        setPaymentProof(null);
        setPaymentMethod("bca");
      } else {
        showAppModal('error', 'Gagal Mengirim', data.message || "Gagal memproses donasi.");
      }
    } catch (error) {
      console.error("Error submitting donation:", error);
      showAppModal('error', 'Kesalahan Server', 'Terjadi kesalahan pada server. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F9F3EA] px-4 py-12 text-[#70451b]">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <img src="/assets/logo2.png" alt="Hewan lucu menatap" className="mx-auto mb-4 h-16" />
            <h1 className="mb-4 text-4xl font-bold uppercase tracking-wide">
              Beri Mereka Harapan
            </h1>
            <p className="mx-auto max-w-2xl text-lg opacity-90">
              Setiap donasi yang kamu berikan akan langsung digunakan untuk makanan, 
              perawatan medis, dan fasilitas tempat tinggal sementara.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-5">
            <div className="flex flex-col justify-center space-y-6 md:col-span-2">
              <img 
                src="/assets/donate-img2.jpg" 
                alt="Hewan diselamatkan" 
                className="h-64 w-full rounded-[30px] object-cover shadow-lg"
              />
              <div className="rounded-[20px] bg-[#FFA552]/10 p-6">
                <h3 className="mb-3 flex items-center gap-2 font-bold text-[#FFA552]">
                  <Info size={20} /> Ke Mana Donasimu Pergi?
                </h3>
                <ul className="space-y-2 text-sm">
                  <li>🐾 40% - Makanan & Nutrisi harian</li>
                  <li>💉 35% - Perawatan medis & Vaksinasi</li>
                  <li>🏡 25% - Pemeliharaan & Operasional Shelter</li>
                </ul>
              </div>
            </div>

            <div className="rounded-[30px] border border-[#FFA552]/20 bg-white p-8 shadow-xl md:col-span-3">
              <h2 className="mb-6 text-2xl font-bold text-[#FFA552]">Lengkapi Donasi</h2>
              
              <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {presetAmounts.map((item) => (
                    <button
                        key={item.value}
                        type="button" // Tambahkan type="button" biar gak ke-trigger submit kalau dibungkus <form>
                        onClick={() => {
                            if (amount === item.value) {
                            // Kalau diklik nominal yang sedang aktif, batalkan pilihannya (unpilih)
                            setAmount("");
                            } else {
                            // Kalau diklik nominal baru, pilih nominal tersebut dan reset input manual
                            setAmount(item.value);
                            setCustomAmount("");
                            }
                        }}
                        className={`flex flex-col items-center justify-center rounded-2xl border-2 p-4 transition-all ${
                            amount === item.value
                            ? "border-[#FFA552] bg-[#FFA552] text-[#F9F3EA]"
                            : "border-[#FFA552]/30 bg-transparent text-[#70451b] hover:border-[#FFA552]"
                        }`}
                        >
                        <span className="font-bold">{item.label}</span>
                        <span className="mt-1 text-xs opacity-80">{item.impact}</span>
                    </button>
                ))}
            </div>

              <div className="mb-6">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#70451b]/50">Rp</span>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setAmount("");
                    }}
                    placeholder="Nominal lain (contoh: 150000)"
                    className="w-full rounded-2xl border-2 border-[#FFA552]/30 bg-[#F9F3EA] px-12 py-3 text-[#70451b] outline-none transition focus:border-[#FFA552]"
                  />
                </div>
              </div>

              {/* Data Diri & Bukti */}
              <div className="mb-6 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold">Nama Donatur</label>
                  <input
                    type="text"
                    value={donatorName}
                    onChange={(e) => setDonatorName(e.target.value)}
                    placeholder="Nama kamu / Hamba Allah"
                    className="w-full rounded-2xl border-2 border-[#FFA552]/30 bg-[#F9F3EA] px-4 py-3 text-[#70451b] outline-none transition focus:border-[#FFA552]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">Pesan Dukungan (Opsional)</label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tulis pesan semangat untuk hewan-hewan..."
                    rows="2"
                    className="w-full rounded-2xl border-2 border-[#FFA552]/30 bg-[#F9F3EA] px-4 py-3 text-[#70451b] outline-none transition focus:border-[#FFA552]"
                  ></textarea>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">Metode Pembayaran</label>
                  <div className="flex items-center gap-3 rounded-2xl border-2 border-[#FFA552]/30 bg-[#F9F3EA] p-3 text-[#70451b]">
                    <WalletCards size={20} className="text-[#FFA552]" />
                    <select 
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full bg-transparent outline-none"
                    >
                      <option value="bca">BCA - 1234567890 a/n MiuMiu</option>
                      <option value="mandiri">Mandiri - 0987654321 a/n MiuMiu</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">Unggah Bukti Transfer</label>
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#FFA552] bg-[#F9F3EA] p-4 text-[#70451b] transition hover:bg-[#FFA552]/10">
                    <UploadCloud size={24} className="mb-2 text-[#FFA552]" />
                    <span className="text-sm">
                      {paymentProof ? paymentProof.name : "Klik untuk pilih gambar bukti transfer"}
                    </span>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                  </label>
                </div>
              </div>

              <button 
                onClick={handleDonate}
                disabled={isLoading}
                className={`flex w-full items-center justify-center gap-2 rounded-full py-4 font-bold tracking-wide text-[#F9F3EA] transition-all ${
                  isLoading ? "cursor-not-allowed bg-gray-400" : "bg-[#FFA552] hover:bg-[#70451b]"
                }`}
              >
                {isLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Heart size={20} fill="currentColor" />
                )}
                {isLoading ? "MEMPROSES..." : "KIRIM DONASI"}
              </button>
            </div>
          </div>
        </div>
      </div>
      {/* Modal Sukses Donasi */}
      <DonationCompleted
        isOpen={showSuccessModal}
        amount={successData.amount}
        donatorName={successData.donatorName}
        onClose={() => setShowSuccessModal(false)}
      />
      {/* Modal Notifikasi / Validasi */}
      <AppModal
        isOpen={appModal.isOpen}
        type={appModal.type}
        title={appModal.title}
        message={appModal.message}
        onClose={closeAppModal}
      />
    </>
  );
};

export default Donate;