'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Star, CheckCircle2, Heart, ShieldCheck, Layers } from 'lucide-react';

export default function SubmitTestimonialPage() {
  const [phone, setPhone] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [multipleBookings, setMultipleBookings] = useState<any[] | null>(null);
  const [selectedBooking, setSelectedBooking] = useState('');
  
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/testimonials/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          rating,
          comment,
          booking_code: selectedBooking,
        }),
      });
      const d = await res.json();
      if (d.success) {
        if (d.multiple_bookings) {
          setMultipleBookings(d.bookings);
          setSelectedBooking(d.bookings[0]?.booking_code || '');
        } else {
          setSubmitted(true);
        }
      } else {
        setError(d.message || 'Gagal mengirim testimoni.');
      }
    } catch {
      setError('Terjadi kesalahan koneksi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F7F6] text-[#111916]">
      <Navbar />

      <main className="flex-1 max-w-lg mx-auto px-4 py-16 w-full flex items-center justify-center">
        <div className="bg-white rounded-[20px] border border-[#E5E7EB] p-8 sm:p-10 shadow-xl w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
              <Heart className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Ulasan Resmi Jamaah Umroh</h1>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Masukkan nomor WhatsApp Anda untuk membagikan pengalaman ibadah bersama Al-Barakah Travel.
            </p>
          </div>

          {submitted ? (
            <div className="text-center py-10 space-y-4 animate-fade-in">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Jazakallah Khairan Katsiran!</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                Ulasan terverifikasi Anda telah berhasil dikirim dan akan segera tampil di halaman utama website. Semoga mabrur.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium leading-relaxed">{error}</div>}

              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-800 leading-relaxed">
                  <b>Verifikasi No. WhatsApp:</b> Cukup masukkan nomor WhatsApp yang Anda daftarkan. Sistem otomatis mengenali nama dan paket Anda.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Nomor WhatsApp Terdaftar *</label>
                <input
                  type="text"
                  required
                  placeholder="Cth: 081234567890"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full bg-[#F6F7F6] border border-slate-200 rounded-xl px-4 py-3 text-xs font-mono text-slate-900 outline-none focus:border-slate-400 transition"
                />
              </div>

              {/* Jika jamaah punya lebih dari 1 riwayat booking (repeat pilgrim) */}
              {multipleBookings && multipleBookings.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
                  <label className="block text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-600" />
                    <span>Pilih Perjalanan / Paket yang Ingin Diulas:</span>
                  </label>
                  <select
                    value={selectedBooking}
                    onChange={e => setSelectedBooking(e.target.value)}
                    className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 outline-none"
                  >
                    {multipleBookings.map((b: any) => (
                      <option key={b.booking_code} value={b.booking_code}>
                        {b.package_name} ({b.batch_name}) — [{b.booking_code}]
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Penilaian Pelayanan (Rating) *</label>
                <div className="flex items-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1.5 text-amber-400 hover:scale-110 transition cursor-pointer"
                    >
                      <Star className={`w-7 h-7 ${star <= rating ? 'fill-current' : 'text-slate-200'}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-slate-700">{rating} / 5 Bintang</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Kesan & Pesan Perjalanan *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Ceritakan pengalaman Anda mengenai hotel, muthawif, dan pelayanan travel..."
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  className="w-full bg-[#F6F7F6] border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium text-slate-900 outline-none focus:border-slate-400 transition resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#111916] hover:bg-black text-[#F5B81C] font-extrabold rounded-full text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? 'Memproses Ulasan...' : 'Kirim Ulasan Terverifikasi 🚀'}
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
