import Navbar from '../../components/layout/Navbar'

const Privacy = () => {
  return (
    <>
      <Navbar />
        <div className="w-full mx-auto p-10">
          <h1 className="text-4xl font-extrabold text-[#ffa552] mb-4">Kebijakan Privasi</h1>
          <p className="text-[#70451b] mb-8 font-medium">Terakhir diperbarui: 29 April 2026</p>
          
          <div className="space-y-8 text-[#70451b] leading-relaxed">
            
            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">1. Informasi yang Kami Kumpulkan</h2>
              <p>Kami mengumpulkan dua jenis informasi saat Anda menggunakan layanan kami:</p>
              <div className="bg-[#ffa552]/20 p-4 rounded-lg mt-3 text-black/80">
                <ul className="list-disc ml-5 space-y-2">
                  <li><strong>Informasi yang Anda Berikan Langsung:</strong> Saat Anda melakukan aplikasi adopsi atau membuat akun, kami mengumpulkan data pribadi seperti nama lengkap, alamat email, nomor telepon, alamat domisili, dan detail pekerjaan/kondisi tempat tinggal Anda.</li>
                  <li><strong>Informasi yang Dikumpulkan Otomatis:</strong> Saat Anda mengakses web kami, sistem secara otomatis mencatat data teknis dasar, termasuk alamat IP, jenis browser, dan waktu aktivitas. Data ini digunakan semata-mata untuk menjaga keamanan dan kestabilan sistem.</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">2. Penggunaan Informasi</h2>
              <p>Data yang kami kumpulkan akan digunakan untuk keperluan berikut:</p>
              <div className="bg-[#ffa552]/20 p-4 rounded-lg mt-3 text-black/80">
                <ul className="list-disc ml-5 space-y-2">
                  <li>Mengevaluasi dan memproses aplikasi adopsi hewan Anda.</li>
                  <li>Memverifikasi identitas serta memastikan kelayakan lingkungan tempat tinggal untuk hewan adopsi.</li>
                  <li>Menghubungi Anda terkait pembaruan status aplikasi, jadwal interview, atau mengatur kunjungan.</li>
                  <li>Meningkatkan pengalaman pengguna dan memperbaiki sistem di dalam platform kami.</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">3. Keamanan dan Penyimpanan Data</h2>
              <p>
                Kami menerapkan standar keamanan teknis pada sistem basis data kami untuk melindungi informasi pribadi Anda dari akses, perubahan, atau penghapusan yang tidak sah. Data Anda disimpan secara aman dan <strong>tidak akan pernah dijual</strong> atau dibagikan kepada pihak eksternal untuk tujuan komersial. Data hanya akan diungkapkan jika diwajibkan oleh hukum.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">4. Penggunaan Cookies</h2>
              <p>
                Platform kami menggunakan cookies esensial (file teks kecil yang disimpan di perangkat Anda) untuk memastikan fungsionalitas fitur dasar berjalan dengan baik, seperti mengingat sesi login Anda saat mengisi formulir.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-[#ffa552] mb-3">5. Retensi Data dan Hak Anda</h2>
              <p>Sebagai pengguna, Anda memiliki kendali atas data pribadi Anda:</p>
              <div className="bg-[#ffa552]/20 p-4 rounded-lg mt-3 text-black/80">
                <ul className="list-disc ml-5 space-y-2">
                  <li><strong>Akses dan Koreksi:</strong> Anda berhak meminta salinan data pribadi Anda yang ada di sistem kami dan memperbaiki jika ada ketidaksesuaian.</li>
                  <li><strong>Penghapusan Data:</strong> Anda berhak meminta penghapusan seluruh data pribadi dan akun Anda dari basis data kami jika proses adopsi telah selesai atau dibatalkan.</li>
                  <li><strong>Penyimpanan Berkala:</strong> Jika tidak ada permintaan penghapusan, data aplikasi adopsi yang sudah selesai atau tidak aktif akan kami hapus secara berkala sesuai dengan jadwal pemeliharaan sistem kami.</li>
                </ul>
              </div>
            </section>

          </div>
        </div>
    </>
  )
}

export default Privacy