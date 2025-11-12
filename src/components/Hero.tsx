export default function Hero() {
  return (
    <section className="bg-gradient-to-r from-indigo-50 to-white py-12 px-6 rounded-md shadow-sm mb-8">
      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6 items-center">
        <div>
          <h1 className="text-3xl font-bold mb-3">Pesan tiket bioskop dengan cepat</h1>
          <p className="text-gray-600 mb-4">Pilih studio, pilih kursi, dapatkan QR — tunjukkan saat masuk.</p>
        </div>

        <div className="hidden md:flex justify-end">
          <div className="w-64 h-40 bg-white rounded-lg shadow flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl font-bold">🎬</div>
              <div className="text-sm text-gray-500 mt-2">Find your seat</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
