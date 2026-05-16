import Navbar from '../../components/layout/Navbar'

const Terms = () => {
  return (
    <>
      <Navbar />
        <div className="w-full mx-auto p-10">
          <h1 className="text-4xl font-extrabold text-[#ffa552] mb-4">Syarat & Ketentuan</h1>
          <p className="text-[#70451b] mb-8 font-medium">Terakhir diperbarui: 9 Mei 2026</p>
          
          <div className="space-y-8 text-[#70451b] leading-relaxed text-lg">
            
            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">1. Prosedur Administrasi dan Pendataan Calon Adopter</h2>
              <p>
                Bagi calon adopter yang melakukan proses adopsi langsung di toko fisik kami, <strong>tidak diwajibkan</strong> untuk mendaftar atau <em>login</em> ke dalam platform/sistem kami terlebih dahulu. Calon adopter cukup mengisi formulir pendataan diri yang telah disediakan oleh staf di toko. Data yang diserahkan akan dikonfirmasi dan diproses langsung oleh admin kami. Pendataan ini bertujuan untuk verifikasi identitas, pencatatan riwayat adopsi ke dalam sistem, dan memfasilitasi pemantauan kesejahteraan hewan pasca-adopsi.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">2. Kelayakan Adopsi</h2>
              <p>
                Dengan memproses adopsi bersama kami, Anda menyatakan bahwa Anda setidaknya berusia 18 tahun 
                dan memiliki kapasitas hukum untuk menyetujui komitmen perawatan hewan jangka panjang.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">3. Komitmen Perawatan</h2>
              <p>Adopter setuju untuk:</p>
              <ul className="list-disc ml-6 mt-2 space-y-2">
                <li>Memberikan lingkungan tempat tinggal yang aman dan layak.</li>
                <li>Menyediakan makanan berkualitas dan perawatan medis rutin (termasuk namun tidak terbatas pada vaksin & obat cacing).</li>
                <li>Tidak melakukan tindakan kekerasan atau penelantaran dalam bentuk apa pun.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">4. Larangan Penjualan Kembali</h2>
              <p>
                Hewan yang diadopsi melalui toko maupun platform kami dilarang keras untuk dijual kembali, 
                dijadikan objek penelitian, atau diserahkan ke pihak ketiga tanpa pemberitahuan dan persetujuan tertulis dari tim kami.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">5. Pembatalan Adopsi</h2>
              <p>Kami berhak sepenuhnya untuk membatalkan proses adopsi atau menarik kembali hewan jika ditemukan bukti bahwa:</p>
              <ul className="list-disc ml-6 mt-2 space-y-2">
                <li>Informasi pendataan diri yang diberikan adopter (baik melalui formulir fisik di toko maupun data di dalam sistem) tidak benar/palsu.</li>
                <li>Terdapat indikasi pemalsuan data identitas saat proses administrasi.</li>
                <li>Terjadi pelanggaran terhadap standar kesejahteraan hewan yang telah disepakati.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">6. Kebijakan Donasi</h2>
              <p>
                Bagi pihak yang memberikan donasi, wajib menyertakan bukti transfer yang sah. Apabila pihak admin menemukan bahwa bukti donasi yang diberikan tidak valid atau mencurigakan, admin berhak untuk meminta bukti transfer asli (atau mutasi rekening) langsung dari donatur untuk proses verifikasi kebenaran transaksi. Kami berhak sepenuhnya untuk mengembalikan dana donasi tersebut jika bukti transfer terbukti tidak asli atau tidak dapat dipertanggungjawabkan kebenarannya.
              </p>
            </section>
            
          </div>
        </div>
    </>
  )
}

export default Terms