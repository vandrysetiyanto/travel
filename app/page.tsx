import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import db from '@/lib/db';
import { formatRupiah } from '@/lib/utils';
import { ShieldCheck, Clock, Plane, ArrowRight, Building, Sparkles, Star, Search, MapPin, Users, Award, Calendar } from 'lucide-react';
import { COMPANY_CONFIG } from '@/lib/config';

export const revalidate = 30;

export default function HomePage() {
  const partners = db.prepare('SELECT * FROM partners WHERE is_active = 1').all() as any[];
  const packages = db.prepare('SELECT * FROM packages WHERE is_active = 1 ORDER BY price ASC LIMIT 3').all() as any[];
  const batches = db.prepare(`
    SELECT b.*, 
      (SELECT COUNT(*) FROM transactions t WHERE t.batch_id = b.id AND t.status != 'CANCELLED') as filled_quota
    FROM batches b 
    WHERE b.status = 'OPEN'
  `).all() as any[];

  const approvedTestimonials = db.prepare('SELECT * FROM testimonials WHERE status = \'APPROVED\' ORDER BY id DESC LIMIT 2').all() as any[];

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F7F6] text-[#111916] selection:bg-[#F5B81C] selection:text-[#111916]">
      <Navbar />

      {/* 1. DARK HERO + FLOATING SEARCH */}
      <section className="relative bg-[#0D1512] text-white pt-16 pb-28 px-4 sm:px-6 lg:px-8 overflow-hidden bg-cover bg-center" style={{ backgroundImage: "linear-gradient(to bottom, rgba(13,21,18,0.92), rgba(13,21,18,0.96)), url('/images/kaaba-night.jpg')" }}>
        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-emerald-400 text-xs font-bold tracking-wide backdrop-blur-md">
            <ShieldCheck className="w-4 h-4 text-[#F5B81C]" />
            <span>Izin Resmi PPIU Kemenag RI • Pasti Berangkat</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1]">
            Wujudkan Niat Suci Anda,<br />
            <span className="text-[#F5B81C]">Ibadah Khusyuk & Terencana.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Penyelenggaraan umroh amanah dengan hotel bintang di pelataran Masjidil Haram, penerbangan langsung tanpa transit, dan bimbingan ibadah berpengalaman.
          </p>

          {/* Dual CTA */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/packages"
              className="bg-[#F5B81C] hover:bg-[#b0d828] text-[#111916] font-extrabold px-8 py-4 rounded-full text-sm transition shadow-lg flex items-center gap-2 group"
            >
              <span>Pilih Paket Ibadah</span>
              <ArrowRight className="w-4 h-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/track"
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-8 py-4 rounded-full text-sm transition backdrop-blur-md border border-white/20"
            >
              Lacak Status Tagihan
            </Link>
          </div>
        </div>

        {/* Floating Search Card */}
        <div className="max-w-4xl mx-auto mt-14 relative z-20 px-4">
          <div className="bg-white rounded-[20px] p-6 sm:p-8 shadow-2xl border border-slate-200 text-[#111916]">
            <form action="/packages" method="GET" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase">Bulan Keberangkatan</label>
                <select name="month" className="w-full bg-[#F6F7F6] border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-800 outline-none">
                  <option value="">Semua Bulan</option>
                  <option value="12">Desember 2026</option>
                  <option value="01">Januari 2027</option>
                  <option value="02">Februari 2027</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase">Durasi Hari</label>
                <select name="duration" className="w-full bg-[#F6F7F6] border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-800 outline-none">
                  <option value="">Semua Durasi</option>
                  <option value="9">9 Hari</option>
                  <option value="12">12 Hari</option>
                  <option value="15">15 Hari</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase">Kategori Paket</label>
                <select name="category" className="w-full bg-[#F6F7F6] border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold text-slate-800 outline-none">
                  <option value="">Reguler & VIP</option>
                  <option value="Reguler">Reguler Berkah</option>
                  <option value="VIP">VIP Bintang 5</option>
                </select>
              </div>

              <div className="pt-5 sm:pt-0">
                <button
                  type="submit"
                  className="w-full bg-[#111916] hover:bg-black text-[#F5B81C] font-extrabold py-3.5 rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#F5B81C]" />
                  <span>Cari Paket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. MITRA & TRUST SPLIT */}
      <section className="bg-white py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
        <div className="max-w-6xl mx-auto space-y-16">
          {/* Running Marquee Partner Logos */}
          <div className="space-y-4 overflow-hidden">
            <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest text-center">Didukung Maskapai & Perbankan Nasional</p>
            <div className="w-full overflow-hidden relative py-2 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-20 before:bg-gradient-to-r before:from-white before:to-transparent before:z-10 after:absolute after:right-0 after:top-0 after:bottom-0 after:w-20 after:bg-gradient-to-l after:from-white after:to-transparent after:z-10">
              <div className="animate-marquee flex items-center gap-16">
                {[...partners, ...partners, ...partners].map((p, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-slate-700 font-extrabold tracking-wider text-sm sm:text-base uppercase whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full bg-[#F5B81C]"></span>
                    <span>{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2 Columns Trust Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column: Photo with Badge */}
            <div className="relative">
              <div className="relative rounded-[20px] overflow-hidden shadow-2xl bg-slate-900 aspect-[4/3]">
                <img
                  src="/images/kaaba-day.jpg"
                  alt="Jamaah Umroh"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
              </div>
              <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-md rounded-[20px] px-6 py-4 shadow-xl border border-slate-200 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#F5B81C] text-[#111916] flex items-center justify-center font-black text-lg">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-lg font-black text-slate-900">1.500+ Jamaah</p>
                  <p className="text-xs text-slate-500 font-medium">Terlayani Berangkat Amanah</p>
                </div>
              </div>
            </div>

            {/* Right Column: Summary & Rating */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <Award className="w-4 h-4 text-emerald-600" />
                <span>Komitmen Amanah & Profesional</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Setiap Perjalanan Adalah Amanah Suci yang Kami Jaga Sepenuh Hati.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Kami memahami betapa berharganya perjalanan ibadah Anda. Dari pengurusan dokumen, visa, manasik, hingga pendampingan muthawif berpengalaman di Tanah Suci, semua disiapkan dengan standar pelayanan tertinggi.
              </p>

              {/* Rating Card */}
              <div className="pt-2 flex items-center gap-6">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-extrabold text-slate-900">4.9 / 5.0 Rating Kepuasan Jamaah</p>
                  <p className="text-xs text-slate-500">Berdasarkan ulasan langsung alumni umroh</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. KATALOG PAKET (3 KOLOM SERAGAM) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3.5 py-1 rounded-full">Pilihan Paket Terbaik</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Katalog Paket Umroh Transparan</h2>
          <p className="text-sm text-slate-600">Pilih paket perjalanan ibadah sesuai kebutuhan Anda dengan fasilitas lengkap dan harga pasti.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {packages.map((pkg) => {
            const isVip = pkg.category?.toLowerCase().includes('vip') || pkg.price > 35000000;
            return (
              <div
                key={pkg.id}
                className={`rounded-[20px] border p-8 transition flex flex-col justify-between ${
                  isVip
                    ? 'bg-gradient-to-b from-white via-amber-50/20 to-white border-amber-300 shadow-xl ring-2 ring-amber-200/50 card-luxury-hover animate-fade-in'
                    : 'bg-white border-[#E5E7EB] shadow-xs card-luxury-hover animate-fade-in'
                }`}
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-slate-600 uppercase tracking-wider px-3 py-1 rounded-full bg-slate-100">
                      {pkg.category}
                    </span>
                    {isVip && (
                      <span className="text-[11px] font-extrabold text-amber-800 bg-amber-100 px-3 py-1 rounded-full inline-flex items-center gap-1 shadow-2xs">
                        <Sparkles className="w-3.5 h-3.5" /> Eksklusif VIP
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-slate-900 text-lg leading-snug">{pkg.name}</h3>
                    <div className="mt-3 flex items-baseline gap-1.5">
                      <span className="text-3xl font-black text-slate-900 tracking-tight">{formatRupiah(pkg.price)}</span>
                      <span className="text-xs text-slate-400 font-medium">/ pax</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3 text-xs text-slate-600 font-medium">
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Durasi: <b className="text-slate-900">{pkg.duration_days} Hari</b></span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Plane className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Maskapai: <b className="text-slate-900 capitalize">{pkg.airline}</b></span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Building className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">Hotel: <b className="text-slate-900 capitalize">{pkg.hotel_makkah?.split('(')[0]}</b></span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-100">
                  <Link
                    href={`/register?package_id=${pkg.id}`}
                    className={`w-full text-center font-extrabold py-3.5 rounded-full text-xs transition shadow-sm block ${
                      isVip
                        ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/20'
                        : 'bg-[#111916] hover:bg-black text-[#F5B81C]'
                    }`}
                  >
                    Daftar Paket Ini
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. KEUNGGULAN KAMI (DARK SECTION) */}
      <section className="bg-[#0D1512] text-white py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-extrabold text-[#F5B81C] uppercase tracking-widest bg-white/10 px-3.5 py-1 rounded-full">Mengapa Memilih Kami</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Standar Pelayanan Ibadah Terbaik</h2>
            <p className="text-sm text-slate-300">Dedikasi penuh untuk memastikan kekhusyukan dan kenyamanan Anda di Tanah Suci.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#16201C] border border-white/10 rounded-[20px] p-8 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F5B81C]/10 text-[#F5B81C] flex items-center justify-center font-black">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-white text-base">Izin Resmi Kemenag</h3>
              <p className="text-xs text-slate-400 leading-relaxed">PPIU berlisensi resmi dengan legalitas transparan dan amanah.</p>
            </div>

            <div className="bg-[#16201C] border border-white/10 rounded-[20px] p-8 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F5B81C]/10 text-[#F5B81C] flex items-center justify-center font-black">
                <Plane className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-white text-base">Direct Flight</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Penerbangan langsung tanpa transit bersama maskapai kelas dunia.</p>
            </div>

            <div className="bg-[#16201C] border border-white/10 rounded-[20px] p-8 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F5B81C]/10 text-[#F5B81C] flex items-center justify-center font-black">
                <Building className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-white text-base">Hotel Dekat Haram</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Akomodasi berjarak 1-3 menit jalan kaki dari pelataran Masjidil Haram.</p>
            </div>

            <div className="bg-[#16201C] border border-white/10 rounded-[20px] p-8 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F5B81C]/10 text-[#F5B81C] flex items-center justify-center font-black">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-extrabold text-white text-base">Bimbingan Sunnah</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Didampingi muthawif berpengalaman mendalami manasik sesuai sunnah.</p>
            </div>
          </div>
        </div>
      </section>

      {/* GALERI TANAH SUCI (MAKKAH & MADINAH) */}
      <section className="bg-white py-24 px-4 sm:px-6 lg:px-8 border-t border-slate-200">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3.5 py-1 rounded-full">Galeri Tanah Suci</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Suasana Makkah & Madinah</h2>
            <p className="text-sm text-slate-600">Gambaran nyata keindahan dan kekhusyukan tempat beribadah di Dua Kota Suci.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Makkah Haram */}
            <div className="group relative rounded-[20px] overflow-hidden shadow-xl aspect-[4/3] bg-slate-900">
              <img src="/images/makkah-haram.jpg" alt="Masjidil Haram Makkah" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
                <div className="text-white space-y-1">
                  <span className="text-[10px] font-bold text-[#F5B81C] uppercase tracking-wider">Makkah Al-Mukarramah</span>
                  <h4 className="font-black text-base">Masjidil Haram & Suasana Tawaf</h4>
                </div>
              </div>
            </div>

            {/* Medina Nabawi */}
            <div className="group relative rounded-[20px] overflow-hidden shadow-xl aspect-[4/3] bg-slate-900">
              <img src="/images/medina-nabawi.jpg" alt="Masjid Nabawi Madinah" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
                <div className="text-white space-y-1">
                  <span className="text-[10px] font-bold text-[#F5B81C] uppercase tracking-wider">Madinah Al-Munawwarah</span>
                  <h4 className="font-black text-base">Halaman Payung Raudhah Masjid Nabawi</h4>
                </div>
              </div>
            </div>

            {/* Makkah Skyscrapers */}
            <div className="group relative rounded-[20px] overflow-hidden shadow-xl aspect-[4/3] bg-slate-900">
              <img src="/images/makkah-skyscrapers.jpg" alt="Akomodasi Makkah" className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6">
                <div className="text-white space-y-1">
                  <span className="text-[10px] font-bold text-[#F5B81C] uppercase tracking-wider">Akomodasi Strategis</span>
                  <h4 className="font-black text-base">Kawasan Hotel Dekat Pelataran Haram</h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TESTIMONI (3 KOLOM HIBRIDA) */}
      {approvedTestimonials.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3.5 py-1 rounded-full">Testimoni Jamaah</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Kesan Nyata Perjalanan Suci</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            {/* Review 1 */}
            <div className="bg-white rounded-[20px] border border-[#E5E7EB] p-8 shadow-xs flex flex-col justify-between space-y-6">
              <div className="flex text-amber-400 gap-1">
                {[...Array(approvedTestimonials[0]?.rating || 5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-slate-700 italic leading-relaxed">&ldquo;{approvedTestimonials[0]?.comment}&rdquo;</p>
              <div>
                <p className="font-extrabold text-slate-900 text-sm">{approvedTestimonials[0]?.pilgrim_name}</p>
                <p className="text-xs text-slate-400">{approvedTestimonials[0]?.city} • {approvedTestimonials[0]?.package_name}</p>
              </div>
            </div>

            {/* Center Photo Documentation */}
            <div className="relative rounded-[20px] overflow-hidden shadow-2xl aspect-[4/5] bg-slate-900">
              <img
                src="https://images.unsplash.com/photo-1564769625865-9042b590e004?auto=format&fit=crop&w=800&q=80"
                alt="Dokumentasi Jamaah"
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-6">
                <div className="text-white space-y-1">
                  <p className="font-black text-base">Keluarga Besar Jamaah Umroh</p>
                  <p className="text-xs text-slate-300">Keberangkatan Musim Umroh Bersama Al-Barakah</p>
                </div>
              </div>
            </div>

            {/* Review 2 or fallback */}
            <div className="bg-white rounded-[20px] border border-[#E5E7EB] p-8 shadow-xs flex flex-col justify-between space-y-6">
              <div className="flex text-amber-400 gap-1">
                {[...Array(approvedTestimonials[1]?.rating || approvedTestimonials[0]?.rating || 5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-slate-700 italic leading-relaxed">&ldquo;{approvedTestimonials[1]?.comment || 'Pelayanan sangat profesional, hotel dekat Masjidil Haram, dan muthawif sangat membimbing ibadah dengan sabar.'}&rdquo;</p>
              <div>
                <p className="font-extrabold text-slate-900 text-sm">{approvedTestimonials[1]?.pilgrim_name || 'Hj. Siti Aminah'}</p>
                <p className="text-xs text-slate-400">{approvedTestimonials[1]?.city || 'Bandung'} • {approvedTestimonials[1]?.package_name || 'Umroh VIP Bintang 5'}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. FAQ (2 KOLOM) */}
      <section className="bg-white py-24 px-4 sm:px-6 lg:px-8 border-t border-slate-200">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Column: Vertical photo */}
          <div className="relative rounded-[20px] overflow-hidden shadow-xl aspect-[3/4] bg-slate-900">
            <img
              src="/images/kaaba-close.jpg"
              alt="Jamaah Berdoa"
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-8">
              <div className="text-white space-y-2">
                <h3 className="text-2xl font-black">Pusat Informasi & Tanya Jawab</h3>
                <p className="text-xs text-slate-300">Segala hal yang perlu Anda ketahui sebelum merencanakan keberangkatan umroh.</p>
              </div>
            </div>
          </div>

          {/* Right Column: Dark Accordion */}
          <div className="space-y-4">
            <div className="bg-[#0D1512] text-white rounded-[20px] p-6 shadow-md border border-white/10 space-y-2">
              <h3 className="font-extrabold text-sm text-[#F5B81C]">Bagaimana cara mendaftar dan memilih jadwal keberangkatan?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Anda dapat memilih paket di katalog, lalu klik "Daftar Paket Ini" untuk mengisi data diri jamaah. Sistem akan mencatat pemesanan dan memberikan kode booking instan.
              </p>
            </div>

            <div className="bg-[#0D1512] text-white rounded-[20px] p-6 shadow-md border border-white/10 space-y-2">
              <h3 className="font-extrabold text-sm text-[#F5B81C]">Apakah pembayaran DP dan pelunasan dapat dicicil?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ya, jamaah dapat melakukan pembayaran awal (DP) sesuai ketentuan paket, dan sisa pelunasan dapat dicicil bertahap sebelum batas akhir manifest keberangkatan.
              </p>
            </div>

            <div className="bg-[#0D1512] text-white rounded-[20px] p-6 shadow-md border border-white/10 space-y-2">
              <h3 className="font-extrabold text-sm text-[#F5B81C]">Apakah harga paket sudah termasuk tiket pesawat dan visa?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Semua harga paket bersifat transparan dan sudah mencakup tiket pesawat PP (direct flight), hotel berbintang, konsumsi 3x sehari, visa umroh, serta bimbingan muthawif.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA BANNER */}
      <section className="bg-[#F5B81C] py-16 px-4 sm:px-6 lg:px-8 text-center text-[#111916]">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">Siap Melangkah Menuju Baitullah?</h2>
          <p className="text-sm font-medium text-slate-800 max-w-xl mx-auto leading-relaxed">
            Konsultasikan rencana ibadah umroh Anda bersama tim profesional kami melalui WhatsApp atau pilih paket langsung.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href="https://wa.me/${COMPANY_CONFIG.whatsappClean}?text=${COMPANY_CONFIG.defaultWhatsAppMessage}"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#111916] hover:bg-black text-white font-extrabold px-8 py-4 rounded-full text-xs transition shadow-lg"
            >
              Konsultasi via WhatsApp
            </a>
            <Link
              href="/packages"
              className="bg-white hover:bg-slate-100 text-[#111916] font-extrabold px-8 py-4 rounded-full text-xs transition shadow-sm border border-slate-300"
            >
              Lihat Katalog Paket
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-2 shadow-lg flex items-center justify-around md:hidden">
        <a href="/" className="flex flex-col items-center gap-0.5 text-slate-600 hover:text-emerald-600 transition text-[10px] font-bold">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
          <span>Beranda</span>
        </a>
        <a href="/packages" className="flex flex-col items-center gap-0.5 text-slate-600 hover:text-emerald-600 transition text-[10px] font-bold">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
          <span>Paket</span>
        </a>
        <a href="/track" className="flex flex-col items-center gap-0.5 text-slate-600 hover:text-emerald-600 transition text-[10px] font-bold">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <span>Lacak</span>
        </a>
        <a href="https://wa.me/${COMPANY_CONFIG.whatsappClean}?text=${COMPANY_CONFIG.defaultWhatsAppMessage}" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-0.5 text-emerald-600 hover:text-emerald-700 transition text-[10px] font-bold">
          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
      <span>WhatsApp</span>
    </a>
  </div>

      <Footer />
    </div>
  );
}
