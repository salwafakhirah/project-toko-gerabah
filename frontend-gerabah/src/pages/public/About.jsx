import { useState } from 'react';
import { FiMapPin, FiPhone, FiMail, FiClock, FiSend, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import company from '../../config/company';
import { toast } from 'react-toastify';

export default function About() {
  const [openIndex, setOpenIndex] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const faqs = [
    {
      question: 'Apakah produk gerabah tahan lama?',
      answer: 'Ya, produk gerabah kami dibuat dengan teknik tradisional dan dibakar pada suhu tinggi sehingga kuat dan tahan lama. Namun tetap perlu perawatan yang baik agar tidak mudah pecah.'
    },
    {
      question: 'Bagaimana cara merawat produk gerabah?',
      answer: 'Cuci dengan spons lembut, hindari sabun keras, jangan direndam terlalu lama, dan keringkan dengan lap lembut. Hindari benturan dengan benda keras.'
    },
    {
      question: 'Apakah bisa memesan produk custom?',
      answer: 'Ya, kami menerima pesanan custom untuk desain khusus. Silakan hubungi tim kami untuk diskusi lebih lanjut.'
    },
    {
      question: 'Berapa lama waktu pengiriman?',
      answer: 'Pengiriman Jakarta 2-3 hari, Jawa 3-5 hari, Luar Jawa 5-7 hari. Untuk pengiriman internasional, waktu bervariasi tergantung tujuan.'
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulasi pengiriman pesan
    setTimeout(() => {
      toast.success('Pesan berhasil dikirim');
      setFormData({ name: '', email: '', message: '' });
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl font-serif font-bold mb-4">{company.name}</h1>
            <p className="text-xl text-orange-100">{company.tagline}</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* ==========================================
              ABOUT SECTION
          ========================================== */}
          <section className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-serif font-bold text-gray-800 mb-6 border-b border-gray-200 pb-4">
              Tentang Kami
            </h2>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Sejarah Kami</h3>
                <p className="text-gray-600 leading-relaxed">
                  {company.name} berdiri sejak tahun 2024 dengan misi melestarikan seni gerabah tradisional 
                  Indonesia. Berawal dari sebuah workshop kecil di Kasongan, Yogyakarta, kami kini telah 
                  berkembang menjadi salah satu pusat kerajinan gerabah terkemuka yang menggabungkan 
                  nilai-nilai tradisional dengan sentuhan modern.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Visi</h3>
                  <p className="text-gray-600">
                    Menjadi pusat kerajinan gerabah terdepan yang melestarikan warisan budaya 
                    Nusantara dan dikenal hingga mancanegara.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">Misi</h3>
                  <ul className="text-gray-600 space-y-2 list-disc list-inside">
                    <li>Melestarikan seni gerabah tradisional</li>
                    <li>Memberdayakan pengrajin lokal</li>
                    <li>Menciptakan produk berkualitas tinggi</li>
                    <li>Mengedukasi masyarakat tentang nilai seni gerabah</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* ==========================================
              CONTACT SECTION
          ========================================== */}
          <section className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-serif font-bold text-gray-800 mb-6 border-b border-gray-200 pb-4">
              Hubungi Kami
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Contact Info */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <FiMapPin className="text-orange-600 mt-1 flex-shrink-0" size={20} />
                  <p className="text-gray-600">{company.address}</p>
                </div>
                <div className="flex items-center gap-3">
                  <FiPhone className="text-orange-600 flex-shrink-0" size={20} />
                  <p className="text-gray-600">{company.phone}</p>
                </div>
                <div className="flex items-center gap-3">
                  <FiMail className="text-orange-600 flex-shrink-0" size={20} />
                  <p className="text-gray-600">{company.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <FiClock className="text-orange-600 flex-shrink-0" size={20} />
                  <p className="text-gray-600">{company.openingHours}</p>
                </div>
                
                {/* Map */}
                <div className="mt-6 bg-gray-100 h-48 rounded-lg flex items-center justify-center">
                  <p className="text-gray-400">Google Maps Integration</p>
                </div>
              </div>

              {/* Contact Form */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Kirim Pesan</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <input
                      type="text"
                      placeholder="Nama"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <div>
                    <textarea
                      placeholder="Pesan"
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      rows="4"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <FiSend size={18} />
                    {loading ? 'Mengirim...' : 'Kirim Pesan'}
                  </button>
                </form>
              </div>
            </div>
          </section>

          {/* ==========================================
              FAQ SECTION
          ========================================== */}
          <section className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-serif font-bold text-gray-800 mb-6 border-b border-gray-200 pb-4">
              Pertanyaan Umum (FAQ)
            </h2>
            
            <div className="divide-y divide-gray-200">
              {faqs.map((faq, index) => (
                <div key={index} className="py-4">
                  <button
                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                    className="w-full flex justify-between items-center text-left"
                  >
                    <span className="font-semibold text-gray-800">{faq.question}</span>
                    {openIndex === index ? (
                      <FiChevronUp className="text-orange-600 flex-shrink-0" size={20} />
                    ) : (
                      <FiChevronDown className="text-gray-400 flex-shrink-0" size={20} />
                    )}
                  </button>
                  {openIndex === index && (
                    <div className="mt-3 text-gray-600">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}